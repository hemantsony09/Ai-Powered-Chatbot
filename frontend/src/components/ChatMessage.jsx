import React from 'react';
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";

const ChatMessage = ({ message, index, onEdit }) => {
  const handleCopy = (e) => {
    e.preventDefault();
    const codeElement = e.target.parentElement.querySelector('code');
    const textContent = codeElement.textContent || codeElement.innerText;
    navigator.clipboard.writeText(textContent);
  };

  return (
    <div
      className={`flex items-start gap-3 ${
        message.role === "user" ? "justify-end" : "justify-start"
      }`}
    >
      {message.role === "assistant" && (
        <div className="w-9 h-9 rounded-full bg-gray-200 flex items-center justify-center text-lg">
          🤖
        </div>
      )}
      
      <div
        className={`max-w-2xl px-4 py-3 rounded-2xl shadow-sm text-sm leading-relaxed ${
          message.role === "user"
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
                    onClick={handleCopy}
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
          {message.content}
        </ReactMarkdown>

        {message.role === "user" && onEdit && (
          <div className="mt-2 flex gap-2 text-xs">
            <button
              onClick={() => onEdit(index)}
              className="px-2 py-1 rounded bg-yellow-500 text-white hover:bg-yellow-600"
            >
              ✏️ Edit & Resend
            </button>
          </div>
        )}
      </div>
      
      {message.role === "user" && (
        <div className="w-9 h-9 rounded-full bg-blue-600 text-white flex items-center justify-center text-lg">
          👤
        </div>
      )}
    </div>
  );
};

export default ChatMessage;
