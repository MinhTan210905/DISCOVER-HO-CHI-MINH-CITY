import { useEffect, useRef, useState } from "react";
import mammoth from "mammoth";
import { useTranslation } from "react-i18next";
import { sendMessage } from "../../services/chatbotService";
import "./Chatbot.css";

const MAX_WORD_EXTRACT_CHARS = 50000;

function getCurrentTime() {
  const now = new Date();
  return `${now.getHours()}:${String(now.getMinutes()).padStart(2, "0")}`;
}

// Tin nhắn luôn được vẽ dưới dạng chữ, không bao giờ chèn thẳng vào HTML của trang.
// Nhờ vậy câu trả lời của AI hay nội dung file có chứa mã độc thì cũng chỉ hiện ra như chữ thường.
function renderInline(text) {
  return text.split(/\*\*(.+?)\*\*/g).map((part, index) => (index % 2 === 1 ? <b key={index}>{part}</b> : part));
}

function MessageText({ text }) {
  return text.trim().split("\n").map((line, index) => {
    const heading = line.match(/^#{1,4}\s+(.*)$/);
    if (heading) {
      return <b key={index} className="chat-heading">{renderInline(heading[1])}</b>;
    }
    const bullet = line.match(/^\s*[*-]\s+(.*)$/);
    return (
      <span key={index} className="chat-line">
        {bullet ? <>&bull; {renderInline(bullet[1])}</> : renderInline(line)}
      </span>
    );
  });
}

export default function Chatbot() {
  const { t, i18n } = useTranslation();
  const currentLang = (i18n.resolvedLanguage || i18n.language || "vi").split("-")[0];
  const greetings = t("chatbot.greetings", { returnObjects: true }) || [];
  const rejections = t("chatbot.rejections", { returnObjects: true }) || [];
  const previousLangRef = useRef(currentLang);
  const chatBoxRef = useRef(null);
  const fileInputRef = useRef(null);

  const getRandomGreeting = () =>
    greetings[Math.floor(Math.random() * greetings.length)] || t("chatbot.no_response");

  const [messages, setMessages] = useState(() => [
    {
      type: "bot",
      content: getRandomGreeting(),
      time: getCurrentTime(),
    },
  ]);
  const [userInput, setUserInput] = useState("");
  const [fileData, setFileData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  // Hỏi qua server của mình. Phần hướng dẫn cho AI và khóa API đều nằm ở server.
  async function fetchAIResponse(userText) {
    try {
      const answer = await sendMessage(userText, currentLang);
      if (answer.out_of_scope) {
        return rejections[Math.floor(Math.random() * rejections.length)] || t("chatbot.error_msg");
      }
      return answer.reply || t("chatbot.no_response");
    } catch (error) {
      if (error.code === "CHAT_NOT_CONFIGURED") return t("chatbot.error_config");
      if (error.code === "TOO_MANY_REQUESTS") return t("chatbot.error_rate_limit");
      return t("chatbot.error_msg");
    }
  }

  useEffect(() => {
    if (chatBoxRef.current) {
      chatBoxRef.current.scrollTop = chatBoxRef.current.scrollHeight;
    }
  }, [messages]);

  useEffect(() => {
    if (previousLangRef.current === currentLang) {
      return;
    }

    previousLangRef.current = currentLang;

    setMessages((prev) => {
      if (prev.length !== 1 || prev[0]?.type !== "bot") {
        return prev;
      }

      return [
        {
          ...prev[0],
          content: getRandomGreeting(),
          time: getCurrentTime(),
        },
      ];
    });
  }, [currentLang, greetings]);

  async function handleFileSelect(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      alert(t("chatbot.limit_file_size"));
      return;
    }

    const fileName = file.name.toLowerCase();
    const isDocx =
      file.type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
      fileName.endsWith(".docx");
    const isLegacyDoc = file.type === "application/msword" || fileName.endsWith(".doc");

    if (isLegacyDoc && !isDocx) {
      alert(t("chatbot.limit_doc_format"));
      return;
    }

    if (isDocx) {
      try {
        const arrayBuffer = await file.arrayBuffer();
        const result = await mammoth.extractRawText({ arrayBuffer });
        const extractedText = result.value?.trim();

        if (!extractedText) {
          alert(t("chatbot.limit_word_parse"));
          return;
        }

        setFileData({
          name: file.name,
          mimeType: file.type,
          isImage: false,
          isWordText: true,
          extractedText,
        });
      } catch (error) {
        console.error("DOCX parse error:", error);
        alert(t("chatbot.limit_word_error"));
      }

      return;
    }

    const reader = new FileReader();
    reader.onload = (loadEvent) => {
      const base64 = loadEvent.target?.result?.split(",")[1];
      setFileData({
        base64,
        mimeType: file.type,
        name: file.name,
        isImage: file.type.startsWith("image/"),
      });
    };
    reader.readAsDataURL(file);
  }

  function removeFile() {
    setFileData(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  async function handleSendMessage() {
    const text = userInput.trim();
    if (!text && !fileData) return;

    let userDisplayContent = text;

    if (fileData) {
      if (fileData.isImage) {
        userDisplayContent = (
          <>
            <img
              src={`data:${fileData.mimeType};base64,${fileData.base64}`}
              style={{ maxWidth: "100%", borderRadius: "10px", marginBottom: "5px" }}
              alt="uploaded"
            />
            <br />
            {text}
          </>
        );
      } else {
        userDisplayContent = (
          <>
            <div
              style={{
                background: "rgba(255,255,255,0.2)",
                padding: "5px 10px",
                borderRadius: "5px",
                display: "inline-block",
                marginBottom: "5px",
              }}
            >
              {t("chatbot.file_sent_prefix")} {fileData.name}
            </div>
            <br />
            {text}
          </>
        );
      }
    }

    setMessages((prev) => [
      ...prev,
      {
        type: "user",
        content: userDisplayContent,
        time: getCurrentTime(),
      },
    ]);

    setUserInput("");
    const fileDataToSend = fileData;
    removeFile();
    setIsLoading(true);

    try {
      let userQuestion = text || t("chatbot.default_summary_request");

      if (fileDataToSend?.isWordText) {
        userQuestion += `\n\n${t("chatbot.word_document_label")}:\n${fileDataToSend.extractedText.slice(0, MAX_WORD_EXTRACT_CHARS)}`;
      } else if (fileDataToSend) {
        userQuestion += `\n\n${t("chatbot.attached_file_label")}: ${fileDataToSend.name}. ${t("chatbot.attached_file_instruction")}`;
      }

      const aiText = await fetchAIResponse(userQuestion);

      setMessages((prev) => [
        ...prev,
        {
          type: "bot",
          content: aiText,
          time: getCurrentTime(),
        },
      ]);
    } catch (error) {
      console.error("Chatbot error:", error);
      setMessages((prev) => [
        ...prev,
        {
          type: "bot",
          content: t("chatbot.error_process"),
          time: getCurrentTime(),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  }

  function handleEnter(event) {
    if (event.key === "Enter" && !isLoading) {
      handleSendMessage();
    }
  }

  return (
    <>
      <div
        className="chatbot-toggler-wrapper"
        onClick={() => document.body.classList.toggle("show-chatbot")}
      >
        <button className="chatbot-toggler">
          <img src="/images/chat_bot.svg" alt={t("chatbot.name")} />
        </button>
      </div>

      <div className="chatbot-window">
        <div className="chat-header">
          <div className="bot-avatar">
            <img src="/images/chat_bot.svg" alt={t("chatbot.name")} />
          </div>
          <div>
            <h3>{t("chatbot.name")}</h3>
            <p className="chat-status">
              <span className="status-dot"></span>
              <span className="status-text">{t("chatbot.status_online")}</span>
            </p>
          </div>
          <div
            className="close-chat"
            onClick={() => document.body.classList.remove("show-chatbot")}
            title={t("chatbot.close_tooltip")}
          >
            <i className="fas fa-times"></i>
          </div>
        </div>

        <div className="chat-box" ref={chatBoxRef}>
          {messages.map((msg, index) => (
            <div key={index} className={`message-wrapper ${msg.type}-wrapper`}>
              <div className={`message ${msg.type}-msg`}>
                {typeof msg.content === "string" ? (
                  <MessageText text={msg.content} />
                ) : (
                  msg.content
                )}
              </div>
              <div className="msg-time">{msg.time}</div>
            </div>
          ))}
          {isLoading && (
            <div className="message-wrapper bot-wrapper">
              <div className="message bot-msg typing-dots">
                <span></span>
                <span></span>
                <span></span>
              </div>
            </div>
          )}
        </div>

        {fileData && (
          <div
            style={{
              padding: "10px 15px",
              background: "#f1f5f9",
              borderTop: "1px solid #e2e8f0",
              fontSize: "13px",
              color: "#555",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "10px",
                background: "#fff",
                padding: "5px 10px",
                borderRadius: "8px",
                border: "1px solid #ddd",
                width: "fit-content",
              }}
            >
              <span>{fileData.isImage ? "🖼️" : "📄"}</span>
              <span
                style={{
                  maxWidth: "150px",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {fileData.name}
              </span>
              <button
                onClick={removeFile}
                style={{
                  background: "none",
                  border: "none",
                  color: "#999",
                  cursor: "pointer",
                  fontSize: "16px",
                  marginLeft: "5px",
                }}
              >
                ×
              </button>
            </div>
          </div>
        )}

        <div className="chat-input">
          <input
            type="file"
            ref={fileInputRef}
            hidden
            accept="image/*, application/pdf, text/plain, .docx, application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            onChange={handleFileSelect}
          />
          <button
            className="attach-btn"
            onClick={() => fileInputRef.current?.click()}
            title={t("chatbot.attach_tooltip")}
          >
            <i className="fas fa-paperclip"></i>
          </button>
          <input
            type="text"
            value={userInput}
            onChange={(event) => setUserInput(event.target.value)}
            onKeyDown={handleEnter}
            placeholder={t("chatbot.input_placeholder")}
            disabled={isLoading}
          />
          <button
            onClick={handleSendMessage}
            disabled={isLoading}
            title={t("chatbot.send_tooltip")}
          >
            <i className="fas fa-paper-plane"></i>
          </button>
        </div>
      </div>
    </>
  );
}
