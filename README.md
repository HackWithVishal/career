# AI Work Agent

An intelligent AI agent system designed to handle work tasks autonomously. Built with Node.js, featuring task management, memory, extensible plugins, and real-time web interface.

## Features

- **Intelligent Task Management**: Priority-based task queue with concurrent execution
- **Memory System**: Persistent memory that learns from past interactions
- **Plugin Architecture**: Extensible system with pre-built plugins
- **Real-time Web Interface**: Beautiful dashboard for monitoring and control
- **WebSocket Support**: Live updates and event streaming
- **REST API**: Full programmatic control
- **Multiple AI Providers**: OpenAI and Anthropic support

## Quick Start

### 1. Installation

```bash
npm install
```

### 2. Configuration

Copy `.env.example` to `.env` and configure:

```bash
cp .env.example .env
```

Edit `.env`:

```env
# AI Provider (openai or anthropic)
AI_PROVIDER=openai
OPENAI_API_KEY=your_api_key_here

# Agent Configuration
AGENT_NAME=WorkBot
AGENT_MODEL=gpt-4-turbo-preview
MAX_CONCURRENT_TASKS=3

# Server Configuration
PORT=3000
```

### 3. Run

**Start the agent (CLI mode):**
```bash
npm start
```

**Start the web server:**
```bash
npm run server
```

Then open http://localhost:3000 in your browser.

## Architecture

### Core Components

#### Agent (`src/core/Agent.js`)
The main agent controller that orchestrates task execution, manages plugins, and maintains state.

```javascript
import { Agent } from './src/core/Agent.js';

const agent = new Agent({
  name: 'MyAgent',
  model: 'gpt-4-turbo-preview',
  maxConcurrentTasks: 3
});

await agent.start();
await agent.addTask({
  description: 'Analyze market trends',
  priority: 'high'
});
```

#### Task Queue (`src/core/TaskQueue.js`)
Priority-based queue that manages task scheduling and execution order.

#### Memory (`src/core/Memory.js`)
Persistent memory system that stores context and learns from interactions.

#### AI Provider (`src/core/AIProvider.js`)
Abstraction layer supporting multiple AI providers (OpenAI, Anthropic).

### Built-in Plugins

#### WebSearchPlugin
Search the web for information.

```javascript
{
  tool: 'web-search',
  parameters: {
    query: 'latest AI trends'
  }
}
```

#### EmailPlugin
Send emails (mock by default, configurable for real sending).

```javascript
{
  tool: 'email',
  parameters: {
    to: 'user@example.com',
    subject: 'Report',
    body: 'Here is your report...'
  }
}
```

#### FilePlugin
Read and write files within allowed directories.

```javascript
{
  tool: 'file',
  parameters: {
    operation: 'write',
    filePath: './data/report.txt',
    content: 'Report content...'
  }
}
```

#### SchedulerPlugin
Schedule recurring tasks using cron expressions.

```javascript
{
  tool: 'scheduler',
  parameters: {
    operation: 'create',
    name: 'daily-report',
    schedule: '0 9 * * *',
    taskDescription: 'Generate daily report'
  }
}
```

## API Reference

### REST Endpoints

#### `GET /api/status`
Get agent status and statistics.

**Response:**
```json
{
  "name": "WorkBot",
  "isRunning": true,
  "activeTasks": ["task_1"],
  "queuedTasks": 3,
  "totalTasksProcessed": 42,
  "plugins": ["web-search", "email", "file", "scheduler"]
}
```

#### `POST /api/tasks`
Add a new task to the queue.

**Request:**
```json
{
  "description": "Research AI trends and create summary",
  "priority": "high",
  "data": {
    "topic": "artificial intelligence"
  }
}
```

**Response:**
```json
{
  "success": true,
  "taskId": "task_123_1234567890",
  "message": "Task added successfully"
}
```

#### `GET /api/tasks`
List all tasks in the queue.

#### `POST /api/query`
Ask the agent a question.

**Request:**
```json
{
  "question": "What tasks have you completed today?"
}
```

