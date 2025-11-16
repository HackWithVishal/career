/**
 * Custom Plugin Example
 * Shows how to create and use custom plugins
 */

import { Agent } from '../src/core/Agent.js';

// Custom Plugin: Data Analyzer
class DataAnalyzerPlugin {
  constructor() {
    this.name = 'data-analyzer';
    this.description = 'Analyzes data and provides insights';
  }

  async execute(parameters, context) {
    const { data, type } = parameters;

    console.log(`[DataAnalyzer] Analyzing ${type} data...`);

    // Simulate analysis
    await new Promise(resolve => setTimeout(resolve, 1000));

    let result;
    switch (type) {
      case 'sales':
        result = {
          trend: 'increasing',
          growth: '15%',
          insights: [
            'Q4 shows strongest performance',
            'Online sales up 25%',
            'New customer acquisition doubled'
          ]
        };
        break;

      case 'performance':
        result = {
          status: 'optimal',
          uptime: '99.9%',
          insights: [
            'Response times within target',
            'No critical errors detected',
            'Resource usage stable'
          ]
        };
        break;

      default:
        result = {
          status: 'analyzed',
          insights: ['Data processed successfully']
        };
    }

    // Emit custom event
    context.emit('analysis_complete', {
      type,
      timestamp: new Date()
    });

    return {
      success: true,
      analysis: result,
      message: `${type} data analyzed successfully`
    };
  }

  getCapabilities() {
    return {
      name: this.name,
      description: this.description,
      parameters: [
        {
          name: 'data',
          type: 'object',
          required: true,
          description: 'Data to analyze'
        },
        {
          name: 'type',
          type: 'string',
          required: true,
          description: 'Type of analysis (sales, performance, etc.)'
        }
      ]
    };
  }
}

// Main Example
async function pluginExample() {
  console.log('🔌 Custom Plugin Example\n');

  const agent = new Agent({
    name: 'AnalystBot',
    maxConcurrentTasks: 1
  });

  // Register custom plugin
  agent.registerPlugin('data-analyzer', new DataAnalyzerPlugin());

  // Listen for custom events
  agent.on('analysis_complete', (data) => {
    console.log(`\n📊 Analysis completed at ${data.timestamp}`);
  });

  await agent.start();

  // Add tasks that will use the plugin
  console.log('Adding analysis tasks...\n');

  await agent.addTask({
    description: 'Analyze sales data using data-analyzer plugin',
    priority: 'high',
    data: {
      type: 'sales',
      values: [1000, 1200, 1500, 1800]
    }
  });

  await agent.addTask({
    description: 'Analyze system performance using data-analyzer plugin',
    priority: 'normal',
    data: {
      type: 'performance',
      metrics: { cpu: 45, memory: 60, disk: 30 }
    }
  });

  // Stop after tasks complete
  setTimeout(() => {
    console.log('\n✅ All tasks processed');
    agent.stop();
    process.exit(0);
  }, 8000);
}

pluginExample().catch(error => {
  console.error('Error:', error);
  process.exit(1);
});
