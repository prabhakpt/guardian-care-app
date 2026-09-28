import { Controller, Get, Post, Body, Param, UseGuards, Request, Query } from '@nestjs/common';
import { AdminService } from './admin.service';
import { AuthGuard } from '@nestjs/passport';

@Controller('admin')
@UseGuards(AuthGuard('jwt'))
export class AdminController {
    constructor(private adminService: AdminService) { }

    @Get('dashboard')
    async getDashboard(@Request() req) {
        // Verify user is admin
        if (req.user.role !== 'admin') {
            throw new Error('Unauthorized');
        }
        return this.adminService.getDashboardStats();
    }

    @Get('users')
    async getUsers(@Request() req, @Query('status') status?: 'all' | 'pending' | 'active') {
        // Verify user is admin
        if (req.user.role !== 'admin') {
            throw new Error('Unauthorized');
        }
        return this.adminService.getAllUsers(status);
    }

    @Post('users/:id/accept')
    async acceptUser(@Param('id') id: string, @Request() req) {
        // Verify user is admin
        if (req.user.role !== 'admin') {
            throw new Error('Unauthorized');
        }
        return this.adminService.acceptUser(id);
    }

    @Post('users/:id/reject')
    async rejectUser(@Param('id') id: string, @Body() body: { reason: string }, @Request() req) {
        // Verify user is admin
        if (req.user.role !== 'admin') {
            throw new Error('Unauthorized');
        }
        return this.adminService.rejectUser(id, body.reason);
    }
}
