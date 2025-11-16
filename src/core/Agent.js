/**
 * Core AI Agent Class
 * Handles task execution, decision making, and workflow management
 */

import { EventEmitter } from 'events';
import { TaskQueue } from './TaskQueue.js';
import { Memory } from './Memory.js';
import { AIProvider } from './AIProvider.js';

export class Agent extends EventEmitter {
  constructor(config = {}) {
    super();

    this.name = config.name || 'WorkAgent';
    this.model = config.model || 'gpt-4-turbo-preview';
    this.maxConcurrentTasks = config.maxConcurrentTasks || 3;

    this.taskQueue = new TaskQueue();
    this.memory = new Memory();
    this.aiProvider = new AIProvider(config);
    this.plugins = new Map();
    this.isRunning = false;
    this.activeTasks = new Set();

    this.systemPrompt = this.buildSystemPrompt();
  }

  buildSystemPrompt() {
    return `You are ${this.name}, an intelligent AI agent designed to handle work tasks autonomously.

Your capabilities:
- Analyze and prioritize tasks
- Break down complex tasks into subtasks
- Execute tasks using available tools and plugins
- Learn from past experiences
- Provide status updates and reports
- Handle multiple tasks concurrently

Guidelines:
1. Always confirm understanding before executing critical tasks
2. Provide clear status updates
3. Ask for clarification when requirements are unclear
4. Learn from feedback and adjust approach
5. Prioritize tasks based on urgency and importance
6. Handle errors gracefully and suggest alternatives

Current plugins available: ${Array.from(this.plugins.keys()).join(', ') || 'none'}

Respond in JSON format when executing tasks:
{
  "thought": "your reasoning process",
  "action": "action to take",
  "tool": "tool/plugin to use",
  "parameters": {},
  "response": "user-friendly response"
}`;
  }

  registerPlugin(name, plugin) {
    this.plugins.set(name, plugin);
    console.log(`[Agent] Plugin registered: ${name}`);
    this.systemPrompt = this.buildSystemPrompt();
  }

  async start() {
    if (this.isRunning) {
      console.log('[Agent] Already running');
      return;
    }

    this.isRunning = true;
    console.log(`[Agent] ${this.name} started`);
    this.emit('started');

    // Start processing task queue
    this.processQueue();
  }

  async stop() {
    this.isRunning = false;
    console.log(`[Agent] ${this.name} stopped`);
    this.emit('stopped');
  }

  async addTask(task) {
    const taskId = this.taskQueue.enqueue(task);
    console.log(`[Agent] Task added: ${taskId}`);
    this.emit('task_added', { taskId, task });

    // Process queue if not at capacity
    if (this.activeTasks.size < this.maxConcurrentTasks) {
      this.processQueue();
    }

    return taskId;
  }

  async processQueue() {
    while (this.isRunning && this.activeTasks.size < this.maxConcurrentTasks) {
      const task = this.taskQueue.dequeue();
      if (!task) break;

      this.executeTask(task).catch(error => {
        console.error(`[Agent] Task ${task.id} failed:`, error);
        this.emit('task_error', { taskId: task.id, error });
      });
    }
  }

  async executeTask(task) {
    this.activeTasks.add(task.id);
    task.status = 'in_progress';
    task.startedAt = new Date();

    this.emit('task_started', { taskId: task.id, task });
    console.log(`[Agent] Executing task: ${task.id} - ${task.description}`);

    try {
      // Get relevant context from memory
      const context = await this.memory.getRelevantContext(task.description);

      // Build prompt for AI
      const prompt = this.buildTaskPrompt(task, context);

      // Get AI decision/response
      const response = await this.aiProvider.chat([
        { role: 'system', content: this.systemPrompt },
        { role: 'user', content: prompt }
      ]);

      // Parse and execute action
      const decision = this.parseAIResponse(response);
      const result = await this.executeAction(decision, task);

      // Store in memory
      await this.memory.store({
        task: task.description,
        decision,
        result,
        timestamp: new Date()
      });

      task.status = 'completed';
      task.result = result;
      task.completedAt = new Date();

      this.emit('task_completed', { taskId: task.id, result });
      console.log(`[Agent] Task completed: ${task.id}`);

    } catch (error) {
      task.status = 'failed';
      task.error = error.message;
      task.completedAt = new Date();

      console.error(`[Agent] Task failed: ${task.id}`, error);
      throw error;

    } finally {
      this.activeTasks.delete(task.id);

      // Continue processing queue
      if (this.isRunning) {
        setTimeout(() => this.processQueue(), 100);
      }
    }
  }

  buildTaskPrompt(task, context) {
    return `Task: ${task.description}

${task.data ? `Additional Data: ${JSON.stringify(task.data, null, 2)}` : ''}

${context.length > 0 ? `Relevant Past Experience:\n${context.map(c => `- ${c.summary}`).join('\n')}` : ''}

Please analyze this task and provide:
1. Your understanding of the task
2. The best approach to complete it
3. Which tool/plugin to use (if any)
4. Any clarifications needed

Respond in JSON format.`;
  }

  parseAIResponse(response) {
    try {
      // Try to extract JSON from response
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }

      // Fallback to structured response
      return {
        thought: response,
        action: 'respond',
        tool: null,
        parameters: {},
        response: response
      };
    } catch (error) {
      return {
        thought: 'Failed to parse structured response',
        action: 'respond',
        tool: null,
        parameters: {},
        response: response
      };
    }
  }

  async executeAction(decision, task) {
    const { action, tool, parameters, response } = decision;

    // If a tool/plugin is specified, use it
    if (tool && this.plugins.has(tool)) {
      const plugin = this.plugins.get(tool);
      console.log(`[Agent] Using plugin: ${tool}`);

      const result = await plugin.execute(parameters, {
        task,
        agent: this,
        emit: (event, data) => this.emit(event, data)
      });

      return {
        success: true,
        tool,
        result,
        response: response || 'Task completed using ' + tool
      };
    }

    // Default: return the AI response
    return {
      success: true,
      tool: null,
      result: decision,
      response
    };
  }

  async query(question) {
    const context = await this.memory.getRelevantContext(question);

    const response = await this.aiProvider.chat([
      { role: 'system', content: this.systemPrompt },
      { role: 'user', content: `Question: ${question}\n\nContext: ${JSON.stringify(context)}` }
    ]);

    return response;
  }

  getStatus() {
    return {
      name: this.name,
      isRunning: this.isRunning,
      activeTasks: Array.from(this.activeTasks),
      queuedTasks: this.taskQueue.size(),
      totalTasksProcessed: this.memory.getTotalTasks(),
      plugins: Array.from(this.plugins.keys())
    };
  }

  getTasks() {
    return this.taskQueue.getAll();
  }
}
