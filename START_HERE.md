# START HERE

Welcome to your AI Work Agent! Here's everything you need to get started.

## 🚀 Quick Start (30 seconds)

```bash
# 1. Install
npm install

# 2. Start the web interface
npm run server

# 3. Open your browser
# Go to: http://localhost:3000
```

That's it! The agent is now running with mock AI (no API key needed for testing).

## 🎯 What Can Your Agent Do?

Your AI agent can:

✅ **Execute Tasks Autonomously** - Add tasks and watch them get completed
✅ **Prioritize Work** - Handles critical, high, normal, and low priority tasks
✅ **Learn & Remember** - Stores context from past interactions
✅ **Search the Web** - Find information online
✅ **Manage Files** - Read and write files
✅ **Send Emails** - Automated email notifications
✅ **Schedule Tasks** - Run tasks on a schedule with cron
✅ **Answer Questions** - Ask it anything about completed tasks
✅ **Run Concurrently** - Processes multiple tasks at once
✅ **Extend Easily** - Add custom plugins for your needs

## 📋 Try These Commands

### Via Web Interface (Easiest)

1. Open http://localhost:3000
2. Type in the "Add Task" box:
   ```
   Research the latest AI trends and create a summary
   ```
3. Click "Add Task"
4. Watch it execute in real-time!

### Via API (For Developers)

```bash
# Add a task
curl -X POST http://localhost:3000/api/tasks \
  -H "Content-Type: application/json" \
  -d '{
    "description": "Analyze market trends in AI",
    "priority": "high"
  }'

# Check status
curl http://localhost:3000/api/status

# Ask a question
curl -X POST http://localhost:3000/api/query \
  -H "Content-Type: application/json" \
  -d '{"question": "What tasks are currently running?"}'
```

### Via Code (For Integration)

```javascript
import { Agent } from './src/core/Agent.js';

const agent = new Agent({ name: 'MyBot' });
await agent.start();

await agent.addTask({
  description: 'Your task here',
  priority: 'high'
});
```

## 🎨 Web Dashboard Features

Once you open http://localhost:3000, you'll see:

- **Status Panel** - Real-time agent status
- **Plugins Panel** - Available capabilities
- **Add Task** - Submit new work
- **Ask Agent** - Query interface
- **Tasks List** - All tasks with status
- **Event Log** - Live activity feed

## 🔑 Enable Full AI (Optional)

The agent works in mock mode by default. To enable real AI:

1. Get an API key from [OpenAI](https://platform.openai.com/api-keys)

2. Add to `.env`:
   ```bash
   OPENAI_API_KEY=sk-your-key-here
   ```

3. Restart: `npm run server`

Now your agent uses real AI to make decisions!

## 📚 Examples to Run

```bash
# Basic usage demo
node examples/basic-usage.js

# Custom plugin demo
node examples/plugin-example.js

# Scheduler demo
node examples/scheduler-example.js
```

## 🛠️ Project Structure

```
.
├── src/
│   ├── core/          # Agent brain
│   ├── plugins/       # Capabilities
│   ├── index.js       # CLI mode
│   └── server.js      # Web server
├── public/
│   └── index.html     # Web dashboard
├── examples/          # Example scripts
├── data/              # Agent memory
└── README.md          # Full docs
```

## 🎓 Learn More

- **README.md** - Complete documentation
- **QUICKSTART.md** - Detailed setup guide
- **PROJECT_STRUCTURE.md** - Architecture details
- **examples/** - Working code examples

## 💡 Common Use Cases

### 1. Personal Assistant
```
"Schedule a reminder to check emails every morning at 9am"
"Research the best productivity apps and create a comparison"
```

### 2. Development Helper
```
"Search for best practices in Node.js error handling"
"Create a summary of recent commits in this project"
```

### 3. Data Analysis
```
"Read sales data from file and identify trends"
"Generate a weekly performance report"
```

### 4. Content Creation
```
"Research AI trends and draft a blog post outline"
"Create a list of social media post ideas"
```

### 5. Automation
```
"Monitor system health and alert if CPU exceeds 80%"
"Generate daily standup report from completed tasks"
```

## ⚙️ Configuration

Edit `.env` to customize:

```bash
# Agent settings
AGENT_NAME=WorkBot           # Your agent's name
MAX_CONCURRENT_TASKS=3       # How many tasks at once

# Server settings
PORT=3000                    # Web server port

# AI settings
AI_PROVIDER=openai           # openai or anthropic
OPENAI_API_KEY=              # Your API key
```

## 🐛 Troubleshooting

### Port already in use?
```bash
# Change port in .env
PORT=3001
```

### Tasks not executing?
- Check console for errors
- Verify agent is running: `curl http://localhost:3000/api/status`
- Check event log in web interface

### WebSocket not connecting?
- Refresh the browser page
- Check firewall settings
- Ensure server is running

## 🚢 Next Steps

1. ✅ Run the web interface (`npm run server`)
2. ✅ Try adding a few tasks
3. ✅ Explore the examples
4. ✅ Create a custom plugin
5. ✅ Add your OpenAI API key
6. ✅ Deploy to production

## 🎉 You're Ready!

Your AI work agent is set up and ready to handle tasks. Start with the web interface, try some examples, and customize it for your needs.

**Need help?** Check README.md or open an issue.

**Have fun automating!** 🤖
