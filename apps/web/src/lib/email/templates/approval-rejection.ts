/**
 * Approval and Rejection Email Templates
 */

import { EmailTemplate, ApprovalEmailData, RejectionEmailData, PasswordResetEmailData } from '../types';

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
const buttonStyle = 'display: inline-block; padding: 14px 32px; background-color: #7c3aed; color: #ffffff; text-decoration: none; border-radius: 6px; font-size: 16px; font-weight: 600;';

// ============================================================================
// USER APPROVAL EMAIL
// ============================================================================

export function generateUserApprovalEmail(data: ApprovalEmailData): EmailTemplate {
  const subject = '🎉 Welcome to Golden Ages - Your Account is Approved!';

  const html = `
<!DOCTYPE html>
<html lang="en">
<body style="margin: 0; padding: 0; font-family: Arial, sans-serif; background-color: #f3f4f6;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f3f4f6; padding: 20px 0;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">

        <tr><td style="background: linear-gradient(135deg, #10b981 0%, #059669 100%); padding: 40px 20px; text-align: center;">
          <h1 style="margin: 0; color: #ffffff; font-size: 32px;">🎉 Congratulations!</h1>
          <p style="margin: 10px 0 0 0; color: #d1fae5; font-size: 18px;">Your Account is Approved</p>
        </td></tr>

        <tr><td style="padding: 40px 30px;">
          <h2 style="margin: 0 0 20px 0; color: #1f2937; font-size: 24px;">Welcome to the Golden Ages Family!</h2>

          <p style="color: #4b5563; font-size: 16px; line-height: 1.6;">Dear ${data.name},</p>

          <p style="color: #4b5563; font-size: 16px; line-height: 1.6;">
            Great news! Your Golden Ages account has been approved. You now have full access to our platform and can start requesting care services for your loved ones.
          </p>

          <!-- Welcome Gift -->
          <table width="100%" style="margin: 25px 0; background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%); border-radius: 8px; padding: 25px; border: 2px solid #f59e0b;">
            <tr><td style="text-align: center;">
              <div style="font-size: 48px; margin-bottom: 10px;">🎁</div>
              <h3 style="margin: 0 0 10px 0; color: #92400e; font-size: 20px; font-weight: 700;">Welcome Gift</h3>
              <p style="margin: 0 0 5px 0; color: #78350f; font-size: 18px; font-weight: 600;">3 Month Free Subscription</p>
              <p style="margin: 0; color: #92400e; font-size: 14px;">
                Valid until: <strong>${data.subscriptionEndDate}</strong>
              </p>
            </td></tr>
          </table>

          <table width="100%" style="margin: 25px 0; background-color: #f0fdf4; border-radius: 8px; padding: 20px; border: 1px solid #86efac;">
            <tr><td>
              <h3 style="margin: 0 0 15px 0; color: #166534; font-size: 18px;">✓ Approval Details</h3>
              <table width="100%" cellpadding="8">
                <tr>
                  <td style="color: #15803d; font-size: 14px;">Account Holder:</td>
                  <td style="color: #166534; font-size: 14px; font-weight: 500;">${data.name}</td>
                </tr>
                <tr>
                  <td style="color: #15803d; font-size: 14px;">Email:</td>
                  <td style="color: #166534; font-size: 14px; font-weight: 500;">${data.email}</td>
                </tr>
                <tr>
                  <td style="color: #15803d; font-size: 14px;">Approval Date:</td>
                  <td style="color: #166534; font-size: 14px; font-weight: 500;">${data.approvalDate}</td>
                </tr>
                <tr>
                  <td style="color: #15803d; font-size: 14px;">Account Type:</td>
                  <td style="color: #166534; font-size: 14px; font-weight: 500;">Premium (Free Trial)</td>
                </tr>
              </table>
            </td></tr>
          </table>

          <div style="margin: 25px 0; padding: 20px; background-color: #eff6ff; border-left: 4px solid #3b82f6; border-radius: 4px;">
            <h3 style="margin: 0 0 12px 0; color: #1e40af; font-size: 18px;">Get Started in 3 Easy Steps</h3>
            <ol style="margin: 0; padding-left: 20px; color: #1e40af; font-size: 14px; line-height: 1.8;">
              <li><strong>Browse Services:</strong> Explore our wide range of elderly care services</li>
              <li><strong>Request Service:</strong> Select a service and choose your preferred dates</li>
              <li><strong>Get Matched:</strong> We'll connect you with qualified care providers</li>
            </ol>
          </div>

          <table width="100%" cellpadding="0" cellspacing="0" style="margin: 30px 0;">
            <tr><td align="center">
              <a href="${APP_URL}/user/account" style="${buttonStyle}">Access Your Dashboard</a>
            </td></tr>
          </table>

          <p style="color: #4b5563; font-size: 16px; line-height: 1.6;">
            We're thrilled to have you as part of our community. If you have any questions, our support team is here to help 24/7.
          </p>

          <p style="margin: 25px 0 0 0; color: #4b5563; font-size: 16px;">
            Welcome aboard!<br>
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
🎉 Congratulations! Your Account is Approved

Dear ${data.name},

Great news! Your Golden Ages account has been approved. You now have full access to our platform.

🎁 WELCOME GIFT
3 Month Free Subscription
Valid until: ${data.subscriptionEndDate}

APPROVAL DETAILS:
- Account Holder: ${data.name}
- Email: ${data.email}
- Approval Date: ${data.approvalDate}
- Account Type: Premium (Free Trial)

GET STARTED IN 3 EASY STEPS:
1. Browse Services: Explore our care services
2. Request Service: Select service and dates
3. Get Matched: We'll connect you with providers

Access Your Dashboard: ${APP_URL}/user/account

Welcome aboard!
The Golden Ages Team
  `;

  return { subject, html, text };
}

