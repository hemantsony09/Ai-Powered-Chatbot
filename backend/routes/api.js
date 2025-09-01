import express from 'express';
import dotenv from 'dotenv';

dotenv.config();

const router = express.Router();

const conversations = new Map();

const OLLAMA_BASE_URL = process.env.OLLAMA_BASE_URL || 'http://localhost:11434';
const OLLAMA_MODEL = process.env.OLLAMA_MODEL || 'llama3.1:8b';
const MAX_CONVERSATION_HISTORY = parseInt(process.env.MAX_CONVERSATION_HISTORY) || 20;
const CONTEXT_MESSAGES = parseInt(process.env.CONTEXT_MESSAGES) || 10;

router.post('/chat', async (req, res) => {
  try {
    const { message, username } = req.body;
    
    if (!message) {
      return res.status(400).json({
        success: false,
        message: 'Message is required'
      });
    }

    if (!conversations.has(username)) {
      conversations.set(username, []);
    }
    const userConversation = conversations.get(username);

    userConversation.push({ role: 'user', content: message });

    const recentMessages = userConversation.slice(-CONTEXT_MESSAGES);
    const context = recentMessages.map(msg => `${msg.role}: ${msg.content}`).join('\n');

    const contextualPrompt = `You are having a conversation with ${username}. Here's the recent conversation history:

${context}

Please respond naturally and remember details about ${username} from the conversation. Be helpful and engaging.`;

    const response = await fetch(`${OLLAMA_BASE_URL}/api/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: OLLAMA_MODEL, 
        prompt: contextualPrompt,
        stream: false
      })
    });
    
    if (!response.ok) {
      throw new Error(`Ollama API error: ${response.status}`);
    }
    
    const data = await response.json();
    
    userConversation.push({ role: 'assistant', content: data.response });

    if (userConversation.length > MAX_CONVERSATION_HISTORY) {
      userConversation.splice(0, userConversation.length - MAX_CONVERSATION_HISTORY);
    }

    res.json({ 
      success: true,
      reply: data.response 
    });
  } catch (error) {
    console.error('Error with Ollama:', error);
    res.status(500).json({ 
      success: false,
      error: 'Failed to get response from Ollama',
      details: error.message 
    });
  }
});

router.get('/conversation/:username', (req, res) => {
  const { username } = req.params;
  const conversation = conversations.get(username) || [];
  
  res.json({
    success: true,
    conversation: conversation
  });
});

router.delete('/conversation/:username', (req, res) => {
  const { username } = req.params;
  conversations.delete(username);
  
  res.json({
    success: true,
    message: 'Conversation history cleared'
  });
});

router.get('/health', (req, res) => {
  res.json({ 
    success: true, 
    message: 'Backend is running',
    timestamp: new Date().toISOString(),
    activeConversations: conversations.size,
    configuration: {
      ollamaUrl: OLLAMA_BASE_URL,
      model: OLLAMA_MODEL,
      maxHistory: MAX_CONVERSATION_HISTORY,
      contextMessages: CONTEXT_MESSAGES
    }
  });
});

export default router;