**Response:**
```json
{
  "success": true,
  "response": "I have completed 5 tasks today including..."
}
```

#### `GET /api/memory/recent?limit=10`
Get recent memories.

#### `GET /api/memory/search?q=report`
Search through memory.

#### `GET /api/plugins`
List available plugins and their capabilities.

### WebSocket Events

Connect to `ws://localhost:3000` for real-time updates.

**Events from server:**
- `connected` - Initial connection with agent status
- `task_added` - New task added to queue
- `task_started` - Task execution started
- `task_completed` - Task finished successfully
- `task_error` - Task failed

**Events to server:**
```javascript
// Add task
ws.send(JSON.stringify({
  type: 'add_task',
  task: {
    description: 'Do something',
    priority: 'normal'
  }
}));

// Query agent
ws.send(JSON.stringify({
  type: 'query',
  question: 'What is the status?'
}));

// Get status
ws.send(JSON.stringify({
  type: 'get_status'
}));
```

## Creating Custom Plugins

```javascript
export class CustomPlugin {
  constructor(config = {}) {
    this.name = 'custom-plugin';
    this.description = 'Does custom work';
  }

  async execute(parameters, context) {
    // Your plugin logic here
    const result = await doSomething(parameters);

    // Emit events
    context.emit('custom_event', { data: result });

    return {
      success: true,
      result
    };
  }

  getCapabilities() {
    return {
      name: this.name,
      description: this.description,
      parameters: [
        {
          name: 'param1',
          type: 'string',
          required: true,
          description: 'Parameter description'
        }
      ]
    };
  }
}

// Register plugin
agent.registerPlugin('custom', new CustomPlugin());
```

## Task Priority Levels

- **critical** - Highest priority, executed first
- **high** - Important tasks
- **normal** - Default priority
- **low** - Background tasks

## Examples

### Example 1: Automated Daily Report

```javascript
const agent = new Agent({ name: 'ReportBot' });

// Schedule daily report generation
await agent.addTask({
  description: 'Generate and email daily report',
  priority: 'high',
  data: {
    recipients: ['manager@company.com'],
    reportType: 'daily'
  }
});
```

### Example 2: Research Assistant

```javascript
await agent.addTask({
  description: 'Research latest developments in quantum computing and create a summary',
  priority: 'normal',
  data: {
    topic: 'quantum computing',
    depth: 'comprehensive'
  }
});
```

### Example 3: File Processing

```javascript
await agent.addTask({
  description: 'Read sales data from file and generate analysis',
  priority: 'high',
  data: {
    inputFile: './data/sales.csv',
    outputFile: './data/analysis.txt'
  }
});
```

## Mock Mode

If no API key is provided, the agent runs in mock mode with simulated responses. This is useful for:
- Testing the system architecture
- Development without API costs
- Demonstrations

## Memory Storage

Agent memories are stored in `./data/memory.json`. This file contains:
- Task history
- Decisions made
- Results and outcomes
- Context for future tasks

## Security Considerations

- **File Access**: File plugin is restricted to `./data` and `./output` directories
- **API Keys**: Never commit `.env` file to version control
- **Input Validation**: All user inputs are validated before processing
- **Rate Limiting**: Consider implementing rate limiting for production use

## Troubleshooting

### Agent not responding
- Check if API key is configured correctly
- Verify network connectivity
- Check console for error messages

### Tasks not executing
- Verify agent is running (`isRunning: true` in status)
- Check task queue with `GET /api/tasks`
- Review event log in web interface

### Memory not persisting
- Ensure `./data` directory exists and is writable
- Check file permissions
- Review console for persistence errors

## Performance Tips

1. Adjust `MAX_CONCURRENT_TASKS` based on your needs
2. Limit memory size for long-running agents
3. Use appropriate task priorities
4. Monitor API usage and costs

## Contributing

Feel free to:
- Create custom plugins
- Report issues
- Suggest improvements
- Submit pull requests

## License

MIT

## Support

For issues and questions:
- Check the documentation
- Review example code
- Open an issue on GitHub

---

Built with Node.js, Express, and AI. Happy automating!
