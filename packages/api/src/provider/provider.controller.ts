import { Controller, Get, Post, Body, UseGuards, Request } from '@nestjs/common';
import { ProviderService } from './provider.service';
import { AuthGuard } from '@nestjs/passport';

@Controller('provider')
@UseGuards(AuthGuard('jwt'))
export class ProviderController {
    constructor(private providerService: ProviderService) { }

    @Post('service-persons')
    async addServicePerson(@Request() req, @Body() body: any) {
        if (req.user.role !== 'provider') {
            throw new Error('Unauthorized');
        }
        return this.providerService.createServicePerson(req.user.userId, body);
    }

    @Get('service-persons')
    async getServicePersons(@Request() req) {
        if (req.user.role !== 'provider') {
            throw new Error('Unauthorized');
        }
        return this.providerService.getServicePersons(req.user.userId);
    }
}
