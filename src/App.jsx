import { useState, useCallback } from "react";
import "./App.css";

function App() {
  const [sharedPrompt, setSharedPrompt] = useState("");
  const [response, setResponse] = useState("");
  const [loading, setLoading] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false); // track TTS state

  // 🎤 Voice Recognition
  const startVoiceInput = useCallback(() => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert("Sorry, your browser does not support voice recognition.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.start();

    recognition.onresult = (event) => {
      const voiceText = event.results[0][0].transcript;
      setSharedPrompt(voiceText);
    };

    recognition.onerror = (event) => {
      alert("Voice recognition error: " + event.error);
    };
  }, []);

  // 🧠 Ask Ollama API
  const fetchResponse = useCallback(async () => {
    if (!sharedPrompt.trim()) return;

    setLoading(true);
    try {
      const encodedPrompt = encodeURIComponent(sharedPrompt);
      const response = await fetch(
        `http://localhost:8080/chat/ollama?message=${encodedPrompt}`
      );
      const data = await response.text();
      setResponse(data);
    } catch (error) {
      setResponse("Error: " + error.message);
    }
    setLoading(false);
  }, [sharedPrompt]);

  // 🔊 Text-to-Speech
  const speakResponse = useCallback(
    (text) => {
      if (!text) return;
      const speech = new SpeechSynthesisUtterance(text);
      speech.lang = "en-US";
      speech.rate = 1;
      speech.pitch = 1;

      speech.onstart = () => setIsSpeaking(true);
      speech.onend = () => setIsSpeaking(false);

      window.speechSynthesis.speak(speech);
    },
    []
  );

  // ⏹ Stop Speech
  const stopSpeech = useCallback(() => {
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
  }, []);

  return (
    <div className="app-container">
      <h1 className="title">Exploring Ollama LLM</h1>

      <div className="shared-prompt-container">
        <div className="shared-prompt-area">
          <textarea
            placeholder="Type or speak your question..."
            value={sharedPrompt}
            onChange={(e) => setSharedPrompt(e.target.value)}
            disabled={loading}
          />

          <div className="button-group">
            <button
              onClick={fetchResponse}
              disabled={loading || !sharedPrompt}
              className="ask-btn"
            >
              {loading ? "Thinking..." : "Ask Ollama"}
            </button>

            <button
              onClick={startVoiceInput}
              disabled={loading}
              className="voice-btn"
            >
              🎤 Speak
            </button>

            <button
              onClick={() => speakResponse(response)}
              disabled={!response || isSpeaking}
              className="tts-btn"
            >
              🔊 Read Response
            </button>

            <button
              onClick={stopSpeech}
              disabled={!isSpeaking}
              className="stop-btn"
            >
              ⏹ Stop
            </button>
          </div>
        </div>
      </div>

      <div className="response-area">
        <h3>Response</h3>
        <div className="response-content">
          {response ? (
            <div className="response-text">{response}</div>
          ) : (
            <div className="placeholder-text">
              Response will appear here...
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
