/**
 * Web Server for AI Agent
 * Provides REST API and WebSocket interface
 */

import express from 'express';
import { WebSocketServer } from 'ws';
import { Agent } from './core/Agent.js';
import { WebSearchPlugin } from './plugins/WebSearchPlugin.js';
import { EmailPlugin } from './plugins/EmailPlugin.js';
import { FilePlugin } from './plugins/FilePlugin.js';
import { SchedulerPlugin } from './plugins/SchedulerPlugin.js';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));

// Initialize Agent
const agent = new Agent({
  name: process.env.AGENT_NAME || 'WorkBot',
  model: process.env.AGENT_MODEL || 'gpt-4-turbo-preview',
  maxConcurrentTasks: parseInt(process.env.MAX_CONCURRENT_TASKS) || 3,
  mockMode: !process.env.OPENAI_API_KEY
});

// Register plugins
agent.registerPlugin('web-search', new WebSearchPlugin());
agent.registerPlugin('email', new EmailPlugin());
agent.registerPlugin('file', new FilePlugin());
agent.registerPlugin('scheduler', new SchedulerPlugin());

// Start agent
agent.start();

// WebSocket clients
const wsClients = new Set();

// Broadcast to all WebSocket clients
function broadcast(data) {
  const message = JSON.stringify(data);
  wsClients.forEach(client => {
    if (client.readyState === 1) { // OPEN
      client.send(message);
    }
  });
}

// Agent event listeners
agent.on('task_added', (data) => broadcast({ event: 'task_added', data }));
agent.on('task_started', (data) => broadcast({ event: 'task_started', data }));
agent.on('task_completed', (data) => broadcast({ event: 'task_completed', data }));
agent.on('task_error', (data) => broadcast({ event: 'task_error', data }));

// REST API Endpoints

app.get('/api/status', (req, res) => {
  res.json(agent.getStatus());
});

app.get('/api/tasks', (req, res) => {
  res.json({
    tasks: agent.getTasks()
  });
});

app.post('/api/tasks', async (req, res) => {
  try {
    const { description, priority, data } = req.body;

    if (!description) {
      return res.status(400).json({ error: 'description is required' });
    }

    const taskId = await agent.addTask({
      description,
      priority: priority || 'normal',
      data
    });

    res.json({
      success: true,
      taskId,
      message: 'Task added successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

app.post('/api/query', async (req, res) => {
  try {
    const { question } = req.body;

    if (!question) {
      return res.status(400).json({ error: 'question is required' });
    }

    const response = await agent.query(question);

    res.json({
      success: true,
      response
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

app.get('/api/memory/recent', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;
    const memories = await agent.memory.getRecent(limit);

    res.json({
      success: true,
      memories
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

app.get('/api/memory/search', async (req, res) => {
  try {
    const { q } = req.query;

    if (!q) {
      return res.status(400).json({ error: 'q parameter is required' });
    }

    const results = await agent.memory.search(q);

    res.json({
      success: true,
      results
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

app.get('/api/plugins', (req, res) => {
  const plugins = Array.from(agent.plugins.entries()).map(([name, plugin]) => ({
    name,
    capabilities: plugin.getCapabilities ? plugin.getCapabilities() : null
  }));

  res.json({
    success: true,
    plugins
  });
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Start HTTP server
const server = app.listen(PORT, () => {
  console.log(`\n🤖 AI Work Agent Server`);
  console.log(`📡 HTTP Server: http://localhost:${PORT}`);
  console.log(`🔌 WebSocket: ws://localhost:${PORT}`);
  console.log(`\n✨ Agent Status:`);
  console.log(`   Name: ${agent.name}`);
  console.log(`   Model: ${agent.model}`);
  console.log(`   Plugins: ${Array.from(agent.plugins.keys()).join(', ')}`);
  console.log(`   Mock Mode: ${agent.aiProvider.mockMode}`);
  console.log(`\n📝 API Endpoints:`);
  console.log(`   GET  /api/status - Agent status`);
  console.log(`   GET  /api/tasks - List tasks`);
  console.log(`   POST /api/tasks - Add task`);
  console.log(`   POST /api/query - Ask question`);
  console.log(`   GET  /api/memory/recent - Recent memories`);
  console.log(`   GET  /api/plugins - List plugins`);
  console.log(`\n🌐 Open http://localhost:${PORT} in your browser\n`);
});

// WebSocket Server
const wss = new WebSocketServer({ server });

wss.on('connection', (ws) => {
  console.log('🔌 WebSocket client connected');
  wsClients.add(ws);

  // Send current status on connection
  ws.send(JSON.stringify({
    event: 'connected',
    data: agent.getStatus()
  }));

  ws.on('message', async (message) => {
    try {
      const data = JSON.parse(message);

      switch (data.type) {
        case 'add_task':
          const taskId = await agent.addTask(data.task);
          ws.send(JSON.stringify({
            event: 'task_added',
            data: { taskId }
          }));
          break;

        case 'query':
          const response = await agent.query(data.question);
          ws.send(JSON.stringify({
            event: 'query_response',
            data: { response }
          }));
          break;

        case 'get_status':
          ws.send(JSON.stringify({
            event: 'status',
            data: agent.getStatus()
          }));
          break;

        default:
          ws.send(JSON.stringify({
            event: 'error',
            data: { message: 'Unknown message type' }
          }));
      }
    } catch (error) {
      ws.send(JSON.stringify({
        event: 'error',
        data: { message: error.message }
      }));
    }
  });

  ws.on('close', () => {
    console.log('🔌 WebSocket client disconnected');
    wsClients.delete(ws);
  });
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('\n🛑 Shutting down gracefully...');
  agent.stop();
  server.close(() => {
    console.log('✅ Server closed');
    process.exit(0);
  });
});
