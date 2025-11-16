# AI Work Agent - Architecture

## System Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────────┐
│                              USER INTERFACES                             │
├─────────────────────┬─────────────────────┬─────────────────────────────┤
│   Web Dashboard     │      REST API       │      CLI / Code             │
│   (Browser)         │   (HTTP/JSON)       │   (Node.js)                 │
│                     │                     │                             │
│  - Task Submission  │  POST /api/tasks    │  agent.addTask()            │
│  - Status Monitor   │  GET  /api/status   │  agent.query()              │
│  - Event Log        │  POST /api/query    │  agent.getStatus()          │
│  - Query Interface  │  GET  /api/memory   │                             │
└──────────┬──────────┴──────────┬──────────┴──────────┬──────────────────┘
           │                     │                     │
           │ WebSocket           │ HTTP                │ Direct
           │ (Real-time)         │ (Request/Response)  │ (In-process)
           │                     │                     │
           └─────────────────────┴─────────────────────┘
                                 │
┌────────────────────────────────▼─────────────────────────────────────────┐
│                          WEB SERVER (server.js)                           │
│                                                                            │
│  ┌──────────────────┐        ┌──────────────────┐                       │
│  │  Express Server  │        │  WebSocket Server│                       │
│  │  - API Endpoints │◄──────►│  - Live Updates  │                       │
│  │  - Static Files  │        │  - Bidirectional │                       │
│  └────────┬─────────┘        └────────┬─────────┘                       │
└───────────┼──────────────────────────┼─────────────────────────────────┘
            │                           │
            │ Calls                     │ Events
            │                           │
┌───────────▼───────────────────────────▼─────────────────────────────────┐
│                          AGENT CORE (Agent.js)                            │
│                                                                            │
│  ┌──────────────────────────────────────────────────────────────────┐   │
│  │                    Event-Driven Controller                        │   │
│  │  - Task Lifecycle Management                                      │   │
│  │  - Plugin Coordination                                            │   │
│  │  - Event Broadcasting                                             │   │
│  │  - Concurrent Execution                                           │   │
│  └──────────────────────────────────────────────────────────────────┘   │
│                                                                            │
│  ┌─────────────┐    ┌─────────────┐    ┌─────────────┐                 │
│  │ Task Queue  │    │   Memory    │    │ AI Provider │                 │
│  │             │    │             │    │             │                 │
│  │ - Priority  │    │ - Context   │    │ - OpenAI    │                 │
│  │ - Status    │    │ - History   │    │ - Anthropic │                 │
│  │ - Metadata  │    │ - Search    │    │ - Mock      │                 │
│  └─────────────┘    └─────────────┘    └─────────────┘                 │
│         │                   │                   │                         │
└─────────┼───────────────────┼───────────────────┼─────────────────────────┘
          │                   │                   │
          │                   │                   │
          ▼                   ▼                   ▼
    ┌─────────┐         ┌─────────┐        ┌──────────┐
    │  Queue  │         │  Disk   │        │   API    │
    │ Storage │         │ (JSON)  │        │ Calls    │
    └─────────┘         └─────────┘        └──────────┘
          │
          │
          ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                           PLUGIN SYSTEM                                   │
│                                                                            │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐│
│  │  Web Search  │  │    Email     │  │     File     │  │  Scheduler   ││
│  │              │  │              │  │              │  │              ││
│  │ - Search web │  │ - Send email │  │ - Read files │  │ - Cron jobs  ││
│  │ - Get info   │  │ - Templates  │  │ - Write data │  │ - Recurring  ││
│  └──────────────┘  └──────────────┘  └──────────────┘  └──────────────┘│
│                                                                            │
│  ┌──────────────────────────────────────────────────────────────────┐   │
│  │                     Custom Plugins (Your Code)                    │   │
│  │  - Data Analyzer                                                  │   │
│  │  - API Integrations                                               │   │
│  │  - Business Logic                                                 │   │
│  │  - External Services                                              │   │
│  └──────────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────────┘
```

## Data Flow

### 1. Task Submission Flow

```
User Input
    │
    ├─► Web UI: Types task description
    ├─► API: POST /api/tasks {description, priority}
    └─► Code: agent.addTask({description, priority})
    │
    ▼
