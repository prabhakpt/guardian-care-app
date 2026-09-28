/**
 * All Email Templates for Golden Ages Platform
 * Professional, compliant, and user-friendly email templates
 */

import {
  EmailTemplate,
  AdminRegistrationEmailData,
  ProviderRegistrationEmailData,
  ServiceRequestEmailData,
  ApprovalEmailData,
  RejectionEmailData,
  PasswordResetEmailData,
  ServiceAssignmentEmailData,
} from '../types';

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

/**
 * Common email styles for consistency
 */
const emailStyles = {
  container: 'margin: 0; padding: 0; font-family: Arial, sans-serif; background-color: #f3f4f6;',
  header: 'background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 40px 20px; text-align: center;',
  content: 'padding: 40px 30px;',
  button: 'display: inline-block; padding: 14px 32px; background-color: #7c3aed; color: #ffffff; text-decoration: none; border-radius: 6px; font-size: 16px; font-weight: 600;',
};

// ============================================================================
// ADMIN REGISTRATION EMAIL
// ============================================================================

export function generateAdminRegistrationEmail(data: AdminRegistrationEmailData): EmailTemplate {
  const subject = 'Welcome to Golden Ages Admin Team';

  const html = `
<!DOCTYPE html>
<html lang="en">
<body style="${emailStyles.container}">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f3f4f6; padding: 20px 0;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">

        <tr><td style="${emailStyles.header}">
          <h1 style="margin: 0; color: #ffffff; font-size: 28px;">Welcome to the Team!</h1>
          <p style="margin: 10px 0 0 0; color: #f3f4f6; font-size: 16px;">Admin Access Granted</p>
        </td></tr>

        <tr><td style="${emailStyles.content}">
          <h2 style="margin: 0 0 20px 0; color: #1f2937; font-size: 24px;">Admin Registration Successful</h2>

          <p style="color: #4b5563; font-size: 16px; line-height: 1.6;">Dear ${data.name},</p>

          <p style="color: #4b5563; font-size: 16px; line-height: 1.6;">
            Congratulations! Your administrator account has been successfully created. You now have access to the Golden Ages admin dashboard where you can manage users, providers, and service requests.
          </p>

          <table width="100%" style="margin: 25px 0; background-color: #f9fafb; border-radius: 8px; padding: 20px;">
            <tr><td>
              <h3 style="margin: 0 0 15px 0; color: #374151; font-size: 18px;">Your Admin Details</h3>
              <table width="100%" cellpadding="8">
                <tr>
                  <td style="color: #6b7280; font-size: 14px;">Name:</td>
                  <td style="color: #1f2937; font-size: 14px; font-weight: 500;">${data.name}</td>
                </tr>
                <tr>
                  <td style="color: #6b7280; font-size: 14px;">Email:</td>
                  <td style="color: #1f2937; font-size: 14px; font-weight: 500;">${data.email}</td>
                </tr>
                <tr>
                  <td style="color: #6b7280; font-size: 14px;">Access Level:</td>
                  <td style="color: #1f2937; font-size: 14px; font-weight: 500;">Administrator</td>
                </tr>
                <tr>
                  <td style="color: #6b7280; font-size: 14px;">Registration Date:</td>
                  <td style="color: #1f2937; font-size: 14px; font-weight: 500;">${data.registrationDate}</td>
                </tr>
              </table>
            </td></tr>
          </table>

          <div style="margin: 25px 0; padding: 20px; background-color: #fef3c7; border-left: 4px solid #f59e0b; border-radius: 4px;">
            <h3 style="margin: 0 0 10px 0; color: #92400e; font-size: 16px;">⚠️ Important Security Information</h3>
            <ul style="margin: 0; padding-left: 20px; color: #92400e; font-size: 14px; line-height: 1.8;">
              <li>Never share your admin credentials with anyone</li>
              <li>Use a strong, unique password</li>
              <li>Enable two-factor authentication when available</li>
              <li>Log out when using shared computers</li>
            </ul>
          </div>

          <table width="100%" cellpadding="0" cellspacing="0" style="margin: 30px 0;">
            <tr><td align="center">
              <a href="${APP_URL}/admin/dashboard" style="${emailStyles.button}">Access Admin Dashboard</a>
            </td></tr>
          </table>

          <p style="color: #4b5563; font-size: 16px;">
            Best regards,<br>
            <strong>The Golden Ages Team</strong>
          </p>
        </td></tr>

      </table>
    </td></tr>
  </table>
</body>
</html>
  `;

  const text = `
Welcome to the Golden Ages Admin Team!

Dear ${data.name},

Congratulations! Your administrator account has been successfully created. You now have access to the Golden Ages admin dashboard.

YOUR ADMIN DETAILS:
- Name: ${data.name}
- Email: ${data.email}
- Access Level: Administrator
- Registration Date: ${data.registrationDate}

IMPORTANT SECURITY INFORMATION:
- Never share your admin credentials
- Use a strong, unique password
- Enable two-factor authentication
- Log out when using shared computers

Access Admin Dashboard: ${APP_URL}/admin/dashboard

Best regards,
The Golden Ages Team
  `;

  return { subject, html, text };
}

