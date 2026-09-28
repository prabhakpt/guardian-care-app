import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class AuthService {
    constructor(
        private prisma: PrismaService,
        private jwtService: JwtService,
    ) { }

    async validateUser(emailOrPhone: string, pass: string, role?: string): Promise<any> {
        console.log(`validateUser called for ${emailOrPhone} with role ${role}`);
        const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailOrPhone);
        let user;

        if (role === 'provider') {
            if (isEmail) {
                user = await this.prisma.serviceProvider.findUnique({
                    where: { email: emailOrPhone.toLowerCase() },
                });
            }
            console.log('Provider found:', user ? 'yes' : 'no');
        } else if (role === 'helper') {
            if (isEmail) {
                user = await this.prisma.servicePerson.findUnique({
                    where: { email: emailOrPhone.toLowerCase() },
                });
            } else {
                user = await this.prisma.servicePerson.findFirst({
                    where: { contact_number: emailOrPhone },
                });
            }
            console.log('Caregiver found:', user ? 'yes' : 'no');
            if (user) user.role = 'helper'; // Keep internal role as 'helper' for functionality
        } else {
            if (isEmail) {
                user = await this.prisma.user.findUnique({
                    where: { email: emailOrPhone.toLowerCase() },
                });
            } else {
                user = await this.prisma.user.findFirst({
                    where: { phone: emailOrPhone },
                });
            }
            console.log('User found:', user ? 'yes' : 'no');
        }

        if (user && user.password_hash) {
            const isMatch = await bcrypt.compare(pass, user.password_hash);
            console.log('Password match:', isMatch);
            if (isMatch) {
                const { password_hash, ...result } = user;
                // Add role to result for providers/helpers since it's not in their DB schema
                if (role === 'provider' || role === 'helper') {
                    return { ...result, role };
                }
                return result;
            }
        }
        return null;
    }

    async login(loginDto: LoginDto, expectedRole?: string) {
        console.log(`Login attempt for ${loginDto.email_or_phone} with expectedRole ${expectedRole}`);
        const user = await this.validateUser(loginDto.email_or_phone, loginDto.password, expectedRole);
        if (!user) {
            console.log('User validation failed');
            throw new UnauthorizedException('Invalid credentials');
        }
        console.log('User validated, active:', user.is_active);

        if (!user.is_active) {
            if (user.rejected_reason) {
                throw new UnauthorizedException(`Account rejected: ${user.rejected_reason}`);
            }

            if (expectedRole === 'provider' && !user.approved_at) {
                throw new UnauthorizedException('Your account is pending admin approval. Please wait for approval before logging in.');
            }

            if (expectedRole === 'helper') {
                throw new UnauthorizedException('Your account is currently inactive. Please contact your service provider.');
            }

            if (expectedRole === 'user' && !user.accepted_at) {
                throw new UnauthorizedException('Your account is pending admin approval. Please wait for approval before logging in.');
            }

            throw new UnauthorizedException('Your account has been deactivated. Please contact support.');
        }

        // Validate role if expectedRole is provided
        if (expectedRole && user.role !== expectedRole) {
            console.log(`Role mismatch: expected ${expectedRole}, got ${user.role}`);
            throw new UnauthorizedException(`Invalid credentials for ${expectedRole} login`);
        }

        const payload = { email: user.email, sub: user.id, role: user.role };
        return {
            access_token: this.jwtService.sign(payload),
            user,
        };
    }

    async register(registerDto: RegisterDto) {
        const hashedPassword = await bcrypt.hash(registerDto.password, 10);

        if (registerDto.role === 'provider') {
            const provider = await this.prisma.serviceProvider.create({
                data: {
                    email: registerDto.email.toLowerCase(),
                    password_hash: hashedPassword,
                    company_name: registerDto.company_name || 'Unknown Company',
                    contact_numbers: registerDto.contact_numbers || [],
                    address: registerDto.address,
                    is_active: false,
                },
            });
            const { password_hash, ...result } = provider;
            return {
                user: { ...result, role: 'provider' },
                message: 'Provider registration successful! Your account is pending admin approval.',
            };
        }

        const user = await this.prisma.user.create({
            data: {
                email: registerDto.email.toLowerCase(),
                password_hash: hashedPassword,
                name: registerDto.name,
                phone: registerDto.phone,
                role: registerDto.role || 'user',
                is_active: false, // User must be approved by admin before login
            },
        });
        const { password_hash, ...result } = user;

        // Return user data without token - user needs admin approval first
        return {
            user: result,
            message: 'Registration successful! Your account is pending admin approval.',
        };
    }
}