Task Creation
    │
    ├─► Generate unique task ID
    ├─► Enrich with metadata (timestamp, status)
    └─► Apply priority
    │
    ▼
Task Queue
    │
    ├─► Insert by priority (critical > high > normal > low)
    └─► Emit 'task_added' event ──► WebSocket ──► UI Update
    │
    ▼
Agent.processQueue()
    │
    ├─► Check concurrent task limit
    ├─► Dequeue next task
    └─► Call executeTask()
    │
    ▼
Task Execution
    │
    ├─► Mark as 'in_progress'
    ├─► Emit 'task_started' event ──► WebSocket ──► UI Update
    │
    ▼
Get Context from Memory
    │
    ├─► Search relevant past tasks
    └─► Retrieve similar experiences
    │
    ▼
AI Decision Making
    │
    ├─► Build prompt with context
    ├─► Call AI Provider (OpenAI/Mock)
    └─► Parse response (JSON format)
    │
    ▼
Execute Action
    │
    ├─► If plugin needed: Call plugin.execute()
    └─► If direct response: Return result
    │
    ▼
Store in Memory
    │
    ├─► Save task details
    ├─► Save decision made
    ├─► Save result
    └─► Persist to disk (data/memory.json)
    │
    ▼
Complete Task
    │
    ├─► Mark as 'completed' or 'failed'
    ├─► Emit 'task_completed' event ──► WebSocket ──► UI Update
    └─► Remove from active tasks
    │
    ▼
Continue Processing
    │
    └─► Call processQueue() again
```

### 2. Query Flow

```
User Question
    │
    ▼
Agent.query(question)
    │
    ├─► Get relevant context from memory
    │
    ▼
AI Provider
    │
    ├─► System prompt + question + context
    └─► Generate response
    │
    ▼
Return to User
    │
    ├─► Web UI: Display in response box
    ├─► API: JSON response
    └─► Code: Return value
```

### 3. Plugin Execution Flow

```
Task Requires Plugin
    │
    ▼
AI Decision: {tool: 'plugin-name', parameters: {...}}
    │
    ▼
Agent.executeAction()
    │
    ├─► Lookup plugin by name
    ├─► Validate parameters
    │
    ▼
Plugin.execute(parameters, context)
    │
    ├─► Perform plugin-specific logic
    ├─► Emit custom events via context
    └─► Return result {success, data}
    │
    ▼
Return to Agent
    │
    ├─► Wrap result
    └─► Continue task execution
```

## Component Interactions

### Agent ↔ TaskQueue

```javascript
// Agent adds task
taskId = taskQueue.enqueue(task)

// Agent processes task
task = taskQueue.dequeue()

// Agent checks queue
size = taskQueue.size()
isEmpty = taskQueue.isEmpty()
```

### Agent ↔ Memory

```javascript
// Store experience
memoryId = await memory.store({
  task: description,
  decision: aiDecision,
  result: taskResult
})

// Get context
context = await memory.getRelevantContext(query)

// Search history
results = await memory.search('keyword')
```

### Agent ↔ AI Provider

```javascript
// Chat completion
response = await aiProvider.chat([
  {role: 'system', content: systemPrompt},
  {role: 'user', content: userPrompt}
])

// Get provider info
info = aiProvider.getInfo()
// {provider: 'openai', model: 'gpt-4', mockMode: false}
```

### Agent ↔ Plugins

```javascript
// Register plugin
agent.registerPlugin('name', pluginInstance)