// ============================================================================
// PROVIDER REGISTRATION EMAIL
// ============================================================================

export function generateProviderRegistrationEmail(data: ProviderRegistrationEmailData): EmailTemplate {
  const subject = 'Welcome to Golden Ages - Provider Application Received';

  const html = `
<!DOCTYPE html>
<html lang="en">
<body style="${emailStyles.container}">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f3f4f6; padding: 20px 0;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">

        <tr><td style="${emailStyles.header}">
          <h1 style="margin: 0; color: #ffffff; font-size: 28px;">Welcome Partner!</h1>
          <p style="margin: 10px 0 0 0; color: #f3f4f6; font-size: 16px;">Provider Application Received</p>
        </td></tr>

        <tr><td style="${emailStyles.content}">
          <h2 style="margin: 0 0 20px 0; color: #1f2937; font-size: 24px;">Thank You for Your Interest</h2>

          <p style="color: #4b5563; font-size: 16px; line-height: 1.6;">Dear ${data.companyName} Team,</p>

          <p style="color: #4b5563; font-size: 16px; line-height: 1.6;">
            Thank you for registering as a service provider with Golden Ages! We're excited about the possibility of partnering with you to deliver exceptional care services to our community.
          </p>

          <p style="color: #4b5563; font-size: 16px; line-height: 1.6;">
            Your application has been received and is currently under review by our compliance team. We carefully vet all providers to ensure the highest standards of care, safety, and professionalism.
          </p>

          <table width="100%" style="margin: 25px 0; background-color: #f9fafb; border-radius: 8px; padding: 20px;">
            <tr><td>
              <h3 style="margin: 0 0 15px 0; color: #374151; font-size: 18px;">Registration Details</h3>
              <table width="100%" cellpadding="8">
                <tr>
                  <td style="color: #6b7280; font-size: 14px;">Company Name:</td>
                  <td style="color: #1f2937; font-size: 14px; font-weight: 500;">${data.companyName}</td>
                </tr>
                <tr>
                  <td style="color: #6b7280; font-size: 14px;">Email:</td>
                  <td style="color: #1f2937; font-size: 14px; font-weight: 500;">${data.email}</td>
                </tr>
                <tr>
                  <td style="color: #6b7280; font-size: 14px;">Contact:</td>
                  <td style="color: #1f2937; font-size: 14px; font-weight: 500;">${data.contactNumbers.join(', ')}</td>
                </tr>
                <tr>
                  <td style="color: #6b7280; font-size: 14px;">Address:</td>
                  <td style="color: #1f2937; font-size: 14px; font-weight: 500;">${data.address}</td>
                </tr>
                <tr>
                  <td style="color: #6b7280; font-size: 14px;">Application Date:</td>
                  <td style="color: #1f2937; font-size: 14px; font-weight: 500;">${data.registrationDate}</td>
                </tr>
              </table>
            </td></tr>
          </table>

          <div style="margin: 25px 0; padding: 20px; background-color: #eff6ff; border-left: 4px solid #3b82f6; border-radius: 4px;">
            <h3 style="margin: 0 0 12px 0; color: #1e40af; font-size: 18px;">Review Process Timeline</h3>
            <ol style="margin: 0; padding-left: 20px; color: #1e40af; font-size: 14px; line-height: 1.8;">
              <li>Application verification (1-2 business days)</li>
              <li>Documentation review (2-3 business days)</li>
              <li>Compliance check (1-2 business days)</li>
              <li>Final approval and account activation</li>
            </ol>
            <p style="margin: 15px 0 0 0; color: #1e40af; font-size: 14px;">
              <strong>Expected timeline: 5-7 business days</strong>
            </p>
          </div>

          <p style="color: #4b5563; font-size: 16px; line-height: 1.6;">
            You'll receive an email notification once your application has been reviewed. If approved, you'll gain immediate access to our provider dashboard where you can manage your services, staff, and service requests.
          </p>

          <p style="margin: 25px 0 0 0; color: #4b5563; font-size: 16px;">
            Best regards,<br>
            <strong>The Golden Ages Partnership Team</strong>
          </p>
        </td></tr>

      </table>
    </td></tr>
  </table>
</body>
</html>
  `;

  const text = `
Welcome to Golden Ages - Provider Application Received

Dear ${data.companyName} Team,

Thank you for registering as a service provider with Golden Ages! We're excited about the possibility of partnering with you to deliver exceptional care services to our community.

Your application has been received and is currently under review by our compliance team.

REGISTRATION DETAILS:
- Company Name: ${data.companyName}
- Email: ${data.email}
- Contact: ${data.contactNumbers.join(', ')}
- Address: ${data.address}
- Application Date: ${data.registrationDate}

REVIEW PROCESS TIMELINE:
1. Application verification (1-2 business days)
2. Documentation review (2-3 business days)
3. Compliance check (1-2 business days)
4. Final approval and account activation

Expected timeline: 5-7 business days

You'll receive an email notification once your application has been reviewed.

Best regards,
The Golden Ages Partnership Team
  `;

  return { subject, html, text };
}

