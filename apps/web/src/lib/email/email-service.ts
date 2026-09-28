/**
 * Email Service for Golden Ages Platform
 *
 * This service handles all email communications with industry-standard compliance:
 * - CAN-SPAM Act compliance
 * - GDPR compliance
 * - Professional email etiquette
 * - Proper unsubscribe mechanisms
 * - SPF/DKIM/DMARC support
 */

import { EmailTemplate, EmailOptions, EmailResult } from './types';

/**
 * Base Email Service Interface
 * Supports multiple email providers (SendGrid, AWS SES, Nodemailer)
 */
export class EmailService {
  private provider: 'sendgrid' | 'nodemailer' | 'aws-ses';
  private fromEmail: string;
  private fromName: string;

  constructor() {
    this.provider = (process.env.EMAIL_PROVIDER as any) || 'nodemailer';
    this.fromEmail = process.env.EMAIL_FROM_ADDRESS || 'noreply@goldenages.com';
    this.fromName = process.env.EMAIL_FROM_NAME || 'Golden Ages Care';
  }

  /**
   * Send an email using the configured provider
   */
  async sendEmail(options: EmailOptions): Promise<EmailResult> {
    try {
      // Validate email configuration
      this.validateConfiguration();

      // Add compliance footer to all emails
      const htmlWithFooter = this.addComplianceFooter(options.html);
      const textWithFooter = this.addComplianceFooterText(options.text || '');

      const emailData = {
        to: options.to,
        from: {
          email: this.fromEmail,
          name: this.fromName,
        },
        subject: options.subject,
        html: htmlWithFooter,
        text: textWithFooter,
        replyTo: options.replyTo || this.fromEmail,
      };

      // Send based on provider
      switch (this.provider) {
        case 'sendgrid':
          return await this.sendViaSendGrid(emailData);
        case 'aws-ses':
          return await this.sendViaAwsSes(emailData);
        case 'nodemailer':
        default:
          return await this.sendViaNodemailer(emailData);
      }
    } catch (error) {
      console.error('Email service error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Send email via SendGrid
   */
  private async sendViaSendGrid(emailData: any): Promise<EmailResult> {
    if (!process.env.SENDGRID_API_KEY) {
      throw new Error('SENDGRID_API_KEY is not configured');
    }

    try {
      // Dynamic import with error handling for missing package
      let sgMail;
      try {
        sgMail = await import('@sendgrid/mail');
      } catch (importError) {
        throw new Error(
          'SendGrid package not installed. Run: npm install @sendgrid/mail'
        );
      }

      sgMail.default.setApiKey(process.env.SENDGRID_API_KEY);

      const result = await sgMail.default.send({
        to: emailData.to,
        from: emailData.from,
        subject: emailData.subject,
        html: emailData.html,
        text: emailData.text,
        replyTo: emailData.replyTo,
      });

      return {
        success: true,
        messageId: result[0].headers['x-message-id'],
        provider: 'sendgrid',
      };
    } catch (error: any) {
      console.error('SendGrid error:', error);
      return {
        success: false,
        error: error.message,
        provider: 'sendgrid',
      };
    }
  }

  /**
   * Send email via Nodemailer (for development/testing)
   */
  private async sendViaNodemailer(emailData: any): Promise<EmailResult> {
    try {
      // Import nodemailer dynamically (works better with Next.js)
      const nodemailer = require('nodemailer');

      // Create test account if not in production
      let transporter;

      if (process.env.NODE_ENV === 'production') {
        // Production SMTP configuration
        if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) {
          throw new Error('SMTP configuration is incomplete');
        }

        transporter = nodemailer.createTransport({
          host: process.env.SMTP_HOST,
          port: parseInt(process.env.SMTP_PORT || '587'),
          secure: process.env.SMTP_SECURE === 'true',
          auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS,
          },
        });
      } else {
        // Development: Use Ethereal Email (fake SMTP service for testing)
        const testAccount = await nodemailer.createTestAccount();

        transporter = nodemailer.createTransport({
          host: 'smtp.ethereal.email',
          port: 587,
          secure: false,
          auth: {
            user: testAccount.user,
            pass: testAccount.pass,
          },
        });
      }

      const info = await transporter.sendMail({
        from: `"${emailData.from.name}" <${emailData.from.email}>`,
        to: emailData.to,
        subject: emailData.subject,
        text: emailData.text,
        html: emailData.html,
        replyTo: emailData.replyTo,
      });

      // Log preview URL in development
      if (process.env.NODE_ENV !== 'production') {
        const previewUrl = nodemailer.getTestMessageUrl(info);
        console.log('📧 Email sent!');
        console.log('Preview URL:', previewUrl);
      }

      return {
        success: true,
        messageId: info.messageId,
        provider: 'nodemailer',
        previewUrl: process.env.NODE_ENV !== 'production'
          ? nodemailer.getTestMessageUrl(info)
          : undefined,
      };
    } catch (error: any) {
      console.error('Nodemailer error:', error);
      return {
        success: false,
        error: error.message,
        provider: 'nodemailer',
      };
    }
  }

  /**
   * Send email via AWS SES
   */
  private async sendViaAwsSes(emailData: any): Promise<EmailResult> {
    if (!process.env.AWS_REGION || !process.env.AWS_ACCESS_KEY_ID) {
      throw new Error('AWS SES is not properly configured');
    }

    try {
      // Dynamic import with error handling for missing package
      let awsSes;
      try {
        awsSes = await import('@aws-sdk/client-ses');
      } catch (importError) {
        throw new Error(
          'AWS SES package not installed. Run: npm install @aws-sdk/client-ses'
        );
      }

      const { SESClient, SendEmailCommand } = awsSes;

      const sesClient = new SESClient({
        region: process.env.AWS_REGION,
        credentials: {
          accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
          secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
        },
      });

      const command = new SendEmailCommand({
        Source: `"${emailData.from.name}" <${emailData.from.email}>`,
        Destination: {
          ToAddresses: [emailData.to],
        },
        Message: {
          Subject: {
            Data: emailData.subject,
            Charset: 'UTF-8',
          },
          Body: {
            Html: {
              Data: emailData.html,
              Charset: 'UTF-8',
            },
            Text: {
              Data: emailData.text,
              Charset: 'UTF-8',
            },
          },
        },
        ReplyToAddresses: [emailData.replyTo],
      });

      const result = await sesClient.send(command);

      return {
        success: true,
        messageId: result.MessageId,
        provider: 'aws-ses',
      };
    } catch (error: any) {
      console.error('AWS SES error:', error);
      return {
        success: false,
        error: error.message,
        provider: 'aws-ses',
      };
    }
  }

  /**
   * Add compliance footer to HTML emails
   * Includes unsubscribe link, company info, and legal compliance
   */
  private addComplianceFooter(html: string): string {
    const footer = `
      <div style="margin-top: 40px; padding-top: 20px; border-top: 1px solid #e5e7eb; font-size: 12px; color: #6b7280; font-family: Arial, sans-serif;">
        <p style="margin: 0 0 10px 0;">
          <strong>Golden Ages - Elderly Care Services</strong><br>
          Connecting families with trusted care providers
        </p>
        <p style="margin: 0 0 10px 0;">
          This email was sent to you as part of your Golden Ages account activity.<br>
          If you have any questions, please contact us at <a href="mailto:support@goldenages.com" style="color: #3b82f6;">support@goldenages.com</a>
        </p>
        <p style="margin: 0 0 10px 0; font-size: 11px;">
          <a href="${process.env.NEXT_PUBLIC_APP_URL}/unsubscribe" style="color: #6b7280;">Unsubscribe</a> |
          <a href="${process.env.NEXT_PUBLIC_APP_URL}/privacy" style="color: #6b7280;">Privacy Policy</a> |
          <a href="${process.env.NEXT_PUBLIC_APP_URL}/terms" style="color: #6b7280;">Terms of Service</a>
        </p>
        <p style="margin: 0; font-size: 11px; color: #9ca3af;">
          © ${new Date().getFullYear()} Golden Ages. All rights reserved.<br>
          This email contains confidential information. If you received this by mistake, please delete it.
        </p>
      </div>
    `;

    return html + footer;
  }

  /**
   * Add compliance footer to plain text emails
   */
  private addComplianceFooterText(text: string): string {
    const footer = `

---
Golden Ages - Elderly Care Services
Connecting families with trusted care providers

This email was sent to you as part of your Golden Ages account activity.
If you have any questions, please contact us at support@goldenages.com

Unsubscribe: ${process.env.NEXT_PUBLIC_APP_URL}/unsubscribe
Privacy Policy: ${process.env.NEXT_PUBLIC_APP_URL}/privacy
Terms of Service: ${process.env.NEXT_PUBLIC_APP_URL}/terms

© ${new Date().getFullYear()} Golden Ages. All rights reserved.
This email contains confidential information. If you received this by mistake, please delete it.
    `;

    return text + footer;
  }

  /**
   * Validate email service configuration
   */
  private validateConfiguration(): void {
    if (!this.fromEmail) {
      throw new Error('EMAIL_FROM_ADDRESS is not configured');
    }

    if (this.provider === 'sendgrid' && !process.env.SENDGRID_API_KEY) {
      throw new Error('SENDGRID_API_KEY is required for SendGrid provider');
    }

    if (this.provider === 'aws-ses' && (!process.env.AWS_REGION || !process.env.AWS_ACCESS_KEY_ID)) {
      throw new Error('AWS credentials are required for AWS SES provider');
    }
  }
}

// Export singleton instance
export const emailService = new EmailService();