// Plugin executes with context
result = await plugin.execute(parameters, {
  agent: agent,           // Access to agent
  task: currentTask,      // Current task info
  emit: (event, data) => {} // Event emitter
})
```

## Event System

```
┌──────────────────────────────────────────────────────┐
│                    Event Emitter                      │
│                    (Agent extends EventEmitter)       │
└───────────────────┬──────────────────────────────────┘
                    │
        ┌───────────┼───────────┐
        │           │           │
        ▼           ▼           ▼
┌─────────────┐  ┌─────────────┐  ┌─────────────┐
│ Web Server  │  │  WebSocket  │  │ Custom Code │
│             │  │             │  │             │
│ Broadcast   │  │ Send to all │  │ event.on()  │
│ to clients  │  │ clients     │  │ handlers    │
└─────────────┘  └─────────────┘  └─────────────┘
```

### Events Emitted

- `started` - Agent started
- `stopped` - Agent stopped
- `task_added` - New task added
- `task_started` - Task execution began
- `task_completed` - Task finished successfully
- `task_error` - Task failed
- Custom plugin events (via context.emit)

## Concurrency Model

```
┌─────────────────────────────────────────────────────────┐
│                    Task Queue                            │
│  [Task1-Critical] [Task2-High] [Task3-Normal] [Task4]   │
└────────────────────┬────────────────────────────────────┘
                     │
         ┌───────────┴───────────┬─────────────┐
         │                       │             │
         ▼                       ▼             ▼
    ┌─────────┐            ┌─────────┐   ┌─────────┐
    │ Worker  │            │ Worker  │   │ Worker  │
    │ Slot 1  │            │ Slot 2  │   │ Slot 3  │
    │         │            │         │   │         │
    │ Task A  │            │ Task B  │   │ Task C  │
    │executing│            │executing│   │executing│
    └─────────┘            └─────────┘   └─────────┘
         │                       │             │
         └───────────┬───────────┘             │
                     ▼                         ▼
              Task Completes            Task Completes
                     │                         │
                     └────────┬────────────────┘
                              │
                              ▼
                    Process Queue Again
                              │
                              ▼
                      Dequeue Next Task
```

Max concurrent tasks = 3 (default, configurable)

## Memory Architecture

```
┌─────────────────────────────────────────────────────────┐
│                     Memory System                        │
│                                                           │
│  ┌──────────────────────────────────────────────────┐   │
│  │          In-Memory Array                          │   │
│  │  [Memory1, Memory2, Memory3, ..., MemoryN]       │   │
│  │                                                   │   │
│  │  Each memory: {                                  │   │
│  │    id, timestamp, summary,                       │   │
│  │    task, decision, result                        │   │
│  │  }                                               │   │
│  └──────────────────────────────────────────────────┘   │
│                          │                               │
│                          │ Persist on change             │
│                          ▼                               │
│  ┌──────────────────────────────────────────────────┐   │
│  │          Disk Storage (JSON)                      │   │
│  │          data/memory.json                         │   │
│  │                                                   │   │
│  │  - Automatic persistence                         │   │
│  │  - Loaded on initialization                      │   │
│  │  - Max limit: 1000 memories                      │   │
│  └──────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────┘

Search/Retrieval:
1. Keyword-based matching
2. Relevance scoring
3. Most recent first
4. Configurable limits
```

## Plugin Architecture

```
┌─────────────────────────────────────────────────────────┐
│                   Plugin Interface                       │
│                                                           │
│  class Plugin {                                          │
│    constructor(config)                                   │
│    async execute(parameters, context)                    │
│    getCapabilities()                                     │
│  }                                                       │
└─────────────────────────────────────────────────────────┘
                          │
                          │ Implements
                          │
        ┌─────────────────┼─────────────────┐
        │                 │                 │
        ▼                 ▼                 ▼
┌──────────────┐  ┌──────────────┐  ┌──────────────┐
│ Web Search   │  │    Email     │  │  Scheduler   │
│  Plugin      │  │   Plugin     │  │   Plugin     │
└──────────────┘  └──────────────┘  └──────────────┘

