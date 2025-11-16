# Project Structure

```
ai-work-agent/
├── src/                          # Source code
│   ├── core/                     # Core agent components
│   │   ├── Agent.js              # Main agent controller
│   │   ├── TaskQueue.js          # Priority-based task queue
│   │   ├── Memory.js             # Persistent memory system
│   │   └── AIProvider.js         # AI provider abstraction (OpenAI/Anthropic)
│   │
│   ├── plugins/                  # Built-in plugins
│   │   ├── WebSearchPlugin.js    # Web search capability
│   │   ├── EmailPlugin.js        # Email sending
│   │   ├── FilePlugin.js         # File read/write operations
│   │   └── SchedulerPlugin.js    # Task scheduling with cron
│   │
│   ├── index.js                  # CLI entry point
│   └── server.js                 # Web server + WebSocket
│
├── public/                       # Web interface
│   └── index.html                # Agent dashboard
│
├── examples/                     # Example scripts
│   ├── basic-usage.js            # Getting started example
│   ├── plugin-example.js         # Custom plugin demo
│   └── scheduler-example.js      # Scheduling demo
│
├── data/                         # Runtime data
│   └── memory.json               # Agent memory storage
│
├── output/                       # Plugin output directory
│
├── .env                          # Environment configuration
├── .env.example                  # Example configuration
├── .gitignore                    # Git ignore rules
├── package.json                  # Node.js dependencies
├── README.md                     # Full documentation
├── QUICKSTART.md                 # Quick start guide
└── PROJECT_STRUCTURE.md          # This file
```

## Core Components

### Agent (`src/core/Agent.js`)
**Purpose**: Central controller for the AI agent system

**Key Features**:
- Task execution and lifecycle management
- Plugin registration and coordination
- Event emission for real-time monitoring
- AI-powered decision making
- Concurrent task processing

**Usage**:
```javascript
const agent = new Agent({
  name: 'WorkBot',
  model: 'gpt-4-turbo-preview',
  maxConcurrentTasks: 3
});
```

### TaskQueue (`src/core/TaskQueue.js`)
**Purpose**: Priority-based task scheduling

**Key Features**:
- Priority levels: critical, high, normal, low
- FIFO within same priority
- Task metadata tracking
- Status management

### Memory (`src/core/Memory.js`)
**Purpose**: Context storage and retrieval

**Key Features**:
- Persistent storage to disk
- Context-aware retrieval
- Search capabilities
- Automatic summarization
- Memory limits for long-running agents

### AIProvider (`src/core/AIProvider.js`)
**Purpose**: Abstract AI provider interface

**Key Features**:
- Multi-provider support (OpenAI, Anthropic)
- Automatic fallback to mock mode
- Configurable models
- Error handling and retries

## Plugin System

### Architecture
Plugins extend agent capabilities through a standardized interface:

```javascript
class MyPlugin {
  constructor(config) {
    this.name = 'my-plugin';
  }

  async execute(parameters, context) {
    // Plugin logic
    return { success: true, result: data };
  }

  getCapabilities() {
    return {
      name: this.name,
      description: 'What it does',
      parameters: [/* param definitions */]
    };
  }
}
```

### Built-in Plugins

1. **WebSearchPlugin** - Search capability
2. **EmailPlugin** - Email integration
3. **FilePlugin** - File system operations
4. **SchedulerPlugin** - Cron-based scheduling

## Web Interface

### Dashboard (`public/index.html`)
**Features**:
- Real-time status monitoring
- Task submission interface
- Event log viewer
- Plugin information
- WebSocket-powered updates

**Technologies**:
- Tailwind CSS for styling
- Native JavaScript (no framework)
- WebSocket for real-time communication

## Server (`src/server.js`)

### REST API
- Express.js server
- JSON API endpoints
- CORS enabled
- Error handling

### WebSocket
- Real-time event streaming
- Bi-directional communication
- Automatic reconnection support

## Data Flow

```
User Input
    ↓
Web Interface / API / CLI
    ↓
Agent.addTask()
    ↓
TaskQueue.enqueue()
    ↓
Agent.executeTask()
    ↓
AIProvider.chat() → AI Decision
    ↓
Plugin.execute() (if needed)
    ↓
Memory.store()
    ↓
Events Emitted → WebSocket → UI Update
```

## Configuration

### Environment Variables (.env)
```
AI_PROVIDER=openai
OPENAI_API_KEY=sk-...
AGENT_NAME=WorkBot
AGENT_MODEL=gpt-4-turbo-preview
MAX_CONCURRENT_TASKS=3
PORT=3000
```

### Runtime Configuration
- Agent config passed to constructor
- Plugin config passed during registration
- Memory config for storage behavior

## Extending the System

### Add a New Plugin
1. Create plugin class in `src/plugins/`
2. Implement `execute()` and `getCapabilities()`
3. Register in `src/server.js` or your script
4. Agent automatically exposes to AI

### Add New Core Feature
1. Add to `src/core/`
2. Import in `Agent.js`
3. Integrate into agent lifecycle
4. Add tests and documentation

### Customize Web Interface
1. Edit `public/index.html`
2. Add new API endpoints in `src/server.js`
3. Update WebSocket message handling
4. Maintain responsive design

## File Permissions

- **data/** - Writable by agent (memory storage)
- **output/** - Writable by plugins (file operations)
- **src/** - Read-only at runtime
- **public/** - Served statically

## Error Handling

### Task Failures
- Caught and logged
- Stored in memory with error details
- Event emitted: `task_error`
- Task marked as failed

### Plugin Errors
- Wrapped in try-catch
- Returned as `{ success: false, error }`
- Agent continues processing

### AI Provider Errors
- Automatic fallback to mock mode
- Retry logic (can be configured)
- Clear error messages

## Performance Considerations

1. **Concurrent Tasks**: Adjust `MAX_CONCURRENT_TASKS` based on:
   - System resources
   - API rate limits
   - Task complexity

2. **Memory Management**: Configure `maxMemories` to:
   - Limit disk usage
   - Control memory file size
   - Balance context vs performance

3. **Plugin Performance**: Plugins should:
   - Be async when possible
   - Handle timeouts
   - Clean up resources

## Security

1. **File Access**: Restricted to `data/` and `output/`
2. **API Keys**: Stored in `.env` (gitignored)
3. **Input Validation**: All endpoints validate input
4. **CORS**: Configure for production use

## Deployment

### Development
```bash
npm run dev     # Auto-restart on changes
npm run server  # Web interface
```

### Production
- Use process manager (PM2, systemd)
- Set NODE_ENV=production
- Configure reverse proxy (nginx)
- Enable HTTPS
- Set up monitoring
- Configure rate limiting

## Testing

Create tests for:
- Core components
- Plugin functionality
- API endpoints
- WebSocket communication

## Monitoring

Check these for health:
- Agent status endpoint
- Event log in dashboard
- Memory file growth
- Task completion rate
- Error frequency

---

This structure provides:
- Clear separation of concerns
- Easy extensibility
- Maintainable codebase
- Production-ready foundation
