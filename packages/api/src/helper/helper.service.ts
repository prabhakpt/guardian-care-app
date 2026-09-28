import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class HelperService {
    constructor(private prisma: PrismaService) {}

    async getStats(helperId: string) {
        const [servicesCount, reviews] = await Promise.all([
            this.prisma.serviceRequest.count({
                where: { assigned_helper_id: helperId, status: 'completed' },
            }),
            this.prisma.review.findMany({
                where: { service_person_id: helperId },
            }),
        ]);

        const helper = await this.prisma.servicePerson.findUnique({
            where: { id: helperId },
            select: { total_earnings_cents: true, rating: true },
        });

        return {
            totalServices: servicesCount,
            totalEarnings: helper?.total_earnings_cents || 0,
            totalReviews: reviews.length,
            averageRating: helper?.rating || 5.0,
        };
    }

    async getRecentReviews(helperId: string) {
        return this.prisma.review.findMany({
            where: { service_person_id: helperId },
            include: {
                user: {
                    select: { id: true, name: true, avatar_url: true },
                },
                service_request: {
                    include: {
                        service: {
                            select: { id: true, title: true },
                        },
                    },
                },
            },
            orderBy: { created_at: 'desc' },
        });
    }

    async getProfile(helperId: string) {
        return this.prisma.servicePerson.findUnique({
            where: { id: helperId },
            select: {
                id: true,
                first_name: true,
                last_name: true,
                email: true,
                contact_number: true,
                address: true,
                city: true,
                state: true,
                pincode: true,
                service_types: true,
                rating: true,
                is_active: true,
                photo_url: true,
                total_earnings_cents: true,
            },
        });
    }

    async updateProfile(helperId: string, data: any) {
        const updateData: any = {};

        if (data.first_name) updateData.first_name = data.first_name;
        if (data.last_name) updateData.last_name = data.last_name;
        if (data.contact_number) updateData.contact_number = data.contact_number;
        if (data.address !== undefined) updateData.address = data.address;
        if (data.city) updateData.city = data.city;
        if (data.state) updateData.state = data.state;
        if (data.pincode) updateData.pincode = data.pincode;
        if (data.is_active !== undefined) updateData.is_active = data.is_active;

        return this.prisma.servicePerson.update({
            where: { id: helperId },
            data: updateData,
        });
    }

    async getServiceHistory(helperId: string, status?: string) {
        const whereClause: any = {
            assigned_helper_id: helperId,
        };

        if (status === 'completed') {
            whereClause.status = 'completed';
        } else if (status === 'cancelled') {
            whereClause.status = 'cancelled';
        } else {
            whereClause.status = { in: ['completed', 'cancelled'] };
        }

        return this.prisma.serviceRequest.findMany({
            where: whereClause,
            include: {
                user: {
                    select: {
                        id: true,
                        name: true,
                        address: true,
                    },
                },
                service: {
                    select: {
                        id: true,
                        title: true,
                        short_description: true,
                    },
                },
                review: {
                    select: {
                        id: true,
                        rating: true,
                        comment: true,
                    },
                },
            },
            orderBy: { start_date: 'desc' },
        });
    }

    async getEarnings(helperId: string) {
        const helper = await this.prisma.servicePerson.findUnique({
            where: { id: helperId },
            select: { total_earnings_cents: true },
        });

        const completedServices = await this.prisma.serviceRequest.findMany({
            where: {
                assigned_helper_id: helperId,
                status: 'completed',
            },
            select: {
                id: true,
                start_date: true,
            },
            orderBy: { start_date: 'desc' },
        });

        const now = new Date();
        const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
        const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0);

        const thisMonthServices = completedServices.filter(
            (s) => new Date(s.start_date) >= thisMonthStart,
        ).length;

        const lastMonthServices = completedServices.filter((s) => {
            const date = new Date(s.start_date);
            return date >= lastMonthStart && date <= lastMonthEnd;
        }).length;

        const totalEarnings = helper?.total_earnings_cents || 0;
        const totalServices = completedServices.length;
        const averagePerService = totalServices > 0 ? Math.round(totalEarnings / totalServices) : 0;

        const thisMonthEarnings = thisMonthServices * averagePerService;
        const lastMonthEarnings = lastMonthServices * averagePerService;

        const monthlyBreakdown = [];
        for (let i = 3; i >= 0; i--) {
            const monthStart = new Date(now.getFullYear(), now.getMonth() - i, 1);
            const monthEnd = new Date(now.getFullYear(), now.getMonth() - i + 1, 0);
            const monthName = monthStart.toLocaleString('default', { month: 'short' });

            const servicesInMonth = completedServices.filter((s) => {
                const date = new Date(s.start_date);
                return date >= monthStart && date <= monthEnd;
            }).length;

            monthlyBreakdown.push({
                month: monthName,
                earnings: servicesInMonth * averagePerService,
                services: servicesInMonth,
            });
        }

        return {
            totalEarnings,
            totalServices,
            averagePerService,
            thisMonthEarnings,
            lastMonthEarnings,
            monthlyBreakdown,
            recentPayments: [],
        };
    }
}
