import React, { useState, useEffect } from 'react';

const Sidebar = ({ user, onLogout, onNewConversation, onSelectConversation, selectedConversationId }) => {
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchConversations = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/conversations', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setConversations(data.conversations);
      }
    } catch (error) {
      console.error('Error fetching conversations:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchConversations();
  }, []);

  const handleNewConversation = () => {
    onNewConversation();
  };

  const handleSelectConversation = (conversationId) => {
    onSelectConversation(conversationId);
  };

  const handleDeleteConversation = async (conversationId, e) => {
    e.stopPropagation();
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/conversation/${conversationId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        setConversations(conversations.filter(conv => conv._id !== conversationId));
        if (selectedConversationId === conversationId) {
          onNewConversation();
        }
      }
    } catch (error) {
      console.error('Error deleting conversation:', error);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    onLogout();
  };

  return (
    <div className="sidebar">
      <div className="user-info">
        <h3>Welcome, {user?.username}!</h3>
        <p className="ai-info">🤖 Llama 3.1 8B AI Assistant</p>
      </div>
      
      <div className="conversations-section">
        <div className="conversations-header">
          <h4>Conversations</h4>
          <button 
            onClick={handleNewConversation}
            className="new-conversation-btn"
          >
            + New Chat
          </button>
        </div>
        
        <div className="conversations-list">
          {loading ? (
            <div className="loading">Loading conversations...</div>
          ) : conversations.length === 0 ? (
            <div className="no-conversations">
              <p>No conversations yet</p>
              <p>Start a new chat to begin!</p>
            </div>
          ) : (
            conversations.map((conversation) => (
              <div
                key={conversation._id}
                className={`conversation-item ${selectedConversationId === conversation._id ? 'active' : ''}`}
                onClick={() => handleSelectConversation(conversation._id)}
              >
                <div className="conversation-info">
                  <h5>{conversation.title}</h5>
                  <p>{new Date(conversation.updatedAt).toLocaleDateString()}</p>
                </div>
                <button
                  onClick={(e) => handleDeleteConversation(conversation._id, e)}
                  className="delete-conversation-btn"
                  title="Delete conversation"
                >
                  🗑️
                </button>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="sidebar-footer">
        <button 
          onClick={handleLogout}
          className="logout-button"
        >
          Logout
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
