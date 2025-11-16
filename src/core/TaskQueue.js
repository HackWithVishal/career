/**
 * Task Queue Management
 * Handles task prioritization and scheduling
 */

export class TaskQueue {
  constructor() {
    this.queue = [];
    this.taskCounter = 0;
  }

  enqueue(task) {
    const taskId = `task_${++this.taskCounter}_${Date.now()}`;

    const enrichedTask = {
      id: taskId,
      description: task.description || task,
      priority: task.priority || 'normal',
      data: task.data || null,
      metadata: task.metadata || {},
      status: 'queued',
      createdAt: new Date(),
      startedAt: null,
      completedAt: null,
      result: null,
      error: null
    };

    // Insert based on priority
    const priorityOrder = { critical: 0, high: 1, normal: 2, low: 3 };
    const taskPriority = priorityOrder[enrichedTask.priority] || 2;

    let insertIndex = this.queue.length;
    for (let i = 0; i < this.queue.length; i++) {
      const queuedPriority = priorityOrder[this.queue[i].priority] || 2;
      if (taskPriority < queuedPriority) {
        insertIndex = i;
        break;
      }
    }

    this.queue.splice(insertIndex, 0, enrichedTask);
    return taskId;
  }

  dequeue() {
    return this.queue.shift();
  }

  peek() {
    return this.queue[0];
  }

  size() {
    return this.queue.length;
  }

  isEmpty() {
    return this.queue.length === 0;
  }

  getAll() {
    return [...this.queue];
  }

  getById(taskId) {
    return this.queue.find(task => task.id === taskId);
  }

  removeById(taskId) {
    const index = this.queue.findIndex(task => task.id === taskId);
    if (index !== -1) {
      return this.queue.splice(index, 1)[0];
    }
    return null;
  }

  clear() {
    this.queue = [];
  }

  getByStatus(status) {
    return this.queue.filter(task => task.status === status);
  }

  getByPriority(priority) {
    return this.queue.filter(task => task.priority === priority);
  }
}
