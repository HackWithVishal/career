/**
 * Email Plugin
 * Enables the agent to send emails
 */

export class EmailPlugin {
  constructor(config = {}) {
    this.name = 'email';
    this.description = 'Send emails';
    this.from = config.from || 'agent@example.com';
  }

  async execute(parameters, context) {
    const { to, subject, body } = parameters;

    if (!to || !subject || !body) {
      throw new Error('to, subject, and body are required');
    }

    console.log(`[EmailPlugin] Sending email to: ${to}`);
    console.log(`[EmailPlugin] Subject: ${subject}`);

    // Mock email sending (in production, integrate with actual email service)
    const emailData = {
      from: this.from,
      to,
      subject,
      body,
      sentAt: new Date().toISOString()
    };

    context.emit('email_sent', emailData);

    return {
      success: true,
      message: 'Email sent successfully (mock)',
      emailData
    };
  }

  getCapabilities() {
    return {
      name: this.name,
      description: this.description,
      parameters: [
        { name: 'to', type: 'string', required: true, description: 'Recipient email' },
        { name: 'subject', type: 'string', required: true, description: 'Email subject' },
        { name: 'body', type: 'string', required: true, description: 'Email body' }
      ]
    };
  }
}
