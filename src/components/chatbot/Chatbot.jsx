import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { sendMessage } from "../../services/chatbotService";
import { taoChiMuc, timTheoCauHoi } from "../../utils/timKiem";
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

  const chiMuc = useMemo(() => taoChiMuc(t), [t]);

  // AI chưa bật hoặc đang lỗi thì tìm câu trả lời trong chính nội dung của web
  function traLoiTuWeb(cau) {
    const muc = timTheoCauHoi(chiMuc, cau);
    return muc.length ? { content: t("chatbot.from_site"), muc } : { content: t("chatbot.from_site_none") };
  }

  // Hỏi qua server của mình. Phần hướng dẫn cho AI và khóa API đều nằm ở server.
  async function fetchAIResponse(userText, cau) {
    try {
      const answer = await sendMessage(userText, currentLang);
      if (answer.out_of_scope) {
        return { content: rejections[Math.floor(Math.random() * rejections.length)] || t("chatbot.error_msg") };
      }
      return { content: answer.reply || t("chatbot.no_response") };
    } catch (error) {
      if (error.code === "TOO_MANY_REQUESTS") return { content: t("chatbot.error_rate_limit") };
      if (cau) return traLoiTuWeb(cau);
      return { content: t(error.code === "CHAT_NOT_CONFIGURED" ? "chatbot.error_config" : "chatbot.error_msg") };
    }
  }

  const noi = (content) => setMessages((prev) => [...prev, { type: "bot", content, time: getCurrentTime() }]);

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
      noi(t("chatbot.limit_file_size"));
      return;
    }

    const fileName = file.name.toLowerCase();
    const isDocx =
      file.type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
      fileName.endsWith(".docx");
    const isLegacyDoc = file.type === "application/msword" || fileName.endsWith(".doc");

    if (isLegacyDoc && !isDocx) {
      noi(t("chatbot.limit_doc_format"));
      return;
    }

    if (isDocx) {
      try {
        const arrayBuffer = await file.arrayBuffer();
        // thư viện đọc file Word khá nặng nên chỉ tải khi có người gửi file
        const { default: mammoth } = await import("mammoth");
        const result = await mammoth.extractRawText({ arrayBuffer });
        const extractedText = result.value?.trim();

        if (!extractedText) {
          noi(t("chatbot.limit_word_parse"));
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
        noi(t("chatbot.limit_word_error"));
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

  async function handleSendMessage(cauSan) {
    const text = (cauSan ?? userInput).trim();
    if (!text && !fileData) return;

    let userDisplayContent = text;

    if (fileData) {
      if (fileData.isImage) {
        userDisplayContent = (
          <>
            <img src={`data:${fileData.mimeType};base64,${fileData.base64}`} alt={fileData.name} />
            {text}
          </>
        );
      } else {
        userDisplayContent = (
          <>
            <span className="chat-tep">{t("chatbot.file_sent_prefix")} {fileData.name}</span>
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

      const traLoi = await fetchAIResponse(userQuestion, text);

      setMessages((prev) => [
        ...prev,
        {
          type: "bot",
          ...traLoi,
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

  const dongLai = () => document.body.classList.remove("show-chatbot");
  const cauMau = t("chatbot.questions", { returnObjects: true }) || [];

  return (
    <>
      <div className="chatbot-toggler-wrapper">
        <button
          type="button"
          className="chatbot-toggler"
          aria-label={t("chatbot.open")}
          onClick={() => document.body.classList.toggle("show-chatbot")}
        >
          <img src="/images/tro_li_nut.webp" alt="" />
        </button>
      </div>

      <div className="chatbot-window">
        <div className="chat-header">
          <img src="/images/tro_li.webp" alt="" loading="lazy" />
          <div>
            <h3>{t("chatbot.name")}</h3>
            <p>{t("chatbot.status_online")}</p>
          </div>
          <button type="button" className="close-chat" onClick={dongLai} aria-label={t("chatbot.close_tooltip")}>
            <i className="fas fa-xmark" aria-hidden="true"></i>
          </button>
        </div>

        <div className="chat-box" ref={chatBoxRef} aria-live="polite">
          {messages.map((msg, index) => (
            <div key={index} className={`message-wrapper ${msg.type}-wrapper`}>
              <div className={`message ${msg.type}-msg`}>
                {typeof msg.content === "string" ? <MessageText text={msg.content} /> : msg.content}
              </div>
              {msg.muc ? (
                <ul className="chat-muc">
                  {msg.muc.map(({ ma, to, ten, moTa }) => (
                    <li key={ma}>
                      <Link to={to} onClick={() => window.matchMedia?.("(max-width: 640px)").matches && dongLai()}>
                        <strong>{ten}</strong>
                        {moTa}
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : null}
              <div className="msg-time">{msg.time}</div>
            </div>
          ))}
          {messages.length === 1 && !isLoading ? (
            <div className="chat-hoi-nhanh">
              {cauMau.map((cau) => (
                <button key={cau} type="button" onClick={() => handleSendMessage(cau)}>{cau}</button>
              ))}
            </div>
          ) : null}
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
          <div className="chat-dinh-kem">
            <i className={fileData.isImage ? "fas fa-image" : "fas fa-file-lines"} aria-hidden="true"></i>
            <span>{fileData.name}</span>
            <button type="button" onClick={removeFile} aria-label={t("chatbot.remove_file")}>
              <i className="fas fa-xmark" aria-hidden="true"></i>
            </button>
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
          <button type="button" className="attach-btn" onClick={() => fileInputRef.current?.click()} aria-label={t("chatbot.attach_tooltip")}>
            <i className="fas fa-paperclip" aria-hidden="true"></i>
          </button>
          <input
            type="text"
            value={userInput}
            onChange={(event) => setUserInput(event.target.value)}
            onKeyDown={handleEnter}
            placeholder={t("chatbot.input_placeholder")}
            disabled={isLoading}
          />
          <button type="button" className="chat-gui" onClick={() => handleSendMessage()} disabled={isLoading} aria-label={t("chatbot.send_tooltip")}>
            <i className="fas fa-arrow-up" aria-hidden="true"></i>
          </button>
        </div>
      </div>
    </>
  );
}
