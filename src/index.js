/**
 * Main Entry Point for AI Work Agent
 * Can be run standalone or imported as a module
 */

import { Agent } from './core/Agent.js';
import { WebSearchPlugin } from './plugins/WebSearchPlugin.js';
import { EmailPlugin } from './plugins/EmailPlugin.js';
import { FilePlugin } from './plugins/FilePlugin.js';
import { SchedulerPlugin } from './plugins/SchedulerPlugin.js';
import dotenv from 'dotenv';

dotenv.config();

async function main() {
  console.log('🤖 Starting AI Work Agent...\n');

  // Create agent instance
  const agent = new Agent({
    name: process.env.AGENT_NAME || 'WorkBot',
    model: process.env.AGENT_MODEL || 'gpt-4-turbo-preview',
    maxConcurrentTasks: parseInt(process.env.MAX_CONCURRENT_TASKS) || 3
  });

  // Register plugins
  console.log('📦 Registering plugins...');
  agent.registerPlugin('web-search', new WebSearchPlugin());
  agent.registerPlugin('email', new EmailPlugin());
  agent.registerPlugin('file', new FilePlugin());
  agent.registerPlugin('scheduler', new SchedulerPlugin());

  // Set up event listeners
  agent.on('task_added', ({ taskId, task }) => {
    console.log(`✅ Task added: ${taskId} - ${task.description}`);
  });

  agent.on('task_started', ({ taskId }) => {
    console.log(`🏃 Task started: ${taskId}`);
  });

  agent.on('task_completed', ({ taskId, result }) => {
    console.log(`✨ Task completed: ${taskId}`);
    if (result.response) {
      console.log(`   Response: ${result.response}`);
    }
  });

  agent.on('task_error', ({ taskId, error }) => {
    console.error(`❌ Task failed: ${taskId} - ${error.message}`);
  });

  // Start the agent
  await agent.start();

  console.log('\n✨ Agent is ready!\n');
  console.log('Agent Info:');
  console.log(`  Name: ${agent.name}`);
  console.log(`  Model: ${agent.model}`);
  console.log(`  Max Concurrent Tasks: ${agent.maxConcurrentTasks}`);
  console.log(`  Plugins: ${Array.from(agent.plugins.keys()).join(', ')}`);
  console.log(`  Mock Mode: ${agent.aiProvider.mockMode}\n`);

  // Example usage
  console.log('📝 Example Usage:\n');

  // Add example tasks
  await agent.addTask({
    description: 'Analyze the latest industry trends in AI',
    priority: 'normal'
  });

  await agent.addTask({
    description: 'Create a summary report of completed tasks',
    priority: 'high'
  });

  await agent.addTask({
    description: 'Search for best practices in code documentation',
    priority: 'low',
    data: { topic: 'documentation' }
  });

  console.log('\n💡 Tips:');
  console.log('  - Run "npm run server" to start the web interface');
  console.log('  - Check the data/memory.json file for agent memory');
  console.log('  - Add your API keys to .env for full AI capabilities\n');

  // Keep the process running
  process.on('SIGINT', async () => {
    console.log('\n\n🛑 Shutting down...');
    await agent.stop();
    process.exit(0);
  });
}

// Run if this is the main module
if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch(error => {
    console.error('Fatal error:', error);
    process.exit(1);
  });
}

export { Agent };
