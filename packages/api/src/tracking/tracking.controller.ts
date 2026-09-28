import {
    Controller,
    Get,
    Post,
    Body,
    Param,
    UseGuards,
    Request,
    ForbiddenException,
    NotFoundException,
    Sse,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Observable } from 'rxjs';
import { TrackingService } from './tracking.service';
import { UpdateLocationDto } from './dto/update-location.dto';

@Controller('api/tracking')
@UseGuards(AuthGuard('jwt'))
export class TrackingController {
    constructor(private readonly trackingService: TrackingService) {}

    @Sse('stream/:serviceRequestId')
    streamHelperLocation(
        @Param('serviceRequestId') serviceRequestId: string,
        @Request() req,
    ): Observable<MessageEvent> {
        return this.trackingService.getLocationStream(serviceRequestId);
    }

    @Post('location')
    async updateLocation(@Body() updateLocationDto: UpdateLocationDto, @Request() req) {
        if (req.user.role !== 'helper') {
            throw new ForbiddenException('Only helpers can update location');
        }

        return this.trackingService.updateHelperLocation(req.user.userId, updateLocationDto);
    }

    @Post('start-journey/:serviceRequestId')
    async startJourney(@Param('serviceRequestId') serviceRequestId: string, @Request() req) {
        if (req.user.role !== 'helper') {
            throw new ForbiddenException('Only helpers can start a journey');
        }

        try {
            return await this.trackingService.startJourney(serviceRequestId, req.user.userId);
        } catch (error) {
            if (error.message === 'Service request not found') {
                throw new NotFoundException(error.message);
            }
            throw new ForbiddenException(error.message);
        }
    }

    @Post('arrived/:serviceRequestId')
    async markArrived(@Param('serviceRequestId') serviceRequestId: string, @Request() req) {
        if (req.user.role !== 'helper') {
            throw new ForbiddenException('Only helpers can mark arrival');
        }

        try {
            return await this.trackingService.markArrived(serviceRequestId, req.user.userId);
        } catch (error) {
            if (error.message === 'Service request not found') {
                throw new NotFoundException(error.message);
            }
            throw new ForbiddenException(error.message);
        }
    }

    @Get('request/:serviceRequestId')
    async getTrackingDetails(@Param('serviceRequestId') serviceRequestId: string, @Request() req) {
        try {
            return await this.trackingService.getTrackingDetails(serviceRequestId, req.user.userId);
        } catch (error) {
            if (error.message === 'Service request not found') {
                throw new NotFoundException(error.message);
            }
            throw new ForbiddenException(error.message);
        }
    }

    @Get('assignments')
    async getHelperAssignments(@Request() req) {
        if (req.user.role !== 'helper') {
            throw new ForbiddenException('Only helpers can access assignments');
        }

        return this.trackingService.getHelperAssignments(req.user.userId);
    }
}
