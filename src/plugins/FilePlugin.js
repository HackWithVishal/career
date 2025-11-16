/**
 * File Operations Plugin
 * Enables the agent to read/write files
 */

import fs from 'fs/promises';
import path from 'path';

export class FilePlugin {
  constructor(config = {}) {
    this.name = 'file';
    this.description = 'Read and write files';
    this.allowedPaths = config.allowedPaths || ['./data', './output'];
  }

  async execute(parameters, context) {
    const { operation, filePath, content } = parameters;

    if (!operation || !filePath) {
      throw new Error('operation and filePath are required');
    }

    // Security check
    const isAllowed = this.allowedPaths.some(allowed =>
      path.resolve(filePath).startsWith(path.resolve(allowed))
    );

    if (!isAllowed) {
      throw new Error(`Access denied: ${filePath} is outside allowed paths`);
    }

    switch (operation) {
      case 'read':
        return await this.readFile(filePath, context);

      case 'write':
        if (!content) {
          throw new Error('content is required for write operation');
        }
        return await this.writeFile(filePath, content, context);

      case 'list':
        return await this.listDirectory(filePath, context);

      default:
        throw new Error(`Unknown operation: ${operation}`);
    }
  }

  async readFile(filePath, context) {
    console.log(`[FilePlugin] Reading file: ${filePath}`);

    try {
      const content = await fs.readFile(filePath, 'utf-8');

      context.emit('file_read', { filePath, size: content.length });

      return {
        success: true,
        filePath,
        content,
        size: content.length
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  async writeFile(filePath, content, context) {
    console.log(`[FilePlugin] Writing file: ${filePath}`);

    try {
      // Ensure directory exists
      await fs.mkdir(path.dirname(filePath), { recursive: true });

      await fs.writeFile(filePath, content, 'utf-8');

      context.emit('file_written', { filePath, size: content.length });

      return {
        success: true,
        filePath,
        size: content.length
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  async listDirectory(dirPath, context) {
    console.log(`[FilePlugin] Listing directory: ${dirPath}`);

    try {
      const files = await fs.readdir(dirPath);

      context.emit('directory_listed', { dirPath, count: files.length });

      return {
        success: true,
        dirPath,
        files
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  getCapabilities() {
    return {
      name: this.name,
      description: this.description,
      parameters: [
        { name: 'operation', type: 'string', required: true, description: 'read, write, or list' },
        { name: 'filePath', type: 'string', required: true, description: 'File or directory path' },
        { name: 'content', type: 'string', required: false, description: 'Content for write operation' }
      ]
    };
  }
}