// ============================================================================
// USER REJECTION EMAIL
// ============================================================================

export function generateUserRejectionEmail(data: RejectionEmailData): EmailTemplate {
  const subject = 'Update on Your Golden Ages Application';

  const html = `
<!DOCTYPE html>
<html lang="en">
<body style="margin: 0; padding: 0; font-family: Arial, sans-serif; background-color: #f3f4f6;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f3f4f6; padding: 20px 0;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">

        <tr><td style="background: linear-gradient(135deg, #64748b 0%, #475569 100%); padding: 40px 20px; text-align: center;">
          <h1 style="margin: 0; color: #ffffff; font-size: 28px;">Application Update</h1>
          <p style="margin: 10px 0 0 0; color: #e2e8f0; font-size: 16px;">Regarding Your Golden Ages Account</p>
        </td></tr>

        <tr><td style="padding: 40px 30px;">
          <h2 style="margin: 0 0 20px 0; color: #1f2937; font-size: 24px;">Thank You for Your Interest</h2>

          <p style="color: #4b5563; font-size: 16px; line-height: 1.6;">Dear ${data.name},</p>

          <p style="color: #4b5563; font-size: 16px; line-height: 1.6;">
            Thank you for taking the time to apply for a Golden Ages account. After careful review of your application, we regret to inform you that we are unable to approve your account at this time.
          </p>

          <table width="100%" style="margin: 25px 0; background-color: #fef2f2; border-radius: 8px; padding: 20px; border: 1px solid #fecaca;">
            <tr><td>
              <h3 style="margin: 0 0 12px 0; color: #991b1b; font-size: 18px;">Reason for Decision</h3>
              <p style="margin: 0; color: #7f1d1d; font-size: 15px; line-height: 1.6;">
                ${data.reason}
              </p>
            </td></tr>
          </table>

          <div style="margin: 25px 0; padding: 20px; background-color: #eff6ff; border-left: 4px solid #3b82f6; border-radius: 4px;">
            <h3 style="margin: 0 0 12px 0; color: #1e40af; font-size: 18px;">What You Can Do</h3>
            <ul style="margin: 0; padding-left: 20px; color: #1e40af; font-size: 14px; line-height: 1.8;">
              <li>Review the reason provided above</li>
              <li>Address any issues mentioned in the reason</li>
              <li>Contact our support team if you have questions</li>
              <li>Reapply after resolving the mentioned concerns</li>
            </ul>
          </div>

          <p style="color: #4b5563; font-size: 16px; line-height: 1.6;">
            If you believe this decision was made in error or if you have additional information that might be relevant to your application, please don't hesitate to contact our support team. We're here to help clarify any concerns.
          </p>

          <table width="100%" cellpadding="0" cellspacing="0" style="margin: 30px 0;">
            <tr><td align="center">
              <a href="mailto:support@goldenages.com" style="${buttonStyle}">Contact Support</a>
            </td></tr>
          </table>

          <p style="color: #4b5563; font-size: 16px; line-height: 1.6;">
            We appreciate your understanding and interest in Golden Ages.
          </p>

          <p style="margin: 25px 0 0 0; color: #4b5563; font-size: 16px;">
            Respectfully,<br>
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
Update on Your Golden Ages Application

Dear ${data.name},

Thank you for applying for a Golden Ages account. After careful review, we are unable to approve your account at this time.

REASON FOR DECISION:
${data.reason}

WHAT YOU CAN DO:
- Review the reason provided
- Address any issues mentioned
- Contact support if you have questions
- Reapply after resolving concerns

Contact Support: support@goldenages.com

We appreciate your understanding.

Respectfully,
The Golden Ages Team
  `;

  return { subject, html, text };
}

