import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@golden-ages/db';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

export async function POST(request: NextRequest) {
    try {
        const { token, password } = await request.json();

        if (!token || !password) {
            return NextResponse.json(
                { success: false, message: 'Token and password are required' },
                { status: 400 }
            );
        }

        // Validate password strength
        if (password.length < 8) {
            return NextResponse.json(
                { success: false, message: 'Password must be at least 8 characters long' },
                { status: 400 }
            );
        }

        // Find valid reset token
        const resetToken = await prisma.passwordResetToken.findUnique({
            where: { token },
            include: {
                user: true,
                provider: true,
            },
        });

        if (!resetToken) {
            return NextResponse.json(
                { success: false, message: 'Invalid or expired reset token' },
                { status: 400 }
            );
        }

        // Check if token is expired
        if (new Date() > resetToken.expires_at) {
            return NextResponse.json(
                { success: false, message: 'Reset token has expired. Please request a new one.' },
                { status: 400 }
            );
        }

        // Check if token was already used
        if (resetToken.used) {
            return NextResponse.json(
                { success: false, message: 'This reset token has already been used' },
                { status: 400 }
            );
        }

        // Hash new password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Update password and mark token as used
        if (resetToken.user_id) {
            await prisma.user.update({
                where: { id: resetToken.user_id },
                data: { password_hash: hashedPassword },
            });
        } else if (resetToken.provider_id) {
            await prisma.serviceProvider.update({
                where: { id: resetToken.provider_id },
                data: { password_hash: hashedPassword },
            });
        }

        // Mark token as used
        await prisma.passwordResetToken.update({
            where: { id: resetToken.id },
            data: { used: true },
        });

        console.log(`[ResetPassword] Password successfully reset for ${resetToken.user?.email || resetToken.provider?.email}`);

        return NextResponse.json({
            success: true,
            message: 'Password has been reset successfully. You can now log in with your new password.',
        });
    } catch (error: any) {
        console.error('Reset password error:', error);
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
