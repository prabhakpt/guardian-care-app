import {
    Controller,
    Get,
    Put,
    Body,
    Query,
    UseGuards,
    Request,
    ForbiddenException,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { HelperService } from './helper.service';

@Controller('api/helper')
@UseGuards(AuthGuard('jwt'))
export class HelperController {
    constructor(private readonly helperService: HelperService) {}

    @Get('stats')
    async getStats(@Request() req) {
        if (req.user.role !== 'helper') {
            throw new ForbiddenException('Only caregivers can access this resource');
        }
        return this.helperService.getStats(req.user.userId);
    }

    @Get('reviews')
    async getReviews(@Request() req) {
        if (req.user.role !== 'helper') {
            throw new ForbiddenException('Only caregivers can access this resource');
        }
        return this.helperService.getRecentReviews(req.user.userId);
    }

    @Get('profile')
    async getProfile(@Request() req) {
        if (req.user.role !== 'helper') {
            throw new ForbiddenException('Only caregivers can access this resource');
        }
        return this.helperService.getProfile(req.user.userId);
    }

    @Put('profile')
    async updateProfile(@Request() req, @Body() updateData: any) {
        if (req.user.role !== 'helper') {
            throw new ForbiddenException('Only caregivers can access this resource');
        }
        return this.helperService.updateProfile(req.user.userId, updateData);
    }

    @Get('history')
    async getServiceHistory(@Request() req, @Query('status') status?: string) {
        if (req.user.role !== 'helper') {
            throw new ForbiddenException('Only caregivers can access this resource');
        }
        return this.helperService.getServiceHistory(req.user.userId, status);
    }

    @Get('earnings')
    async getEarnings(@Request() req) {
        if (req.user.role !== 'helper') {
            throw new ForbiddenException('Only caregivers can access this resource');
        }
        return this.helperService.getEarnings(req.user.userId);
    }
}
