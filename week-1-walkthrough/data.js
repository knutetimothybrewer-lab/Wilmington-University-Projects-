/* ===== Editable content for the Week 1 walkthrough ===== */
window.DECK = {
  id: "wu-ai-w1-walkthrough",
  dwell: 30,
  glossary: [
    ["Artificial intelligence (AI)", "Computer systems that do tasks we usually associate with human thinking, such as understanding language or recognizing images."],
    ["Rule-based system", "A program that follows IF-THEN rules written by people. ELIZA and 1980s expert systems worked this way."],
    ["Machine learning", "A way of building AI where the computer learns patterns from examples instead of following hand-written rules."],
    ["Neural network", "A machine-learning model made of layers of simple connected units whose connection strengths (parameters) are tuned during training."],
    ["Deep learning", "Machine learning with neural networks that have many layers. It took off around 2012 thanks to big datasets and GPUs."],
    ["Large language model (LLM)", "A very large neural network trained on huge amounts of text to predict the next token. ChatGPT, Claude, and Gemini run on LLMs."],
    ["Transformer", "The neural-network design introduced in the 2017 paper Attention Is All You Need. It relies on attention and is the basis for many modern LLMs. The T in GPT."],
    ["Token", "A piece of text, such as a word, part of a word, or a punctuation mark, that a model reads and writes."],
    ["Vector", "A list of numbers that represents information. Tokens with similar meanings get similar vectors."],
    ["Attention", "The part of a Transformer that weighs how much each token should influence the others."],
    ["Algorithm", "A step-by-step procedure. In machine learning, the training algorithm is the recipe that adjusts a model's parameters: predict, measure the error, nudge the numbers, repeat."],
    ["Backpropagation", "The training algorithm for neural networks. It works out how much each parameter contributed to an error and nudges each one to reduce it."],
    ["Training data", "The examples a model learns from. For LLMs, enormous amounts of text from books, websites, and other sources."],
    ["Error (loss)", "How far a model's predictions are from the right answers. Training tries to make it smaller."],
    ["Bias", "A tilt in a model's answers that comes from what is over- or under-represented in its training data."],
    ["Knowledge cutoff", "The date a model's training data ends. It knows nothing newer unless the app searches the web or you provide a document."],
    ["Confabulation (hallucination)", "A false or made-up statement an AI presents confidently, such as an invented citation. NIST uses the term confabulation."],
    ["FERPA", "The Family Educational Rights and Privacy Act, a US law that protects students' education records and the personally identifiable information in them."],
    ["Personally identifiable information (PII)", "Information that identifies a student directly (a name) or indirectly (details that, combined, point to one student)."],
    ["Context window", "The maximum number of tokens a model can see at once: the chat so far, any files, and your new message. Material beyond it falls out or must be summarized."],
    ["Parameter", "One of the adjustable numbers inside a model that gets tuned during training. Large models have billions."],
    ["Training", "When a model learns from data by adjusting its parameters. Done ahead of time; slow and expensive."],
    ["Inference", "When a trained model generates a response to a prompt. Happens every time you press Send."],
    ["Temperature", "A setting that controls how predictable or varied a model's word choices are."],
    ["Prompt", "The instructions, question, or material you give an AI tool."],
    ["Data center", "A building full of servers, networking equipment, power systems, and cooling where AI models run."],
    ["Server", "A powerful computer in a data center that handles requests from many users."],
    ["GPU", "Graphics processing unit. A chip that does many calculations at once, which makes it good at running AI models."],
    ["Accelerator", "Any chip built to speed up AI math, including GPUs and specialized chips such as Google's TPUs."],
    ["Load balancer", "The data center's front door. It sends each request to a server with room to handle it."],
    ["Company, model, app", "The company builds the AI (OpenAI), the model is the AI itself (a GPT model), and the app is what you use it through (ChatGPT)."],
    ["Project workspace", "A space in an AI app that keeps related chats, files, and instructions together, such as ChatGPT Projects, Claude Projects, or Gemini Gems."],
    ["School-managed access", "An AI account your school or district provides under an agreement that sets data protections and admin controls."],
    ["Usage limit", "A cap on how much you can use an AI tool in a period of time. Free plans have the lowest limits."],
    ["Data controls", "Settings and terms that decide whether your chats are stored, reviewed, or used to train future models."]
  ]
};

