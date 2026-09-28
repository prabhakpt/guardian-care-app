/**
 * Email Helper Functions
 * Convenience functions for sending common emails
 */

import { emailService } from './email-service';
import { generateUserRegistrationEmail } from './templates/user-registration';
import {
  generateAdminRegistrationEmail,
  generateProviderRegistrationEmail,
  generateServiceRequestConfirmationEmail,
  generateServiceRequestAdminNotification,
} from './templates/all-templates';
import {
  generateUserApprovalEmail,
  generateUserRejectionEmail,
  generatePasswordResetEmail,
} from './templates/approval-rejection';

/**
 * Send user registration confirmation email
 */
export async function sendUserRegistrationEmail(userData: {
  name: string;
  email: string;
  createdAt: Date;
}): Promise<void> {
  const template = generateUserRegistrationEmail({
    name: userData.name,
    email: userData.email,
    registrationDate: userData.createdAt.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }),
  });

  await emailService.sendEmail({
    to: userData.email,
    subject: template.subject,
    html: template.html,
    text: template.text,
  });
}

/**
 * Send admin registration confirmation email
 */
export async function sendAdminRegistrationEmail(adminData: {
  name: string;
  email: string;
  createdAt: Date;
}): Promise<void> {
  const template = generateAdminRegistrationEmail({
    name: adminData.name,
    email: adminData.email,
    registrationDate: adminData.createdAt.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }),
  });

  await emailService.sendEmail({
    to: adminData.email,
    subject: template.subject,
    html: template.html,
    text: template.text,
  });
}

/**
 * Send provider registration confirmation email
 */
export async function sendProviderRegistrationEmail(providerData: {
  companyName: string;
  email: string;
  contactNumbers: string[];
  address: string;
  createdAt: Date;
}): Promise<void> {
  const template = generateProviderRegistrationEmail({
    companyName: providerData.companyName,
    email: providerData.email,
    contactNumbers: providerData.contactNumbers,
    address: providerData.address,
    registrationDate: providerData.createdAt.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }),
  });

  await emailService.sendEmail({
    to: providerData.email,
    subject: template.subject,
    html: template.html,
    text: template.text,
  });
}

/**
 * Send service request confirmation to user
 */
export async function sendServiceRequestConfirmation(requestData: {
  userName: string;
  userEmail: string;
  serviceName: string;
  requestId: string;
  startDate: Date;
  endDate: Date;
  notes?: string;
  createdAt: Date;
}): Promise<void> {
  const template = generateServiceRequestConfirmationEmail({
    userName: requestData.userName,
    userEmail: requestData.userEmail,
    serviceName: requestData.serviceName,
    requestId: requestData.requestId,
    startDate: requestData.startDate.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }),
    endDate: requestData.endDate.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }),
    requestDate: requestData.createdAt.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }),
    notes: requestData.notes,
  });

  await emailService.sendEmail({
    to: requestData.userEmail,
    subject: template.subject,
    html: template.html,
    text: template.text,
  });
}

/**
 * Send service request notification to admin
 */
export async function sendServiceRequestAdminNotification(
  requestData: {
    userName: string;
    userEmail: string;
    serviceName: string;
    requestId: string;
    startDate: Date;
    endDate: Date;
    notes?: string;
    createdAt: Date;
  },
  adminEmail: string
): Promise<void> {
  const template = generateServiceRequestAdminNotification({
    userName: requestData.userName,
    userEmail: requestData.userEmail,
    serviceName: requestData.serviceName,
    requestId: requestData.requestId,
    startDate: requestData.startDate.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }),
    endDate: requestData.endDate.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }),
    requestDate: requestData.createdAt.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }),
    notes: requestData.notes,
  });

  await emailService.sendEmail({
    to: adminEmail,
    subject: template.subject,
    html: template.html,
    text: template.text,
  });
}

/**
 * Send user approval email
 */
export async function sendUserApprovalEmail(userData: {
  name: string;
  email: string;
  approvalDate: Date;
  subscriptionEndDate?: Date;
}): Promise<void> {
  const template = generateUserApprovalEmail({
    name: userData.name,
    email: userData.email,
    approvalDate: userData.approvalDate.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }),
    subscriptionEndDate: userData.subscriptionEndDate?.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }),
  });

  await emailService.sendEmail({
    to: userData.email,
    subject: template.subject,
    html: template.html,
    text: template.text,
  });
}

/**
 * Send user rejection email
 */
export async function sendUserRejectionEmail(userData: {
  name: string;
  email: string;
  rejectionDate: Date;
  reason: string;
}): Promise<void> {
  const template = generateUserRejectionEmail({
    name: userData.name,
    email: userData.email,
    rejectionDate: userData.rejectionDate.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }),
    reason: userData.reason,
  });

  await emailService.sendEmail({
    to: userData.email,
    subject: template.subject,
    html: template.html,
    text: template.text,
  });
}

/**
 * Send password reset email
 */
export async function sendPasswordResetEmail(userData: {
  name: string;
  email: string;
  resetToken: string;
  expiryMinutes?: number;
}): Promise<void> {
  const resetLink = `${process.env.NEXT_PUBLIC_APP_URL}/reset-password?token=${userData.resetToken}`;
  const expiryTime = `${userData.expiryMinutes || 60} minutes`;

  const template = generatePasswordResetEmail({
    name: userData.name,
    resetLink,
    expiryTime,
  });

  await emailService.sendEmail({
    to: userData.email,
    subject: template.subject,
    html: template.html,
    text: template.text,
  });
}

/**
 * Send provider approval email
 */
export async function sendProviderApprovalEmail(providerData: {
  companyName: string;
  email: string;
  approvalDate: Date;
}): Promise<void> {
  // Using user approval template adapted for providers
  const template = generateUserApprovalEmail({
    name: providerData.companyName,
    email: providerData.email,
    approvalDate: providerData.approvalDate.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }),
  });

  // Customize subject for provider
  const providerSubject = template.subject.replace('Account', 'Provider Application');

  await emailService.sendEmail({
    to: providerData.email,
    subject: providerSubject,
    html: template.html.replace(/account/g, 'provider application'),
    text: template.text.replace(/account/g, 'provider application'),
  });
}

/**
 * Send provider rejection email
 */
export async function sendProviderRejectionEmail(providerData: {
  companyName: string;
  email: string;
  rejectionDate: Date;
  reason: string;
}): Promise<void> {
  const template = generateUserRejectionEmail({
    name: providerData.companyName,
    email: providerData.email,
    rejectionDate: providerData.rejectionDate.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }),
    reason: providerData.reason,
  });

  // Customize for provider
  const providerSubject = 'Update on Your Golden Ages Provider Application';

  await emailService.sendEmail({
    to: providerData.email,
    subject: providerSubject,
    html: template.html.replace(/account/g, 'provider application'),
    text: template.text.replace(/account/g, 'provider application'),
  });
}

/**
 * Get admin emails for notifications
 * In production, this should query the database for active admins
 */
export async function getAdminEmails(): Promise<string[]> {
  // For now, return configured admin email
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@goldenages.com';
  return [adminEmail];
}
