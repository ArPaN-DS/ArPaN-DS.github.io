const PROJECT_DETAILS = {
  "Neuro-Symbolic Agentic RAG": {
    category: "Agentic AI & retrieval",
    tagline: "I built a research agent that searches thousands of company records and checks each answer against its sources.",
    architecture: [
      "Plan the search: The agent identifies comparisons, timelines, counts and fact lookups. It translates domain jargon into search terms before choosing a tool.",
      "Retrieve evidence: BGE-M3 produces dense and sparse representations. Milvus retrieves candidates, then a cross-encoder reranks the passages.",
      "Check the answer: Qwen-32B runs the reasoning loop on a GPU. A smaller DeepSeek-R1 model on the CPU checks the draft against the retrieved evidence and flags gaps for another pass.",
      "Stream the result: Django returns updates as the agent works, so the reader can see progress during a multi-step query."
    ]
  },
  "AI Interview System": {
    category: "Conversational AI & speech",
    tagline: "I built a voice interviewer that starts retrieving context while a candidate is still speaking. The system achieved under 200 ms of perceived response latency.",
    architecture: [
      "Listen and retrieve: FastAPI WebSockets carry the conversation. Speech-to-text, retrieval and video analysis run concurrently, with a fresh search every 25 transcript characters.",
      "Respond aloud: Gemini Live streams PCM audio in both directions. The voice layer controls when the microphone and text-to-speech output are active.",
      "Evaluate the session: The evaluation combines Wav2Vec2 audio features, language cues and visual observations in a structured rubric.",
      "Report: PostgreSQL stores the interview records and ReportLab generates the candidate report."
    ]
  },
  "Swar Chihnayan": {
    category: "Forensic speaker recognition",
    tagline: "I built an offline tool to locate a speaker in hours of degraded audio. A two-pass search cut an eight-hour processing job to about 30–45 minutes.",
    architecture: [
      "Narrow the search: A first pass scans ten-minute chunks. A second pass checks candidate regions with a 1.5-second sliding window.",
      "Compare voices: SpeechBrain ECAPA-TDNN embeddings represent each speaker. The validator accounts for background noise when checking cosine similarity.",
      "Queue recordings: Django REST, Redis and Celery distribute long recordings across background workers.",
      "Review matches: The report pairs timestamped WAV clips with waveform views and a PDF summary for human review."
    ]
  },
  "Real-Time Call Screener": {
    category: "Telephony & voice AI",
    tagline: "I built a call screener that translates live speech, filters robocalls and flags potentially synthetic audio while the call is in progress.",
    architecture: [
      "Receive the call: Twilio sends 8 kHz μ-law audio over WebSockets. The pipeline filters noise, resamples audio and uses Silero VAD to locate speech.",
      "Transcribe and translate: Gemini 2.0 Flash handles Hindi, Bengali and English. Faster-Whisper provides a CPU fallback for transcription.",
      "Score the signal: WavLM checks two-second windows for synthetic speech. An accompanying model estimates vocal emotion.",
      "Review events: The FastAPI service stores timestamped events in PostgreSQL and keeps audio clips available for review."
    ]
  },
  "Face_Meet": {
    category: "Multimodal systems & streaming",
    tagline: "I built a meeting tool that checks audio and video together, giving the host a timeline of potential spoofing events.",
    architecture: [
      "Subscribe to streams: Django Channels and LiveKit turn microphone and camera tracks into inputs for the analysis models.",
      "Compare modalities: WavLM checks speech while ViT and MediaPipe Face Mesh examine facial features.",
      "Smooth predictions: A five-step sliding window reduces abrupt changes caused by dropped packets and jitter.",
      "Report to the host: WebSockets deliver risk alerts during the meeting. A PDF records the session for later review."
    ]
  },
  "Live Deepfake Audio Detector": {
    category: "Deep learning & audio forensics",
    tagline: "I trained a model on 149,000 audio samples to distinguish synthetic voices from real speakers, including speech distorted by telephone compression.",
    architecture: [
      "Prepare the corpus: I combined ASVspoof, WaveFake and Fake-or-Real recordings and corrected inconsistent labels before balancing the classes.",
      "Recreate phone conditions: FFmpeg simulated Opus and AMR compression. I added background noise, automatic gain control and packet loss.",
      "Train multiple tasks: A WavLM encoder and a two-layer Transformer predict authenticity, codec and attack family together.",
      "Fine-tune: I froze the encoder for five epochs, then trained the full model for another fifteen with AdamW, mixed precision and early stopping."
    ]
  },
  "Speech Emotion Recognition": {
    category: "Speech modelling & data science",
    tagline: "I trained a six-class speech emotion model on 9,587 utterances. It achieved a weighted F1 of 0.7105.",
    architecture: [
      "Unify labels: I mapped RAVDESS, CREMA-D, TESS and SAVEE to six emotions and created a stratified 85/15 split.",
      "Inspect the audio: I extracted mel spectrograms, MFCCs, pitch, jitter, shimmer and spectral features with Librosa.",
      "Learn the representation: The PyTorch classifier combines WavLM layers with attention and maps 768 input features to six predictions.",
      "Serve predictions: Batch and streaming inference share model configuration and checkpoint metadata."
    ]
  },
  "Audio-Text AI Agent": {
    category: "Agentic AI & transcription",
    tagline: "I built a conversational agent that lets someone ask follow-up questions about a recording and trace a reply back to the speaker.",
    architecture: [
      "Transcribe: Whisper produces a multilingual transcript with word-level timestamps.",
      "Identify speakers: WebRTC VAD isolates speech. SpeechBrain embeddings and clustering group the segments by speaker.",
      "Compare tone and text: A multilingual sentiment model analyses the words while a wav2vec2 model processes the audio.",
      "Retain context: Django manages session history for Gemini. Celery workers process corrections supplied by reviewers."
    ]
  },
  "AI Audio Cutter Service": {
    category: "Speech processing & APIs",
    tagline: "I built a service that splits long telephone recordings into separate clips for each speaker.",
    architecture: [
      "Prepare the audio: FFmpeg and Pydub convert MP3, WAV and FLAC files to mono 16 kHz audio and estimate the noise floor.",
      "Group speakers: Pyannote identifies speaker changes. Similarity checks merge duplicate labels when the same speaker reappears.",
      "Filter clips: The service discards segments shorter than 1.2 seconds and gives each speaker a consistent identifier.",
      "Deliver results: A Flask API accepts uploads up to 5 GB and returns processing status and per-speaker ZIP files."
    ]
  },
  "Browser Audio Editing Suite": {
    category: "Web engineering & signal processing",
    tagline: "I built a browser editor for selecting, cleaning and exporting audio clips with a 20-step undo history.",
    architecture: [
      "Choose regions: WaveSurfer.js provides a zoomable timeline with clip previews, labels and reversible edits.",
      "Process audio: Users can fade, reverse or normalize recordings to −14 dBFS using the editing controls.",
      "Track jobs: A Flask service records upload and export status in PostgreSQL.",
      "Export: Pydub combines selected regions into a single track or packages individual clips in a ZIP archive."
    ]
  },
  "Enterprise Credit Risk Engine": {
    category: "Data science & predictive ML",
    tagline: "I built an AWS system that scored more than 200,000 commercial invoices for default risk. The model achieved 93.4% classification accuracy.",
    architecture: [
      "Build features: Payment volatility, financial ratios and merchant default history turn transaction records into model inputs.",
      "Compare models: I evaluated gradient boosting and random forests with cross-validation and assigned different costs to missed defaults and false alarms.",
      "Deploy on AWS: Automated checks validate incoming data before containerized APIs score invoices. Monitoring tracks model health.",
      "Support underwriting: The review interface pairs the risk estimate with the features that contributed to it."
    ]
  },
  "LLM Sustainability Pipeline": {
    category: "Generative AI & data engineering",
    tagline: "I built a pipeline that reads over 40,000 web documents per run and turns company disclosures into structured carbon accounting records.",
    architecture: [
      "Collect filings: Python workers read HTML pages, PDFs and DOCX files from company websites.",
      "Extract figures: GPT-4o identifies reported metrics. Pydantic validates the schema and verification rules check extracted values.",
      "Store results: PostgreSQL holds the normalized records for sustainability reporting and auditing.",
      "Recover failed jobs: Docker workers use rate limits, retries and logs to handle interruptions during long runs."
    ]
  }
};
