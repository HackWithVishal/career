/**
 * Agent Memory System
 * Stores and retrieves context from past interactions
 */

import fs from 'fs/promises';
import path from 'path';

export class Memory {
  constructor(config = {}) {
    this.memories = [];
    this.maxMemories = config.maxMemories || 1000;
    this.persistPath = config.persistPath || './data/memory.json';
    this.loaded = false;
  }

  async initialize() {
    if (this.loaded) return;

    try {
      const data = await fs.readFile(this.persistPath, 'utf-8');
      this.memories = JSON.parse(data);
      console.log(`[Memory] Loaded ${this.memories.length} memories`);
    } catch (error) {
      if (error.code !== 'ENOENT') {
        console.error('[Memory] Error loading memories:', error);
      }
      this.memories = [];
    }

    this.loaded = true;
  }

  async store(memory) {
    await this.initialize();

    const enrichedMemory = {
      id: `mem_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date().toISOString(),
      summary: this.generateSummary(memory),
      ...memory
    };

    this.memories.unshift(enrichedMemory);

    // Keep only recent memories
    if (this.memories.length > this.maxMemories) {
      this.memories = this.memories.slice(0, this.maxMemories);
    }

    // Persist to disk (async, don't wait)
    this.persist().catch(err =>
      console.error('[Memory] Error persisting:', err)
    );

    return enrichedMemory.id;
  }

  generateSummary(memory) {
    if (memory.task) {
      const status = memory.result?.success ? 'completed' : 'failed';
      return `Task "${memory.task}" ${status}`;
    }
    return JSON.stringify(memory).substring(0, 100);
  }

  async getRelevantContext(query, limit = 5) {
    await this.initialize();

    // Simple keyword-based relevance (can be enhanced with embeddings)
    const keywords = query.toLowerCase().split(/\s+/);

    const scored = this.memories.map(memory => {
      const text = JSON.stringify(memory).toLowerCase();
      const score = keywords.reduce((acc, keyword) => {
        return acc + (text.includes(keyword) ? 1 : 0);
      }, 0);

      return { memory, score };
    });

    return scored
      .filter(item => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)
      .map(item => item.memory);
  }

  async getRecent(limit = 10) {
    await this.initialize();
    return this.memories.slice(0, limit);
  }

  async search(query) {
    await this.initialize();
    const lowerQuery = query.toLowerCase();

    return this.memories.filter(memory => {
      const text = JSON.stringify(memory).toLowerCase();
      return text.includes(lowerQuery);
    });
  }

  async clear() {
    this.memories = [];
    await this.persist();
  }

  getTotalTasks() {
    return this.memories.length;
  }

  async persist() {
    try {
      // Ensure directory exists
      const dir = path.dirname(this.persistPath);
      await fs.mkdir(dir, { recursive: true });

      // Write to file
      await fs.writeFile(
        this.persistPath,
        JSON.stringify(this.memories, null, 2),
        'utf-8'
      );
    } catch (error) {
      console.error('[Memory] Error persisting to disk:', error);
    }
  }

  getStats() {
    return {
      totalMemories: this.memories.length,
      oldestMemory: this.memories[this.memories.length - 1]?.timestamp,
      newestMemory: this.memories[0]?.timestamp
    };
  }
}
