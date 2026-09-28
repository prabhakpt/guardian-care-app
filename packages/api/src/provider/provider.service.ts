import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class ProviderService {
    constructor(private prisma: PrismaService) { }

    async createServicePerson(providerId: string, data: any) {
        const { password, ...rest } = data;
        let password_hash = null;
        if (password) {
            password_hash = await bcrypt.hash(password, 10);
        }

        return this.prisma.servicePerson.create({
            data: {
                ...rest,
                password_hash,
                provider_id: providerId,
            },
        });
    }

    async getServicePersons(providerId: string) {
        return this.prisma.servicePerson.findMany({
            where: { provider_id: providerId },
            orderBy: { created_at: 'desc' },
        });
    }
}
