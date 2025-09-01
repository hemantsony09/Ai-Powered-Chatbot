import React, { useState, useEffect } from 'react';
import ChatMessage from './ChatMessage.jsx';

const ChatArea = ({ messages, loading, onSendMessage, onEditMessage, conversationId }) => {
  const [input, setInput] = useState('');
  const [editIndex, setEditIndex] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const messageToSend = editIndex !== null ? input : input;
    await onSendMessage(messageToSend, conversationId);
    setInput('');
    setEditIndex(null);
  };

  const handleEdit = (index) => {
    setInput(messages[index].content);
    setEditIndex(index);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <div className="chat-area">
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {messages.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-center text-gray-500">
              <h2 className="text-2xl font-bold mb-2">Welcome to AI Chat!</h2>
              <p className="text-lg">Start a new conversation to begin chatting with the AI.</p>
            </div>
          </div>
        ) : (
          messages.map((message, index) => (
            <ChatMessage
              key={index}
              message={message}
              index={index}
              onEdit={handleEdit}
            />
          ))
        )}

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
          onKeyDown={handleKeyDown}
          disabled={loading}
        />
        <button
          className="px-5 py-2 bg-blue-600 text-white rounded-full hover:bg-blue-700 disabled:opacity-50"
          onClick={handleSubmit}
          disabled={loading || !input.trim()}
        >
          {editIndex !== null ? "Resend" : "Send"}
        </button>
      </div>
    </div>
  );
};

export default ChatArea;
