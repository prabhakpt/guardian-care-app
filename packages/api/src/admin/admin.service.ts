import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AdminService {
    constructor(private prisma: PrismaService) { }

    async getDashboardStats() {
        const totalUsers = await this.prisma.user.count({ where: { role: 'user' } });
        const pendingUsers = await this.prisma.user.count({ where: { role: 'user', is_active: false, rejected_reason: null } });
        const activeUsers = await this.prisma.user.count({ where: { role: 'user', is_active: true } });
        const totalProviders = await this.prisma.serviceProvider.count();
        const totalServices = await this.prisma.service.count();

        return {
            stats: {
                totalUsers,
                pendingUsers,
                activeUsers,
                totalProviders,
                totalServices,
            }
        };
    }

    async getAllUsers(status?: 'all' | 'pending' | 'active') {
        const userWhere: any = { role: 'user' };
        const providerWhere: any = {};

        if (status === 'pending') {
            userWhere.is_active = false;
            userWhere.rejected_reason = null;

            providerWhere.is_active = false;
            providerWhere.rejected_reason = null;
        } else if (status === 'active') {
            userWhere.is_active = true;
            providerWhere.is_active = true;
        }

        const users = await this.prisma.user.findMany({
            where: userWhere,
            orderBy: { created_at: 'desc' },
        });

        const providers = await this.prisma.serviceProvider.findMany({
            where: providerWhere,
            orderBy: { created_at: 'desc' },
        });

        // Normalize and merge
        const normalizedUsers = users.map(u => ({ ...u, type: 'user' }));
        const normalizedProviders = providers.map(p => ({
            ...p,
            name: p.company_name, // Map company_name to name for UI consistency
            phone: p.contact_numbers[0] || '', // Map first contact number
            role: 'provider',
            type: 'provider',
            accepted_at: p.approved_at, // Map approved_at to accepted_at
        }));

        return [...normalizedUsers, ...normalizedProviders].sort((a, b) =>
            new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        );
    }

    async acceptUser(id: string) {
        // Try to find user first
        const user = await this.prisma.user.findUnique({ where: { id } });
        if (user) {
            return this.prisma.user.update({
                where: { id },
                data: {
                    is_active: true,
                    accepted_at: new Date(),
                    rejected_reason: null
                }
            });
        }

        // If not user, try provider
        const provider = await this.prisma.serviceProvider.findUnique({ where: { id } });
        if (provider) {
            return this.prisma.serviceProvider.update({
                where: { id },
                data: {
                    is_active: true,
                    approved_at: new Date(),
                    rejected_reason: null
                }
            });
        }

        throw new NotFoundException('User or Provider not found');
    }

    async rejectUser(id: string, reason: string) {
        // Try to find user first
        const user = await this.prisma.user.findUnique({ where: { id } });
        if (user) {
            return this.prisma.user.update({
                where: { id },
                data: {
                    is_active: false,
                    accepted_at: null,
                    rejected_reason: reason
                }
            });
        }

        // If not user, try provider
        const provider = await this.prisma.serviceProvider.findUnique({ where: { id } });
        if (provider) {
            return this.prisma.serviceProvider.update({
                where: { id },
                data: {
                    is_active: false,
                    approved_at: null,
                    rejected_reason: reason
                }
            });
        }

        throw new NotFoundException('User or Provider not found');
    }
}
