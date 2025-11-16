# Quick Start Guide

Get your AI Work Agent up and running in 5 minutes!

## Prerequisites

- Node.js 18+ installed
- (Optional) OpenAI API key for full AI capabilities

## Installation

```bash
# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.example .env

# 3. (Optional) Add your OpenAI API key to .env
# If not added, agent will run in mock mode
```

## Usage Options

### Option 1: Web Interface (Recommended)

Start the web server with a beautiful dashboard:

```bash
npm run server
```

Then open http://localhost:3000 in your browser.

Features:
- Real-time task monitoring
- Interactive task submission
- Live event log
- Agent status dashboard
- Query interface

### Option 2: CLI Mode

Run the agent from command line:

```bash
npm start
```

This will:
- Start the agent
- Register all plugins
- Execute example tasks
- Show real-time progress

### Option 3: Programmatic Use

Use the agent in your own code:

```javascript
import { Agent } from './src/core/Agent.js';

const agent = new Agent({ name: 'MyBot' });
await agent.start();

await agent.addTask({
  description: 'Your task here',
  priority: 'high'
});
```

## Your First Task

### Using Web Interface:

1. Start server: `npm run server`
2. Open http://localhost:3000
3. Type task in "Add Task" section: "Research AI trends and create summary"
4. Click "Add Task"
5. Watch it execute in real-time!

### Using API:

```bash
# Add a task
curl -X POST http://localhost:3000/api/tasks \
  -H "Content-Type: application/json" \
  -d '{"description": "Analyze market trends", "priority": "high"}'

# Check status
curl http://localhost:3000/api/status

# Ask a question
curl -X POST http://localhost:3000/api/query \
  -H "Content-Type: application/json" \
  -d '{"question": "What tasks have you completed?"}'
```

## Example Tasks to Try

1. **Research Assistant**
   - "Research the latest developments in quantum computing"
   - "Summarize top 3 AI trends in 2024"

2. **File Operations**
   - "Create a report file with today's summary"
   - "Read the data from sales.csv and analyze it"

3. **Scheduling**
   - "Schedule a daily status check at 9 AM"
   - "Create a weekly report every Monday"

4. **General Queries**
   - "What tasks are currently in progress?"
   - "Show me the last 5 completed tasks"
   - "What are your capabilities?"

## Understanding Mock Mode

Without an API key, the agent runs in **mock mode**:
- System architecture fully functional
- Tasks are processed and queued correctly
- Mock AI responses are generated
- Perfect for testing and development

To enable full AI capabilities:
1. Get an API key from OpenAI
2. Add to `.env`: `OPENAI_API_KEY=your_key_here`
3. Restart the agent

## Plugin System

Your agent comes with 4 built-in plugins:

1. **web-search** - Search the web
2. **email** - Send emails
3. **file** - Read/write files
4. **scheduler** - Schedule recurring tasks

### Adding Custom Plugins

See `examples/plugin-example.js` for how to create custom plugins!

```javascript
class MyPlugin {
  constructor() {
    this.name = 'my-plugin';
  }

  async execute(parameters, context) {
    // Your logic here
    return { success: true, result: 'done' };
  }

  getCapabilities() {
    return {
      name: this.name,
      description: 'What my plugin does',
      parameters: []
    };
  }
}

agent.registerPlugin('my-plugin', new MyPlugin());
```

## API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/status` | GET | Agent status |
| `/api/tasks` | GET | List tasks |
| `/api/tasks` | POST | Add task |
| `/api/query` | POST | Ask question |
| `/api/memory/recent` | GET | Recent memories |
| `/api/plugins` | GET | List plugins |

## WebSocket Connection

For real-time updates:

```javascript
const ws = new WebSocket('ws://localhost:3000');

ws.onmessage = (event) => {
  const message = JSON.parse(event.data);
  console.log('Event:', message.event, message.data);
};

// Send messages
ws.send(JSON.stringify({
  type: 'add_task',
  task: { description: 'Do something' }
}));
```

## Examples

Run the included examples:

```bash
# Basic usage
node examples/basic-usage.js

# Custom plugin demo
node examples/plugin-example.js

# Scheduler demo
node examples/scheduler-example.js
```

## Troubleshooting

### Port already in use
```bash
# Change port in .env
PORT=3001
```

### Tasks not processing
- Check agent is running: Look for "Agent is ready!" message
- Verify status: `curl http://localhost:3000/api/status`
- Check console for errors

### No API responses
- This is normal in mock mode
- Add OpenAI API key for real AI responses
- Mock responses still demonstrate full functionality

## Next Steps

1. Read the full [README.md](README.md)
2. Explore the [examples/](examples/) directory
3. Create custom plugins for your needs
4. Integrate with your existing tools
5. Deploy to production

## Need Help?

- Check the [README.md](README.md) for detailed documentation
- Review example code in `examples/`
- Open an issue on GitHub

## Tips

1. Start with mock mode to learn the system
2. Use the web interface for easier interaction
3. Monitor the event log for debugging
4. Check `data/memory.json` to see agent learning
5. Adjust `MAX_CONCURRENT_TASKS` for your workload

Happy automating!