Context Object:
{
  agent: Agent instance,
  task: Current task,
  emit: Function to emit events
}

Plugin Registration:
agent.plugins = Map {
  'web-search' => WebSearchPlugin instance,
  'email' => EmailPlugin instance,
  'file' => FilePlugin instance,
  'scheduler' => SchedulerPlugin instance
}
```

## Security Layers

```
┌─────────────────────────────────────────────────────────┐
│                   Input Layer                            │
│  - Request validation                                    │
│  - Parameter checking                                    │
│  - Type validation                                       │
└─────────────────────┬───────────────────────────────────┘
                      │
┌─────────────────────▼───────────────────────────────────┐
│                   Agent Layer                            │
│  - Task sanitization                                     │
│  - Plugin permissions                                    │
└─────────────────────┬───────────────────────────────────┘
                      │
┌─────────────────────▼───────────────────────────────────┐
│                  Plugin Layer                            │
│  - File access restrictions (data/, output/ only)        │
│  - Path validation                                       │
│  - Resource limits                                       │
└─────────────────────┬───────────────────────────────────┘
                      │
┌─────────────────────▼───────────────────────────────────┐
│                External Layer                            │
│  - API key protection (.env, not committed)              │
│  - Rate limiting (ready to add)                          │
│  - Authentication (ready to add)                         │
└─────────────────────────────────────────────────────────┘
```

## Scalability Considerations

### Horizontal Scaling
```
Load Balancer
      │
      ├─► Agent Instance 1 (with shared Redis for queue)
      ├─► Agent Instance 2 (with shared Redis for queue)
      └─► Agent Instance 3 (with shared Redis for queue)
                │
                └─► Shared Database (for memory)
```

### Vertical Scaling
- Increase MAX_CONCURRENT_TASKS
- Upgrade to more powerful AI models
- Add more plugins
- Optimize memory storage

## Monitoring Points

```
Agent Status
├── isRunning
├── activeTasks.length
├── queuedTasks
└── totalTasksProcessed

Task Metrics
├── Task completion time
├── Success/failure rate
├── Queue wait time
└── Plugin usage stats

System Metrics
├── Memory usage
├── CPU usage
├── API call count
└── WebSocket connections
```

## Technology Stack

```
┌─────────────────────────────────────────────────────────┐
│                    Application Layer                     │
│  Language: JavaScript (ES Modules)                       │
│  Runtime: Node.js 18+                                    │
└─────────────────────┬───────────────────────────────────┘
                      │
┌─────────────────────▼───────────────────────────────────┐
│                    Framework Layer                       │
│  Web: Express.js 4.x                                     │
│  WebSocket: ws 8.x                                       │
│  Scheduling: node-cron 3.x                               │
└─────────────────────┬───────────────────────────────────┘
                      │
┌─────────────────────▼───────────────────────────────────┐
│                    Integration Layer                     │
│  AI: OpenAI SDK 4.x                                      │
│  Config: dotenv 16.x                                     │
└─────────────────────┬───────────────────────────────────┘
                      │
┌─────────────────────▼───────────────────────────────────┐
│                    Storage Layer                         │
│  Memory: JSON file-based                                 │
│  Queue: In-memory with priority                          │
└─────────────────────┬───────────────────────────────────┘
                      │
┌─────────────────────▼───────────────────────────────────┐
│                    Frontend Layer                        │
│  HTML5 + Tailwind CSS                                    │
│  Vanilla JavaScript (no framework)                       │
│  WebSocket for real-time updates                         │
└─────────────────────────────────────────────────────────┘
```

---

This architecture provides a solid foundation for an AI work agent that is:
- Modular and maintainable
- Extensible through plugins
- Scalable for production use
- Well-documented and testable
- Production-ready with proper error handling