window.W1 = {
  stamps: [
    ["timeline", "Timeline"], ["eras", "Sort the eras"], ["chart", "Model size chart"], ["paper", "The 2017 paper"],
    ["learn", "Be the machine"], ["parts", "Data, algorithm, parameters"], ["bias", "Data and bias"],
    ["tokens", "Tokens"], ["vectors", "Vectors"], ["attention", "Attention"], ["nexttoken", "Next token"],
    ["context", "Context window"], ["cutoff", "Knowledge cutoff"], ["confab", "Confident errors"], ["traininfer", "Training vs. inference"],
    ["journey", "The journey"], ["datacenter", "Data center tour"], ["energy", "Energy and water"], ["order", "Round-trip order"],
    ["cma", "Company, model, app"], ["caps", "Feature comparison"], ["plan", "Plan for a teacher"], ["ferpa", "Student data and FERPA"],
    ["quiz", "Quick review"]
  ],
  eras: { rule:["Rule-based","#c98a12"], ml:["Machine learning","#1f8a83"], nn:["Deep neural networks","#7b4bb8"], llm:["Large language models","#d94f3d"] },
  timeline: [
    ["1950", "rule", "Can machines think?", "Alan Turing proposes the \"imitation game\" (now called the Turing test): if you can't tell a machine's typed answers from a person's, should we call it intelligent?"],
    ["1956", "rule", "AI gets its name", "At a summer workshop at Dartmouth College, researchers adopt the term \"artificial intelligence\" and set out to make machines reason with symbols and rules."],
    ["1966", "rule", "ELIZA, the first chatbot", "Joseph Weizenbaum's ELIZA imitates a therapist by spotting keywords and filling in scripted replies. It understands nothing, yet many users feel understood."],
    ["1980s", "rule", "Expert systems", "Companies build systems from thousands of IF-THEN rules written with human experts. They work in narrow areas but are brittle and costly to update."],
    ["1986", "nn", "Neural networks learn", "Rumelhart, Hinton, and Williams popularize backpropagation, a way to train multi-layer neural networks by nudging their parameters to reduce errors."],
    ["1997", "ml", "Deep Blue beats Kasparov", "IBM's chess computer defeats the world champion using massive search and a hand-tuned scoring function, plus lots of special hardware."],
    ["2000s", "ml", "Learning from data", "Spam filters, search ranking, and recommendations learn patterns from huge amounts of examples instead of following hand-written rules."],
    ["2012", "nn", "Deep learning breakthrough", "AlexNet, a deep neural network trained on GPUs, wins the ImageNet image-recognition contest by a wide margin. Deep learning takes off."],
    ["2017", "llm", "The Transformer", "Google researchers publish \"Attention Is All You Need,\" introducing the Transformer, a design that uses attention and trains efficiently on GPUs."],
    ["2018–20", "llm", "Pretrained language models", "BERT, GPT-2, and GPT-3 show that Transformers trained on huge amounts of text can write, summarize, and answer questions."],
    ["2022 →", "llm", "Chatbots for everyone", "OpenAI releases ChatGPT in November 2022. Anthropic's Claude and Google's Gemini follow, and LLMs now read files, see images, and search the web."]
  ],
  models: [
    ["AlexNet", 2012, 6.0e7, "60 million parameters. An image-recognition network, not a language model, but it proved deep learning on GPUs worked."],
    ["Transformer", 2017, 6.5e7, "About 65 million parameters for the base version in the 2017 paper. Small, but the design scaled."],
    ["BERT-Large", 2018, 3.4e8, "340 million parameters. Google's Transformer for understanding text; it improved Google Search."],
    ["GPT-2", 2019, 1.5e9, "1.5 billion parameters. OpenAI first released it in stages, worried about misuse."],
    ["GPT-3", 2020, 1.75e11, "175 billion parameters, more than 100 times GPT-2. It could follow instructions written in plain English."],
    ["PaLM", 2022, 5.4e11, "540 billion parameters. One of Google's large models before Gemini. Since then, most companies no longer publish sizes."]
  ],
  highlights: [
    ["sequence transduction models", "Models that turn one sequence into another, like translating an English sentence into German. The paper was about translation."],
    ["recurrent or convolutional neural networks", "The older designs. Recurrent networks read text one word at a time, in order, which is slow to train."],
    ["attention mechanism", "A way to let the model look at all the words at once and weigh which ones matter most to each other."],
    ["the Transformer", "The new design. It uses only attention, so it can process words in parallel on GPUs. That made today's huge LLMs practical."]
  ],
  words: [
    ["cat",[80,90],[.82,.31]],["kitten",[115,120],[.79,.36]],["dog",[150,80],[.74,.28]],["puppy",[175,115],[.71,.33]],
    ["teacher",[330,90],[.12,.88]],["student",[380,125],[.18,.84]],["classroom",[420,80],[.22,.91]],["lesson",[350,160],[.15,.79]],
    ["apple",[110,320],[.85,-.62]],["banana",[165,350],[.80,-.70]],["lunch",[230,300],[.62,-.48]],
    ["photosynthesis",[400,320],[-.55,-.40]],["plant",[330,350],[-.42,-.52]]
  ],
  attention: {
    tokens: ["The","student","put","the","book","on","the","desk","because","it","was","heavy","."],
    query: 9,
    a: { last:"heavy", w:{1:.10,4:.62,7:.14,11:.09,2:.03,8:.02} },
    b: { last:"wobbly", w:{1:.08,4:.18,7:.58,11:.11,2:.03,8:.02} }
  },
  next: { prompt:"After lunch, the students opened their", options:[["books",2.3],["laptops",1.8],["notebooks",1.5],["lunchboxes",.4],["eyes",-.2],["umbrellas",-1.4]] },
  hotspots: {
    servers: ["Servers", "Rows of racks hold thousands of powerful computers. A load balancer at the front door sends each prompt to a server that has room. Your prompt shares hardware with prompts from thousands of other people."],
    gpus: ["GPUs and other accelerators", "GPUs do thousands of multiplications at the same time, which is exactly the math a model needs. Google also uses its own chips called TPUs, and Amazon and others build custom AI chips. A big model is too large for one chip, so it's spread across several working together."],
    network: ["Networking", "Fiber-optic cables carry your prompt across the internet in fractions of a second. Inside the building, very fast links connect chips and servers so they can share the work of running one model."],
    power: ["Power", "Every chip, fan, and pump runs on electricity from the grid, often with backup generators and batteries. The International Energy Agency estimates data centers used about 1.5% of the world's electricity in 2024, and AI is a fast-growing share."],
    cooling: ["Cooling", "Nearly all the electricity chips use turns into heat. Fans, chilled air, and increasingly liquid cooling carry it away. Some cooling systems use large amounts of water, which is why data-center locations are debated in many communities."]
  },
  journey: [
    ["You press Send", "A teacher types \"Make five review questions about photosynthesis\" and presses Send. The app packages the prompt.", 0, "prompt"],
    ["Across the internet", "The prompt is encrypted and travels as data over Wi-Fi and fiber-optic cables to the company's servers, often hundreds of miles away.", 1, "prompt"],
    ["The front door", "A load balancer at the data center picks a server with room and sends the prompt there.", 2, "prompt"],
    ["Into tokens", "The text is split into tokens and turned into vectors, the numbers the model works with.", 3, "tokens"],
    ["GPUs do inference", "GPUs run the trained model, predicting the response one token at a time. This is the expensive part.", 3, "1. What…"],
    ["Back to you", "Tokens stream back across the network as they're made, so you see the answer appear word by word.", 0, "response"]
  ],
  caps: {
    files: ["File and image input", "Upload a reading, a worksheet, a spreadsheet, or a photo of the whiteboard and ask about it. Teacher use: \"Write three discussion questions based only on this attached article.\" Only upload materials you're allowed to share, and never student records in a personal account."],
    search: ["Web search", "The tool looks things up online and shows links to its sources. Teacher use: finding current events for a lesson. Always open the links: a source can be cited and still not say what the AI claims."],
    projects: ["Project workspaces", "A place that keeps your instructions, files, and chats for one purpose together, so you don't repeat yourself. Teacher use: a project for one unit with the standards, readings, and your style preferences. You'll use one in Week 3."]
  },
  access: {
    tools: [["Free", "Core chat, file and image upload, and web search, but often an older or smaller model and fewer extras. Fine for exploring."],["Paid (personal)", "About $20 a month. Stronger models, more extras such as deep research and bigger file limits. You pay, and it's your personal account."],["School-managed", "Your district's agreement decides which tools are on. May connect to school systems such as Google Drive or Classroom, and admins can turn features on or off."]],
    limits: [["Free", "The lowest limits. You may hit a cap after a short session and have to wait a few hours or switch to a weaker model."],["Paid (personal)", "Much higher limits, with higher tiers for heavy users. Limits still exist and reset over hours or weeks."],["School-managed", "Set by the school's license. Some plans are generous; some limit premium features to certain staff."]],
    data: [["Free", "Consumer terms. Chats may be used to improve future models unless you turn that off in settings. Treat it as public: no student information."],["Paid (personal)", "Usually the same consumer terms and settings as free. Paying doesn't make it approved for student data."],["School-managed", "An education agreement. Data is typically not used to train models, admins control retention, and it may be approved for some school data. Still follow district policy."]]
  }
};