// ============================================================================
// SERVICE REQUEST CONFIRMATION EMAIL (To User)
// ============================================================================

export function generateServiceRequestConfirmationEmail(data: ServiceRequestEmailData): EmailTemplate {
  const subject = `Service Request Confirmed - ${data.serviceName}`;

  const html = `
<!DOCTYPE html>
<html lang="en">
<body style="${emailStyles.container}">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f3f4f6; padding: 20px 0;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">

        <tr><td style="${emailStyles.header}">
          <h1 style="margin: 0; color: #ffffff; font-size: 28px;">✓ Request Confirmed</h1>
          <p style="margin: 10px 0 0 0; color: #f3f4f6; font-size: 16px;">Your Service Request Has Been Received</p>
        </td></tr>

        <tr><td style="${emailStyles.content}">
          <h2 style="margin: 0 0 20px 0; color: #1f2937; font-size: 24px;">Service Request Submitted Successfully</h2>

          <p style="color: #4b5563; font-size: 16px; line-height: 1.6;">Dear ${data.userName},</p>

          <p style="color: #4b5563; font-size: 16px; line-height: 1.6;">
            Thank you for choosing Golden Ages! Your service request has been received and is being processed. We're committed to connecting you with the best care providers for your needs.
          </p>

          <table width="100%" style="margin: 25px 0; background-color: #f0fdf4; border-radius: 8px; padding: 20px; border: 1px solid #86efac;">
            <tr><td>
              <h3 style="margin: 0 0 15px 0; color: #166534; font-size: 18px;">📋 Request Details</h3>
              <table width="100%" cellpadding="8">
                <tr>
                  <td style="color: #15803d; font-size: 14px;">Request ID:</td>
                  <td style="color: #166534; font-size: 14px; font-weight: 600;">#${data.requestId}</td>
                </tr>
                <tr>
                  <td style="color: #15803d; font-size: 14px;">Service:</td>
                  <td style="color: #166534; font-size: 14px; font-weight: 500;">${data.serviceName}</td>
                </tr>
                <tr>
                  <td style="color: #15803d; font-size: 14px;">Start Date:</td>
                  <td style="color: #166534; font-size: 14px; font-weight: 500;">${data.startDate}</td>
                </tr>
                <tr>
                  <td style="color: #15803d; font-size: 14px;">End Date:</td>
                  <td style="color: #166534; font-size: 14px; font-weight: 500;">${data.endDate}</td>
                </tr>
                <tr>
                  <td style="color: #15803d; font-size: 14px;">Request Date:</td>
                  <td style="color: #166534; font-size: 14px; font-weight: 500;">${data.requestDate}</td>
                </tr>
                ${data.notes ? `
                <tr>
                  <td style="color: #15803d; font-size: 14px; vertical-align: top;">Notes:</td>
                  <td style="color: #166534; font-size: 14px;">${data.notes}</td>
                </tr>
                ` : ''}
              </table>
            </td></tr>
          </table>

          <div style="margin: 25px 0; padding: 20px; background-color: #eff6ff; border-left: 4px solid #3b82f6; border-radius: 4px;">
            <h3 style="margin: 0 0 12px 0; color: #1e40af; font-size: 18px;">What Happens Next?</h3>
            <ol style="margin: 0; padding-left: 20px; color: #1e40af; font-size: 14px; line-height: 1.8;">
              <li>Our team is notifying qualified service providers in your area</li>
              <li>Providers will review your request and respond within 24 hours</li>
              <li>Our admin team will assign the best-matched provider</li>
              <li>You'll receive an email with provider and helper details</li>
              <li>The assigned helper will contact you to confirm the schedule</li>
            </ol>
          </div>

          <table width="100%" cellpadding="0" cellspacing="0" style="margin: 30px 0;">
            <tr><td align="center">
              <a href="${APP_URL}/user/account" style="${emailStyles.button}">View Request Status</a>
            </td></tr>
          </table>

          <p style="color: #4b5563; font-size: 16px; line-height: 1.6;">
            If you have any questions or need to modify your request, please contact our support team.
          </p>

          <p style="margin: 25px 0 0 0; color: #4b5563; font-size: 16px;">
            Warm regards,<br>
            <strong>The Golden Ages Care Team</strong>
          </p>
        </td></tr>

      </table>
    </td></tr>
  </table>
</body>
</html>
  `;

  const text = `
Service Request Confirmed - ${data.serviceName}

Dear ${data.userName},

Thank you for choosing Golden Ages! Your service request has been received and is being processed.

REQUEST DETAILS:
- Request ID: #${data.requestId}
- Service: ${data.serviceName}
- Start Date: ${data.startDate}
- End Date: ${data.endDate}
- Request Date: ${data.requestDate}
${data.notes ? `- Notes: ${data.notes}` : ''}

WHAT HAPPENS NEXT?
1. Our team is notifying qualified providers in your area
2. Providers will review and respond within 24 hours
3. Our admin team will assign the best-matched provider
4. You'll receive provider and helper details via email
5. The assigned helper will contact you to confirm

View Request Status: ${APP_URL}/user/account

Warm regards,
The Golden Ages Care Team
  `;

  return { subject, html, text };
}

