# MERN Chat Assistant with DeepSeek Integration

A full-stack chat application built with the MERN stack (MongoDB, Express.js, React, Node.js) that integrates with DeepSeek AI models through Ollama for intelligent conversations.

## 🚀 Features

- **User Authentication**: Secure registration and login system
- **Real-time Chat**: Interactive chat interface with conversation history
- **DeepSeek AI Integration**: Powered by DeepSeek models via Ollama
- **Conversation Management**: Save, retrieve, and manage chat conversations
- **Modern UI**: Beautiful, responsive interface built with React and Material-UI
- **Context Awareness**: AI remembers conversation context for better responses

## 🛠️ Tech Stack

### Backend
- **Node.js** with Express.js
- **MongoDB** with Mongoose ODM
- **JWT** for authentication
- **Ollama** for AI model integration
- **DeepSeek** AI models

### Frontend
- **React 19** with Vite
- **Material-UI** for components
- **Tailwind CSS** for styling
- **Axios** for API calls
- **React Markdown** for message rendering

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v18 or higher)
- **npm** or **yarn**
- **MongoDB** (local installation or MongoDB Atlas)
- **Ollama** (for running DeepSeek models)

## 🔧 Installation & Setup

### 1. Clone the Repository

```bash
git clone https://github.com/hemantsony09/Ai-Powered-Chatbot
cd mern-chat-assistant
```

### 2. Install Ollama and DeepSeek Model

#### Install Ollama
```bash
# macOS
brew install ollama

# Linux
curl -fsSL https://ollama.ai/install.sh | sh

# Windows
# Download from https://ollama.ai/download
```

#### Pull DeepSeek Model
```bash
# Pull the DeepSeek model (choose one based on your system capabilities)
ollama pull deepseek-coder:6.7b        # For coding tasks
ollama pull deepseek-coder:33b         # Larger model for better performance
ollama pull deepseek-rl:6.7b          # For general conversations
ollama pull deepseek-rl:33b           # Larger model for better performance

# Start Ollama service
ollama serve
```

### 3. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Create environment file
cp .env.example .env
```

#### Configure Environment Variables

Create a `.env` file in the `backend` directory with the following variables:

```env
# Server Configuration
PORT=5001
NODE_ENV=development

# Database
MONGODB_URI=mongodb://localhost:27017/chat-assistant
# For MongoDB Atlas: mongodb+srv://username:password@cluster.mongodb.net/chat-assistant

# JWT Secret
JWT_SECRET=your-super-secret-jwt-key-here

# CORS Configuration
CORS_ORIGIN=http://localhost:5174

# Ollama Configuration
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_MODEL=deepseek-coder:6.7b

# Conversation Settings
MAX_CONVERSATION_HISTORY=20
CONTEXT_MESSAGES=10
```

#### Start Backend Server

```bash
# Development mode with auto-restart
npm run dev

# Production mode
npm start
```

The backend server will start on `http://localhost:5001`

### 4. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

The frontend will start on `http://localhost:5174`

## 🎯 Usage

### 1. Start All Services

Make sure all services are running:

```bash
# Terminal 1: Start Ollama
ollama serve

# Terminal 2: Start Backend
cd backend && npm run dev

# Terminal 3: Start Frontend
cd frontend && npm run dev
```

### 2. Access the Application

1. Open your browser and go to `http://localhost:5174`
2. Register a new account or login with existing credentials
3. Start chatting with the DeepSeek AI assistant!

### 3. API Endpoints

#### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user info

#### Chat
- `POST /api/chat` - Send message to AI
- `GET /api/conversations` - Get user's conversations
- `GET /api/conversation/:id` - Get specific conversation
- `DELETE /api/conversation/:id` - Delete conversation

#### Health Check
- `GET /api/health` - Check backend status
- `GET /health` - Basic health check

## 🔧 Configuration Options

### Ollama Models

You can switch between different DeepSeek models by updating the `OLLAMA_MODEL` environment variable:

```env
# For coding assistance
OLLAMA_MODEL=deepseek-coder:6.7b

# For general conversations
OLLAMA_MODEL=deepseek-rl:6.7b

# For better performance (requires more RAM)
OLLAMA_MODEL=deepseek-coder:33b
```

### Conversation Settings

```env
# Maximum messages to keep in conversation history
MAX_CONVERSATION_HISTORY=20

# Number of recent messages to include in context
CONTEXT_MESSAGES=10
```

## 🐛 Troubleshooting

### Common Issues

#### 1. Ollama Connection Error
```
Error: Failed to get response from Ollama
```
**Solution**: 
- Ensure Ollama is running: `ollama serve`
- Check if the model is pulled: `ollama list`
- Verify the model name in `.env` file

#### 2. MongoDB Connection Error
```
MongoDB connection error
```
**Solution**:
- Ensure MongoDB is running locally or check Atlas connection string
- Verify `MONGODB_URI` in `.env` file

#### 3. CORS Error
```
Access to fetch at 'http://localhost:5001' from origin 'http://localhost:5174' has been blocked by CORS policy
```
**Solution**:
- Check `CORS_ORIGIN` in backend `.env` file
- Ensure frontend URL matches the CORS origin

#### 4. Model Not Found
```
Error: model 'deepseek-coder:6.7b' not found
```
**Solution**:
- Pull the model: `ollama pull deepseek-coder:6.7b`
- Check available models: `ollama list`

### Performance Optimization

#### For Better AI Responses
1. Use larger models (33b) if you have sufficient RAM
2. Increase `CONTEXT_MESSAGES` for better context awareness
3. Ensure Ollama has enough system resources

#### For Better Performance
1. Use smaller models (6.7b) for faster responses
2. Reduce `MAX_CONVERSATION_HISTORY` to save memory
3. Use SSD storage for better I/O performance

## 📁 Project Structure

```
mern-chat-assistant/
├── backend/
│   ├── config/
│   │   └── database.js          # MongoDB connection
│   ├── middleware/
│   │   └── auth.js              # JWT authentication
│   ├── models/
│   │   ├── User.js              # User model
│   │   └── Conversation.js      # Conversation model
│   ├── routes/
│   │   ├── auth.js              # Authentication routes
│   │   └── api.js               # Chat API routes
│   ├── server.js                # Express server
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ChatArea.jsx     # Main chat interface
│   │   │   ├── ChatMessage.jsx  # Individual message component
│   │   │   ├── Login.jsx        # Login form
│   │   │   ├── Register.jsx     # Registration form
│   │   │   └── Sidebar.jsx      # Conversation sidebar
│   │   ├── App.jsx              # Main app component
│   │   └── main.jsx             # App entry point
│   └── package.json
└── README.md
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Commit your changes: `git commit -am 'Add some feature'`
4. Push to the branch: `git push origin feature-name`
5. Submit a pull request

## 📄 License

This project is licensed under the ISC License.

## 🙏 Acknowledgments

- [Ollama](https://ollama.ai/) for providing the AI model runtime
- [DeepSeek](https://www.deepseek.com/) for the powerful AI models
- [Material-UI](https://mui.com/) for the beautiful UI components
- [MongoDB](https://www.mongodb.com/) for the database solution


