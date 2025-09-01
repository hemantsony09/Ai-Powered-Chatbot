import React, { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";
import "highlight.js/styles/github.css";

export default function App() {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content: "Hello 👋 I'm **Llama3.1:8b** running locally!\n\nHow can I help?",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [editIndex, setEditIndex] = useState(null);

  const sendMessage = async (customMessage) => {
    const userInput = customMessage ?? input;
    if (!userInput.trim()) return;

    const newMessage = { role: "user", content: userInput };
    setMessages((prev) => [...prev, newMessage]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("http://localhost:11434/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "llama3.1:8b",
          messages: [...messages, newMessage],
        }),
      });

      const reader = res.body.getReader();
      let botReply = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = new TextDecoder("utf-8").decode(value);
        const lines = chunk.split("\n").filter((line) => line.trim() !== "");
        for (let line of lines) {
          try {
            const json = JSON.parse(line);
            if (json.message?.content) {
              botReply += json.message.content;
              setMessages((prev) => {
                const updated = [...prev];
                if (updated[updated.length - 1].role === "assistant") {
                  updated[updated.length - 1].content = botReply;
                } else {
                  updated.push({ role: "assistant", content: botReply });
                }
                return updated;
              });
            }
          } catch (err) {
            console.error("Parse error:", err);
          }
        }
      }
    } catch (err) {
      console.error("Chat error:", err);
    } finally {
      setLoading(false);
      setEditIndex(null);
    }
  };

  const handleEdit = (idx) => {
    setInput(messages[idx].content);
    setEditIndex(idx);
  };

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      <header className="p-4 bg-gray-900 text-white font-semibold text-lg text-center shadow">
        🦙 Llama3.1:8b Chat
      </header>

      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`flex items-start gap-3 ${
              msg.role === "user" ? "justify-end" : "justify-start"
            }`}
          >
            {msg.role === "assistant" && (
              <div className="w-9 h-9 rounded-full bg-gray-200 flex items-center justify-center text-lg">
                🤖
              </div>
            )}
            <div
              className={`max-w-2xl px-4 py-3 rounded-2xl shadow-sm text-sm leading-relaxed ${
                msg.role === "user"
                  ? "bg-blue-600 text-white rounded-br-none"
                  : "bg-white border border-gray-200 text-gray-900 rounded-bl-none"
              }`}
            >
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                rehypePlugins={[rehypeHighlight]}
                components={{
                  code({ inline, className, children, ...props }) {
                    return !inline ? (
                      <div className="relative bg-gray-900 text-gray-100 rounded-md p-3 my-3">
                        <button
                          onClick={(e) => {
                            e.preventDefault();
                            const codeElement = e.target.parentElement.querySelector('code');
                            const textContent = codeElement.textContent || codeElement.innerText;
                            navigator.clipboard.writeText(textContent);
                          }}
                          className="absolute top-2 right-2 text-xs bg-gray-700 px-2 py-1 rounded hover:bg-gray-600"
                        >
                          Copy
                        </button>
                        <pre className="overflow-x-auto text-sm">
                          <code className={className} {...props}>
                            {children}
                          </code>
                        </pre>
                      </div>
                    ) : (
                      <code className="bg-gray-200 text-red-600 px-1 rounded">
                        {children}
                      </code>
                    );
                  },
                  strong({ children }) {
                    return <strong className="font-bold">{children}</strong>;
                  },
                }}
              >
                {msg.content}
              </ReactMarkdown>

              {msg.role === "user" && (
                <div className="mt-2 flex gap-2 text-xs">
                  <button
                    onClick={() => handleEdit(idx)}
                    className="px-2 py-1 rounded bg-yellow-500 text-white hover:bg-yellow-600"
                  >
                    ✏️ Edit & Resend
                  </button>
                </div>
              )}
            </div>
            {msg.role === "user" && (
              <div className="w-9 h-9 rounded-full bg-blue-600 text-white flex items-center justify-center text-lg">
                👤
              </div>
            )}
          </div>
        ))}

        {loading && (
          <div className="flex justify-start items-center gap-2">
            <div className="w-9 h-9 rounded-full bg-gray-200 flex items-center justify-center text-lg">
              🤖
            </div>
            <div className="px-4 py-2 bg-gray-300 text-black rounded-2xl animate-pulse">
              Thinking...
            </div>
          </div>
        )}
      </div>

      <div className="p-4 bg-white flex gap-2 border-t border-gray-200">
        <input
          type="text"
          className="flex-1 border border-gray-300 rounded-full px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Type a message..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && sendMessage()}
        />
        <button
          className="px-5 py-2 bg-blue-600 text-white rounded-full hover:bg-blue-700 disabled:opacity-50"
          onClick={() =>
            editIndex !== null ? sendMessage(input) : sendMessage()
          }
          disabled={loading}
        >
          {editIndex !== null ? "Resend" : "Send"}
        </button>
      </div>
    </div>
  );
}
