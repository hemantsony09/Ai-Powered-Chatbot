import React, { useState, useEffect } from 'react';
import Login from './components/Login.jsx';
import Register from './components/Register.jsx';
import Sidebar from './components/Sidebar.jsx';
import ChatArea from './components/ChatArea.jsx';
import './index.css';

function App() {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [authMode, setAuthMode] = useState('login');
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedConversationId, setSelectedConversationId] = useState(null);

  useEffect(() => {
    const savedToken = localStorage.getItem('token');
    const savedUser = localStorage.getItem('user');
    
    if (savedToken && savedUser) {
      setToken(savedToken);
      setUser(JSON.parse(savedUser));
    }
  }, []);

  const handleLogin = (userData, userToken) => {
    setUser(userData);
    setToken(userToken);
  };

  const handleRegister = (userData, userToken) => {
    setUser(userData);
    setToken(userToken);
  };

  const handleLogout = () => {
    setUser(null);
    setToken(null);
    setMessages([]);
    setSelectedConversationId(null);
  };

  const handleNewConversation = () => {
    setMessages([]);
    setSelectedConversationId(null);
  };

  const handleSelectConversation = async (conversationId) => {
    try {
      const response = await fetch(`/api/conversation/${conversationId}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setMessages(data.conversation.messages);
        setSelectedConversationId(conversationId);
      }
    } catch (error) {
      console.error('Error fetching conversation:', error);
    }
  };

  const handleSendMessage = async (message, conversationId) => {
    setLoading(true);
    
    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          message,
          conversationId: conversationId || selectedConversationId
        })
      });

      if (response.ok) {
        const data = await response.json();
        
        const newMessage = { role: 'user', content: message };
        const aiMessage = { role: 'assistant', content: data.reply };
        
        setMessages(prev => [...prev, newMessage, aiMessage]);
        
        if (!selectedConversationId) {
          setSelectedConversationId(data.conversationId);
        }
      } else {
        console.error('Error sending message');
      }
    } catch (error) {
      console.error('Error sending message:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!user || !token) {
    return (
      <div className="app">
        {authMode === 'login' ? (
          <Login 
            onLogin={handleLogin} 
            onSwitchToRegister={() => setAuthMode('register')} 
          />
        ) : (
          <Register 
            onRegister={handleRegister} 
            onSwitchToLogin={() => setAuthMode('login')} 
          />
        )}
      </div>
    );
  }

  return (
    <div className="app">
      <div className="chat-container">
        <Sidebar
          user={user}
          onLogout={handleLogout}
          onNewConversation={handleNewConversation}
          onSelectConversation={handleSelectConversation}
          selectedConversationId={selectedConversationId}
        />
        <ChatArea
          messages={messages}
          loading={loading}
          onSendMessage={handleSendMessage}
          conversationId={selectedConversationId}
        />
      </div>
    </div>
  );
}

export default App;
