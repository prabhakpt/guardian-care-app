import { EmailTemplate, UserRegistrationEmailData } from '../types';

/**
 * User Registration Email Template
 * Sent to users when they register on the platform
 */
export function generateUserRegistrationEmail(data: UserRegistrationEmailData): EmailTemplate {
  const subject = 'Welcome to Golden Ages - Registration Received';

  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Welcome to Golden Ages</title>
</head>
<body style="margin: 0; padding: 0; font-family: Arial, sans-serif; background-color: #f3f4f6;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f3f4f6; padding: 20px 0;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">

          <!-- Header -->
          <tr>
            <td style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 40px 20px; text-align: center;">
              <h1 style="margin: 0; color: #ffffff; font-size: 28px; font-weight: 600;">
                Welcome to Golden Ages
              </h1>
              <p style="margin: 10px 0 0 0; color: #f3f4f6; font-size: 16px;">
                Compassionate Care for Your Loved Ones
              </p>
            </td>
          </tr>

          <!-- Content -->
          <tr>
            <td style="padding: 40px 30px;">
              <h2 style="margin: 0 0 20px 0; color: #1f2937; font-size: 24px; font-weight: 600;">
                Thank You for Registering!
              </h2>

              <p style="margin: 0 0 15px 0; color: #4b5563; font-size: 16px; line-height: 1.6;">
                Dear ${data.name},
              </p>

              <p style="margin: 0 0 15px 0; color: #4b5563; font-size: 16px; line-height: 1.6;">
                Thank you for registering with <strong>Golden Ages</strong>! We're delighted to have you join our community of families dedicated to providing the best care for their elderly loved ones.
              </p>

              <p style="margin: 0 0 15px 0; color: #4b5563; font-size: 16px; line-height: 1.6;">
                Your registration has been received successfully and is currently under review by our team. We carefully review each application to ensure the highest standards of quality and safety for our community.
              </p>

              <!-- Registration Details -->
              <table width="100%" cellpadding="0" cellspacing="0" style="margin: 25px 0; background-color: #f9fafb; border-radius: 8px; border: 1px solid #e5e7eb;">
                <tr>
                  <td style="padding: 20px;">
                    <h3 style="margin: 0 0 15px 0; color: #374151; font-size: 18px; font-weight: 600;">
                      Registration Details
                    </h3>
                    <table width="100%" cellpadding="8" cellspacing="0">
                      <tr>
                        <td style="color: #6b7280; font-size: 14px; width: 40%;">Name:</td>
                        <td style="color: #1f2937; font-size: 14px; font-weight: 500;">${data.name}</td>
                      </tr>
                      <tr>
                        <td style="color: #6b7280; font-size: 14px;">Email:</td>
                        <td style="color: #1f2937; font-size: 14px; font-weight: 500;">${data.email}</td>
                      </tr>
                      <tr>
                        <td style="color: #6b7280; font-size: 14px;">Registration Date:</td>
                        <td style="color: #1f2937; font-size: 14px; font-weight: 500;">${data.registrationDate}</td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>

              <!-- Next Steps -->
              <div style="margin: 25px 0; padding: 20px; background-color: #eff6ff; border-left: 4px solid #3b82f6; border-radius: 4px;">
                <h3 style="margin: 0 0 12px 0; color: #1e40af; font-size: 18px; font-weight: 600;">
                  What Happens Next?
                </h3>
                <ol style="margin: 0; padding-left: 20px; color: #1e40af; font-size: 14px; line-height: 1.8;">
                  <li style="margin-bottom: 8px;">Our team will review your profile within <strong>24-48 hours</strong></li>
                  <li style="margin-bottom: 8px;">You'll receive an email notification once your account is approved</li>
                  <li style="margin-bottom: 8px;">Upon approval, you'll get a <strong>complimentary 3-month subscription</strong></li>
                  <li>You can then start browsing services and booking care for your loved ones</li>
                </ol>
              </div>

              <p style="margin: 25px 0 15px 0; color: #4b5563; font-size: 16px; line-height: 1.6;">
                In the meantime, feel free to explore our website and learn more about the services we offer. If you have any questions, our support team is always here to help.
              </p>

              <!-- CTA Button -->
              <table width="100%" cellpadding="0" cellspacing="0" style="margin: 30px 0;">
                <tr>
                  <td align="center">
                    <a href="${process.env.NEXT_PUBLIC_APP_URL}/services"
                       style="display: inline-block; padding: 14px 32px; background-color: #7c3aed; color: #ffffff; text-decoration: none; border-radius: 6px; font-size: 16px; font-weight: 600; box-shadow: 0 2px 4px rgba(124, 58, 237, 0.2);">
                      Explore Our Services
                    </a>
                  </td>
                </tr>
              </table>

              <p style="margin: 25px 0 0 0; color: #4b5563; font-size: 16px; line-height: 1.6;">
                Thank you for choosing Golden Ages. We look forward to helping you provide exceptional care for your family.
              </p>

              <p style="margin: 20px 0 0 0; color: #4b5563; font-size: 16px;">
                Warm regards,<br>
                <strong style="color: #1f2937;">The Golden Ages Team</strong>
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color: #f9fafb; padding: 30px; text-align: center; border-top: 1px solid #e5e7eb;">
              <p style="margin: 0 0 10px 0; color: #6b7280; font-size: 14px;">
                Need help? Contact us at
                <a href="mailto:support@goldenages.com" style="color: #7c3aed; text-decoration: none;">support@goldenages.com</a>
              </p>
              <p style="margin: 0; color: #9ca3af; font-size: 12px;">
                📞 Customer Support: Available 24/7
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `;

  const text = `
Welcome to Golden Ages!

Dear ${data.name},

Thank you for registering with Golden Ages! We're delighted to have you join our community of families dedicated to providing the best care for their elderly loved ones.

Your registration has been received successfully and is currently under review by our team. We carefully review each application to ensure the highest standards of quality and safety for our community.

REGISTRATION DETAILS:
- Name: ${data.name}
- Email: ${data.email}
- Registration Date: ${data.registrationDate}

WHAT HAPPENS NEXT?
1. Our team will review your profile within 24-48 hours
2. You'll receive an email notification once your account is approved
3. Upon approval, you'll get a complimentary 3-month subscription
4. You can then start browsing services and booking care for your loved ones

In the meantime, feel free to explore our website and learn more about the services we offer. If you have any questions, our support team is always here to help.

Explore Our Services: ${process.env.NEXT_PUBLIC_APP_URL}/services

Thank you for choosing Golden Ages. We look forward to helping you provide exceptional care for your family.

Warm regards,
The Golden Ages Team

---
Need help? Contact us at support@goldenages.com
Customer Support: Available 24/7
  `;

  return { subject, html, text };
}
