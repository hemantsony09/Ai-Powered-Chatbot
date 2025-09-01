import express from 'express';
import dotenv from 'dotenv';
import { auth } from '../middleware/auth.js';
import Conversation from '../models/Conversation.js';

dotenv.config();

const router = express.Router();

const OLLAMA_BASE_URL = process.env.OLLAMA_BASE_URL || 'http://localhost:11434';
const OLLAMA_MODEL = process.env.OLLAMA_MODEL || 'llama3.1:8b';
const MAX_CONVERSATION_HISTORY = parseInt(process.env.MAX_CONVERSATION_HISTORY) || 20;
const CONTEXT_MESSAGES = parseInt(process.env.CONTEXT_MESSAGES) || 10;

router.post('/chat', auth, async (req, res) => {
  try {
    const { message, conversationId } = req.body;
    const userId = req.user._id;
    
    if (!message) {
      return res.status(400).json({
        success: false,
        message: 'Message is required'
      });
    }

    let conversation;
    
    if (conversationId) {
      conversation = await Conversation.findOne({ 
        _id: conversationId, 
        userId: userId,
        isActive: true 
      });
      
      if (!conversation) {
        return res.status(404).json({
          success: false,
          message: 'Conversation not found'
        });
      }
    } else {
      conversation = new Conversation({
        userId: userId,
        title: message.substring(0, 50) + (message.length > 50 ? '...' : ''),
        messages: []
      });
      await conversation.save();
    }

    await conversation.addMessage('user', message);

    const recentMessages = conversation.getRecentMessages(CONTEXT_MESSAGES);
    const context = recentMessages.map(msg => `${msg.role}: ${msg.content}`).join('\n');

    const contextualPrompt = `You are having a conversation with ${req.user.username}. Here's the recent conversation history:

${context}

Please respond naturally and remember details about ${req.user.username} from the conversation. Be helpful and engaging.`;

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
    
    await conversation.addMessage('assistant', data.response);

    if (conversation.messages.length > MAX_CONVERSATION_HISTORY) {
      conversation.messages = conversation.messages.slice(-MAX_CONVERSATION_HISTORY);
      await conversation.save();
    }

    res.json({ 
      success: true,
      reply: data.response,
      conversationId: conversation._id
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

router.get('/conversations', auth, async (req, res) => {
  try {
    const conversations = await Conversation.find({ 
      userId: req.user._id,
      isActive: true 
    })
    .select('title createdAt updatedAt messages')
    .sort({ updatedAt: -1 })
    .limit(50);

    res.json({
      success: true,
      conversations: conversations
    });
  } catch (error) {
    console.error('Error fetching conversations:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch conversations'
    });
  }
});

router.get('/conversation/:conversationId', auth, async (req, res) => {
  try {
    const { conversationId } = req.params;
    const conversation = await Conversation.findOne({ 
      _id: conversationId, 
      userId: req.user._id,
      isActive: true 
    });
    
    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: 'Conversation not found'
      });
    }
    
    res.json({
      success: true,
      conversation: conversation
    });
  } catch (error) {
    console.error('Error fetching conversation:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch conversation'
    });
  }
});

router.delete('/conversation/:conversationId', auth, async (req, res) => {
  try {
    const { conversationId } = req.params;
    const conversation = await Conversation.findOneAndUpdate(
      { 
        _id: conversationId, 
        userId: req.user._id 
      },
      { isActive: false },
      { new: true }
    );
    
    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: 'Conversation not found'
      });
    }
    
    res.json({
      success: true,
      message: 'Conversation deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting conversation:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete conversation'
    });
  }
});

router.get('/health', (req, res) => {
  res.json({ 
    success: true, 
    message: 'Backend is running',
    timestamp: new Date().toISOString(),
    configuration: {
      ollamaUrl: OLLAMA_BASE_URL,
      model: OLLAMA_MODEL,
      maxHistory: MAX_CONVERSATION_HISTORY,
      contextMessages: CONTEXT_MESSAGES
    }
  });
});

export default router;
