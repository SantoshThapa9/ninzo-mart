"use client";
import { useState, useRef, useEffect } from "react";
import styles from "./Chatbot.module.scss";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { TbMessageChatbot } from "react-icons/tb";
import { IoClose, IoSendSharp } from "react-icons/io5";
import Image from "next/image";
export default function ChatWidget() {
  const prompts = ["Want to explore new arrivals?", "See today's best deals?"];

  const [open, setOpen] = useState(false);
  const [chat, setChat] = useState([
    { from: "bot", text: "Hi! How can I help you today?" },
  ]);

  const [input, setInput] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const chatEndRef = useRef(null);
  const chatBoxRef = useRef(null);
  const handleClickOutside = (e) => {
    if (chatBoxRef.current && !chatBoxRef.current.contains(e.target)) {
      setOpen(false);
    }
  };

  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
    if (open) {
      document.addEventListener("click", handleClickOutside);
    }
    return () => document.removeEventListener("click", handleClickOutside);
  }, [chat, open]);

  async function ask(q) {
    if (q.trim() === "" || isProcessing) return;
    setChat((c) => [...c, { from: "user", text: q }]);
    try {
      setIsProcessing(true);
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: q }),
      });
      const { answer } = await res.json();
      if (!res.ok) throw new Error("Failed to fetch answer");
      setChat((c) => [...c, { from: "bot", text: answer }]);
    } catch {
      setChat((c) => [
        ...c,
        {
          from: "bot",
          text: "Oops, something went wrong. Please try again later.",
        },
      ]);
    } finally {
      setIsProcessing(false);
    }
  }

  return (
    <>
      <button
        aria-label="chatbot"
        onClick={() => setOpen(true)}
        className={styles.chatBtn}
      >
        <TbMessageChatbot />
      </button>
      {open && (
        <div className={styles.chatBox} ref={chatBoxRef}>
          <nav>
            <div>
              <Image
                src={"/favicon.ico" || "/image/imageFail.jpg"}
                alt="logo"
                height={100}
                width={100}
              />
              <span>Geer</span>
            </div>
            <button
              onClick={() => setOpen(false)}
              className={styles.closeButton}
            >
              <IoClose />
            </button>
          </nav>

          <div className={styles.history}>
            {chat.map((msg, i) => (
              <div key={i} className={styles.message}>
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  components={{
                    p: ({ node, ...props }) => <span {...props} />,
                  }}
                >
                  {msg.text}
                </ReactMarkdown>
              </div>
            ))}
            <div ref={chatEndRef} />
          </div>

          <div className={styles.prompts}>
            {prompts.map((p, i) => (
              <button key={i} onClick={() => ask(p)}>
                {p}
              </button>
            ))}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              ask(input.trim());
              setInput("");
            }}
            className={styles.inputArea}
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type your question..."
              className={styles.textInput}
            />
            <button aria-label="Ask AI" type="submit">
              <IoSendSharp />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
