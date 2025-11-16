/**
 * Scheduler Example
 * Demonstrates automated task scheduling
 */

import { Agent } from '../src/core/Agent.js';
import { SchedulerPlugin } from '../src/plugins/SchedulerPlugin.js';
import { FilePlugin } from '../src/plugins/FilePlugin.js';

async function schedulerExample() {
  console.log('⏰ Scheduler Example\n');

  const agent = new Agent({
    name: 'SchedulerBot',
    maxConcurrentTasks: 2
  });

  // Register plugins
  const schedulerPlugin = new SchedulerPlugin();
  agent.registerPlugin('scheduler', schedulerPlugin);
  agent.registerPlugin('file', new FilePlugin());

  // Event listeners
  agent.on('task_completed', ({ taskId, result }) => {
    console.log(`✅ ${taskId}: ${result.response}`);
  });

  await agent.start();

  console.log('Setting up scheduled tasks...\n');

  // Schedule a task every minute
  await agent.addTask({
    description: 'Schedule a status check every minute using scheduler plugin',
    data: {
      plugin: 'scheduler',
      operation: 'create',
      name: 'status-check',
      schedule: '* * * * *', // Every minute
      taskDescription: 'Check system status and log to file'
    }
  });

  // Schedule a task every 5 minutes
  await agent.addTask({
    description: 'Schedule a report generation every 5 minutes',
    data: {
      plugin: 'scheduler',
      operation: 'create',
      name: 'report-gen',
      schedule: '*/5 * * * *', // Every 5 minutes
      taskDescription: 'Generate performance report'
    }
  });

  console.log('\n📅 Scheduled Tasks:');
  console.log('  - Status check: Every minute');
  console.log('  - Report generation: Every 5 minutes');
  console.log('\n⏳ Running for 3 minutes...\n');

  // Run for 3 minutes then stop
  setTimeout(() => {
    console.log('\n🛑 Stopping scheduler...');

    // Stop specific jobs
    schedulerPlugin.stopJob('status-check');
    schedulerPlugin.stopJob('report-gen');

    agent.stop();
    process.exit(0);
  }, 180000); // 3 minutes

  // Show status every 30 seconds
  setInterval(() => {
    const status = agent.getStatus();
    console.log(`\n📊 Status: ${status.activeTasks.length} active, ${status.queuedTasks} queued, ${status.totalTasksProcessed} processed`);
  }, 30000);
}

schedulerExample().catch(error => {
  console.error('Error:', error);
  process.exit(1);
});