// ============================================================================
// PASSWORD RESET EMAIL
// ============================================================================

export function generatePasswordResetEmail(data: PasswordResetEmailData): EmailTemplate {
  const subject = 'Reset Your Golden Ages Password';

  const html = `
<!DOCTYPE html>
<html lang="en">
<body style="margin: 0; padding: 0; font-family: Arial, sans-serif; background-color: #f3f4f6;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f3f4f6; padding: 20px 0;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">

        <tr><td style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 40px 20px; text-align: center;">
          <h1 style="margin: 0; color: #ffffff; font-size: 28px;">🔐 Password Reset</h1>
          <p style="margin: 10px 0 0 0; color: #f3f4f6; font-size: 16px;">Reset Your Account Password</p>
        </td></tr>

        <tr><td style="padding: 40px 30px;">
          <h2 style="margin: 0 0 20px 0; color: #1f2937; font-size: 24px;">Password Reset Request</h2>

          <p style="color: #4b5563; font-size: 16px; line-height: 1.6;">Dear ${data.name},</p>

          <p style="color: #4b5563; font-size: 16px; line-height: 1.6;">
            We received a request to reset your Golden Ages account password. If you made this request, click the button below to reset your password.
          </p>

          <table width="100%" cellpadding="0" cellspacing="0" style="margin: 30px 0;">
            <tr><td align="center">
              <a href="${data.resetLink}" style="${buttonStyle}">Reset My Password</a>
            </td></tr>
          </table>

          <div style="margin: 25px 0; padding: 20px; background-color: #fef3c7; border-left: 4px solid #f59e0b; border-radius: 4px;">
            <h3 style="margin: 0 0 10px 0; color: #92400e; font-size: 16px;">⏰ Important:</h3>
            <p style="margin: 0; color: #92400e; font-size: 14px; line-height: 1.6;">
              This password reset link will expire in <strong>${data.expiryTime}</strong>. After that, you'll need to request a new one.
            </p>
          </div>

          <p style="color: #4b5563; font-size: 16px; line-height: 1.6;">
            If the button doesn't work, copy and paste this link into your browser:
          </p>

          <p style="margin: 15px 0; padding: 15px; background-color: #f9fafb; border-radius: 4px; color: #3b82f6; font-size: 13px; word-break: break-all; font-family: monospace;">
            ${data.resetLink}
          </p>

          <div style="margin: 25px 0; padding: 20px; background-color: #fee2e2; border-left: 4px solid #dc2626; border-radius: 4px;">
            <h3 style="margin: 0 0 10px 0; color: #991b1b; font-size: 16px;">⚠️ Security Alert</h3>
            <p style="margin: 0; color: #991b1b; font-size: 14px; line-height: 1.6;">
              If you didn't request a password reset, please ignore this email and your password will remain unchanged. Your account is secure.
            </p>
          </div>

          <p style="margin: 25px 0 0 0; color: #4b5563; font-size: 16px;">
            Best regards,<br>
            <strong>The Golden Ages Security Team</strong>
          </p>
        </td></tr>

      </table>
    </td></tr>
  </table>
</body>
</html>
  `;

  const text = `
Reset Your Golden Ages Password

Dear ${data.name},

We received a request to reset your Golden Ages account password.

RESET YOUR PASSWORD:
${data.resetLink}

⏰ IMPORTANT:
This link expires in ${data.expiryTime}

⚠️ SECURITY ALERT:
If you didn't request this, ignore this email. Your account is secure.

Best regards,
The Golden Ages Security Team
  `;

  return { subject, html, text };
}
