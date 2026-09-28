import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@golden-ages/db';
import crypto from 'crypto';
import { sendPasswordResetEmail } from '@/lib/email/email-helpers';

const prisma = new PrismaClient();

export async function POST(request: NextRequest) {
    try {
        const { email, userType } = await request.json();

        if (!email) {
            return NextResponse.json(
                { success: false, message: 'Email is required' },
                { status: 400 }
            );
        }

        // Determine which table to search based on userType
        const isProvider = userType === 'provider';

        let user;
        if (isProvider) {
            user = await prisma.serviceProvider.findUnique({
                where: { email: email.toLowerCase() },
            });
        } else {
            user = await prisma.user.findUnique({
                where: { email: email.toLowerCase() },
            });
        }

        // Always return success to prevent email enumeration
        if (!user) {
            console.log(`[ForgotPassword] User not found for email: ${email}`);
            return NextResponse.json({
                success: true,
                message: 'If an account exists with this email, you will receive password reset instructions.',
            });
        }

        // Generate secure reset token
        const resetToken = crypto.randomBytes(32).toString('hex');
        const expiresAt = new Date(Date.now() + 3600000); // 1 hour from now

        // Store reset token
        await prisma.passwordResetToken.create({
            data: {
                token: resetToken,
                expires_at: expiresAt,
                ...(isProvider ? { provider_id: user.id } : { user_id: user.id }),
            },
        });

        // Generate reset link
        const resetLink = `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/reset-password?token=${resetToken}`;

        // Send email with reset link
        try {
            const displayName = isProvider
                ? (user as any).company_name
                : (user as any).name || 'User';

            await sendPasswordResetEmail({
                name: displayName,
                email: user.email,
                resetToken: resetToken,
                expiryMinutes: 60
            });
            console.log(`[ForgotPassword] Reset email sent to ${email}`);
        } catch (emailError) {
            console.error('[ForgotPassword] Failed to send reset email:', emailError);
            // We still return success to the client for security reasons
        }

        return NextResponse.json({
            success: true,
            message: 'If an account exists with this email, you will receive password reset instructions.',
            // Include reset link in development for easier testing
            ...(process.env.NODE_ENV === 'development' && { resetLink }),
        });
    } catch (error: any) {
        console.error('Forgot password error:', error);
        console.error('Error details:', error.message);
        console.error('Error stack:', error.stack);

        // Check if it's a database table missing error
        if (error.message && error.message.includes('password_reset_tokens')) {
            return NextResponse.json(
                {
                    success: false,
                    message: 'Database not ready. Please restart the server and try again.',
                    error: 'Migration pending - restart required'
                },
                { status: 503 }
            );
        }

        return NextResponse.json(
            { success: false, message: 'An error occurred. Please try again later.' },
            { status: 500 }
        );
    }
}
