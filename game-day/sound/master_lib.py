"""Master the soundtrack: bring it up to a comfortable loudness for web video (about -16 LUFS) with a look-ahead
limiter, so nothing clips and the quiet moments stay quiet.

    python3 sound/master.py out_dir      film.wav -> film-master.wav (video files), mix.wav -> master.wav (the page's loop)

The loudness is measured with ffmpeg's EBU R128 meter; the limiter works on a 1 ms loudness envelope, so it turns the
level down around a peak instead of bending the waveform."""
import os, re, subprocess, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from synth import SR, write_wav

TARGET, CEIL = -16.0, 10 ** (-2.2 / 20)          # sample ceiling; leaves room for peaks between samples and for the AAC coder


def read_wav(p):
    b = open(p, 'rb').read(); i = b.find(b'data'); n = int.from_bytes(b[i + 4:i + 8], 'little'); d = np.frombuffer(b[i + 8:i + 8 + n], dtype=np.uint8).reshape(-1, 3)
    v = d[:, 0].astype(np.int32) | (d[:, 1].astype(np.int32) << 8) | (d[:, 2].astype(np.int8).astype(np.int32) << 16)
    return (v / 8388608.0).reshape(-1, 2)


def limit(x, ceil=CEIL, look=6, rel=.18):
    """look-ahead limiter. look = ms of warning before a peak, rel = seconds to let go again. Returns (sound, gain per ms)"""
    blk = SR // 1000; n = len(x) // blk; pk = np.abs(x[:n * blk]).max(1).reshape(n, blk).max(1)
    need = np.minimum(1.0, ceil / np.maximum(pk, 1e-9))
    pad = np.concatenate([need, np.ones(look)]); ahead = np.min(np.lib.stride_tricks.sliding_window_view(pad, look + 1), axis=1)
    g = np.empty(n); cur = 1.0; a = 1 - np.exp(-1 / (rel * 1000))
    for i in range(n):
        cur = min(ahead[i], cur + (1 - cur) * a); g[i] = cur
    k = np.ones(look) / look; g = np.minimum(g, np.convolve(np.concatenate([np.full(look, g[0]), g]), k, 'valid')[1:n + 1] if look > 1 else g)
    gs = np.interp(np.arange(len(x)) / blk, np.arange(n) + .5, g)
    return np.clip(x * gs[:, None], -ceil, ceil), g


def lufs(path):
    r = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', path, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
    tail = r[r.rfind('Summary:'):]
    return float(re.search(r'I:\s+(-?[\d.]+) LUFS', tail).group(1)), float(re.search(r'LRA:\s+(-?[\d.]+) LU', tail).group(1)), float(re.search(r'Peak:\s+(-?[\d.]+) dBFS', tail).group(1))


def main(out):
    x = read_wav(os.path.join(out, 'film.wav')); dst = os.path.join(out, 'film-master.wav'); gain = 1.6; lo, hi = 1.0, 6.0
    for _ in range(9):
        y, g = limit(x * gain); write_wav(dst, y); i, lra, tp = lufs(dst)
        if abs(i - TARGET) < .12: break
        if i < TARGET: lo = gain
        else: hi = gain
        gain = (lo + hi) / 2
    gr = -20 * np.log10(g)
    print('gain before the limiter %.1f dB | loudness %.1f LUFS, range %.1f LU, true peak %.1f dBFS' % (20 * np.log10(gain), i, lra, tp))
    print('limiter: turned down more than 1 dB for %.1f%% of the time, more than 3 dB for %.1f%%, more than 6 dB for %.2f%%; most %.1f dB' % ((gr > 1).mean() * 100, (gr > 3).mean() * 100, (gr > 6).mean() * 100, gr.max()))
    p = read_wav(os.path.join(out, 'mix.wav')); p = np.concatenate([p[-SR:], p, p[:SR]])                 # the page's loop gets the same treatment, limited as a loop
    y, _ = limit(p * gain); write_wav(os.path.join(out, 'master.wav'), y[SR:-SR])
    print('page loop: %.3f s, %.1f LUFS' % ((len(y) - 2 * SR) / SR, lufs(os.path.join(out, 'master.wav'))[0]))


if __name__ == '__main__':
    main(sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), 'out'))
