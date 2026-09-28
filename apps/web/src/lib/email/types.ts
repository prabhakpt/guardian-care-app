/**
 * Email Service Type Definitions
 */

export interface EmailOptions {
  to: string | string[];
  subject: string;
  html: string;
  text?: string;
  replyTo?: string;
  attachments?: EmailAttachment[];
}

export interface EmailAttachment {
  filename: string;
  content: string | Buffer;
  contentType?: string;
}

export interface EmailResult {
  success: boolean;
  messageId?: string;
  error?: string;
  provider?: 'sendgrid' | 'nodemailer' | 'aws-ses';
  previewUrl?: string; // For development testing
}

export interface EmailTemplate {
  subject: string;
  html: string;
  text: string;
}

export interface UserRegistrationEmailData {
  name: string;
  email: string;
  registrationDate: string;
}

export interface AdminRegistrationEmailData {
  name: string;
  email: string;
  registrationDate: string;
}

export interface ProviderRegistrationEmailData {
  companyName: string;
  email: string;
  contactNumbers: string[];
  address: string;
  registrationDate: string;
}

export interface ServiceRequestEmailData {
  userName: string;
  userEmail: string;
  serviceName: string;
  requestDate: string;
  startDate: string;
  endDate: string;
  notes?: string;
  requestId: string;
}

export interface ApprovalEmailData {
  name: string;
  email: string;
  approvalDate: string;
  subscriptionEndDate?: string;
}

export interface RejectionEmailData {
  name: string;
  email: string;
  rejectionDate: string;
  reason: string;
}

export interface PasswordResetEmailData {
  name: string;
  resetLink: string;
  expiryTime: string;
}

export interface ServiceAssignmentEmailData {
  userName: string;
  serviceName: string;
  providerName: string;
  helperName?: string;
  helperPhone?: string;
  scheduledDate: string;
}
