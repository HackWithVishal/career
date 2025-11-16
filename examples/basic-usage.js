/**
 * Basic Usage Example
 * Demonstrates how to use the AI Work Agent
 */

import { Agent } from '../src/core/Agent.js';
import { WebSearchPlugin } from '../src/plugins/WebSearchPlugin.js';
import { FilePlugin } from '../src/plugins/FilePlugin.js';

async function basicExample() {
  console.log('🚀 Basic AI Agent Example\n');

  // 1. Create an agent
  const agent = new Agent({
    name: 'MyAssistant',
    model: 'gpt-4-turbo-preview',
    maxConcurrentTasks: 2
  });

  // 2. Register plugins
  agent.registerPlugin('web-search', new WebSearchPlugin());
  agent.registerPlugin('file', new FilePlugin());

  // 3. Set up event listeners
  agent.on('task_completed', ({ taskId, result }) => {
    console.log(`\n✅ Task ${taskId} completed!`);
    console.log(`Response: ${result.response}\n`);
  });

  // 4. Start the agent
  await agent.start();

  // 5. Add tasks
  console.log('Adding tasks...\n');

  await agent.addTask({
    description: 'Research the benefits of AI automation in business',
    priority: 'high'
  });

  await agent.addTask({
    description: 'Create a list of top 5 productivity tips',
    priority: 'normal'
  });

  await agent.addTask({
    description: 'Analyze the pros and cons of remote work',
    priority: 'low'
  });

  // 6. Query the agent
  setTimeout(async () => {
    console.log('\n💬 Asking the agent a question...\n');

    const response = await agent.query(
      'What tasks have you completed so far?'
    );

    console.log(`Agent: ${response}\n`);

    // 7. Check status
    const status = agent.getStatus();
    console.log('📊 Agent Status:');
    console.log(JSON.stringify(status, null, 2));

    // 8. Stop agent after 10 seconds
    setTimeout(() => {
      console.log('\n🛑 Stopping agent...');
      agent.stop();
      process.exit(0);
    }, 10000);
  }, 5000);
}

basicExample().catch(error => {
  console.error('Error:', error);
  process.exit(1);
});