// ============================================================================
// SERVICE REQUEST NOTIFICATION EMAIL (To Admin)
// ============================================================================

export function generateServiceRequestAdminNotification(data: ServiceRequestEmailData): EmailTemplate {
  const subject = `🔔 New Service Request - ${data.serviceName} (#${data.requestId})`;

  const html = `
<!DOCTYPE html>
<html lang="en">
<body style="${emailStyles.container}">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f3f4f6; padding: 20px 0;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">

        <tr><td style="background-color: #dc2626; padding: 40px 20px; text-align: center;">
          <h1 style="margin: 0; color: #ffffff; font-size: 28px;">🔔 New Service Request</h1>
          <p style="margin: 10px 0 0 0; color: #fef2f2; font-size: 16px;">Immediate Attention Required</p>
        </td></tr>

        <tr><td style="${emailStyles.content}">
          <div style="margin: 0 0 25px 0; padding: 15px; background-color: #fee2e2; border-left: 4px solid #dc2626; border-radius: 4px;">
            <p style="margin: 0; color: #991b1b; font-size: 14px; font-weight: 600;">
              ⚠️ ACTION REQUIRED: Please assign a provider to this request
            </p>
          </div>

          <h2 style="margin: 0 0 20px 0; color: #1f2937; font-size: 24px;">Request Details</h2>

          <table width="100%" style="margin: 25px 0; background-color: #f9fafb; border-radius: 8px; padding: 20px; border: 1px solid #e5e7eb;">
            <tr><td>
              <table width="100%" cellpadding="8">
                <tr>
                  <td style="color: #6b7280; font-size: 14px; font-weight: 600;" colspan="2">USER INFORMATION</td>
                </tr>
                <tr>
                  <td style="color: #6b7280; font-size: 14px;">Name:</td>
                  <td style="color: #1f2937; font-size: 14px; font-weight: 500;">${data.userName}</td>
                </tr>
                <tr>
                  <td style="color: #6b7280; font-size: 14px;">Email:</td>
                  <td style="color: #1f2937; font-size: 14px; font-weight: 500;">${data.userEmail}</td>
                </tr>
                <tr><td colspan="2" style="padding: 10px 0;"></td></tr>
                <tr>
                  <td style="color: #6b7280; font-size: 14px; font-weight: 600;" colspan="2">SERVICE INFORMATION</td>
                </tr>
                <tr>
                  <td style="color: #6b7280; font-size: 14px;">Request ID:</td>
                  <td style="color: #dc2626; font-size: 14px; font-weight: 600;">#${data.requestId}</td>
                </tr>
                <tr>
                  <td style="color: #6b7280; font-size: 14px;">Service:</td>
                  <td style="color: #1f2937; font-size: 14px; font-weight: 500;">${data.serviceName}</td>
                </tr>
                <tr>
                  <td style="color: #6b7280; font-size: 14px;">Start Date:</td>
                  <td style="color: #1f2937; font-size: 14px; font-weight: 500;">${data.startDate}</td>
                </tr>
                <tr>
                  <td style="color: #6b7280; font-size: 14px;">End Date:</td>
                  <td style="color: #1f2937; font-size: 14px; font-weight: 500;">${data.endDate}</td>
                </tr>
                <tr>
                  <td style="color: #6b7280; font-size: 14px;">Request Date:</td>
                  <td style="color: #1f2937; font-size: 14px; font-weight: 500;">${data.requestDate}</td>
                </tr>
                ${data.notes ? `
                <tr>
                  <td style="color: #6b7280; font-size: 14px; vertical-align: top;">Special Notes:</td>
                  <td style="color: #1f2937; font-size: 14px;">${data.notes}</td>
                </tr>
                ` : ''}
              </table>
            </td></tr>
          </table>

          <table width="100%" cellpadding="0" cellspacing="0" style="margin: 30px 0;">
            <tr><td align="center">
              <a href="${APP_URL}/admin/service-requests" style="${emailStyles.button}">Assign Provider Now</a>
            </td></tr>
          </table>

          <p style="margin: 25px 0 0 0; color: #6b7280; font-size: 14px;">
            This is an automated notification from the Golden Ages platform.
          </p>
        </td></tr>

      </table>
    </td></tr>
  </table>
</body>
</html>
  `;

  const text = `
🔔 NEW SERVICE REQUEST - IMMEDIATE ATTENTION REQUIRED

Request ID: #${data.requestId}

USER INFORMATION:
- Name: ${data.userName}
- Email: ${data.userEmail}

SERVICE INFORMATION:
- Service: ${data.serviceName}
- Start Date: ${data.startDate}
- End Date: ${data.endDate}
- Request Date: ${data.requestDate}
${data.notes ? `- Special Notes: ${data.notes}` : ''}

ACTION REQUIRED: Please assign a provider to this request

Manage Request: ${APP_URL}/admin/service-requests
  `;

  return { subject, html, text };
}

export { generateUserRegistrationEmail } from './user-registration';
