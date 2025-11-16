/**
 * Scheduler Plugin
 * Enables the agent to schedule tasks using cron
 */

import cron from 'node-cron';

export class SchedulerPlugin {
  constructor(config = {}) {
    this.name = 'scheduler';
    this.description = 'Schedule recurring tasks';
    this.jobs = new Map();
  }

  async execute(parameters, context) {
    const { operation, name, schedule, taskDescription } = parameters;

    switch (operation) {
      case 'create':
        return this.createJob(name, schedule, taskDescription, context);

      case 'stop':
        return this.stopJob(name);

      case 'list':
        return this.listJobs();

      default:
        throw new Error(`Unknown operation: ${operation}`);
    }
  }

  createJob(name, schedule, taskDescription, context) {
    if (!name || !schedule || !taskDescription) {
      throw new Error('name, schedule, and taskDescription are required');
    }

    // Validate cron schedule
    if (!cron.validate(schedule)) {
      throw new Error(`Invalid cron schedule: ${schedule}`);
    }

    // Stop existing job if any
    if (this.jobs.has(name)) {
      this.jobs.get(name).stop();
    }

    console.log(`[SchedulerPlugin] Creating job: ${name} (${schedule})`);

    const job = cron.schedule(schedule, () => {
      console.log(`[SchedulerPlugin] Executing scheduled job: ${name}`);

      // Add task to agent queue
      context.agent.addTask({
        description: taskDescription,
        metadata: {
          scheduledJob: name,
          scheduledAt: new Date()
        }
      });
    });

    this.jobs.set(name, job);

    context.emit('job_created', { name, schedule, taskDescription });

    return {
      success: true,
      message: `Job "${name}" scheduled successfully`,
      name,
      schedule
    };
  }

  stopJob(name) {
    if (!this.jobs.has(name)) {
      return {
        success: false,
        error: `Job "${name}" not found`
      };
    }

    this.jobs.get(name).stop();
    this.jobs.delete(name);

    console.log(`[SchedulerPlugin] Stopped job: ${name}`);

    return {
      success: true,
      message: `Job "${name}" stopped`
    };
  }

  listJobs() {
    const jobs = Array.from(this.jobs.keys());

    return {
      success: true,
      jobs,
      count: jobs.length
    };
  }

  getCapabilities() {
    return {
      name: this.name,
      description: this.description,
      parameters: [
        { name: 'operation', type: 'string', required: true, description: 'create, stop, or list' },
        { name: 'name', type: 'string', required: false, description: 'Job name' },
        { name: 'schedule', type: 'string', required: false, description: 'Cron schedule' },
        { name: 'taskDescription', type: 'string', required: false, description: 'Task to execute' }
      ]
    };
  }

  destroy() {
    // Stop all jobs on plugin destruction
    for (const [name, job] of this.jobs) {
      job.stop();
    }
    this.jobs.clear();
  }
}
