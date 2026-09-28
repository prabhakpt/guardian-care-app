import { Injectable } from '@nestjs/common';
import { Subject, Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateLocationDto } from './dto/update-location.dto';

interface LocationEvent {
    type: 'location' | 'status';
    data: any;
}

@Injectable()
export class TrackingService {
    private locationSubjects: Map<string, Subject<LocationEvent>> = new Map();

    constructor(private prisma: PrismaService) {}

    async updateHelperLocation(helperId: string, locationData: UpdateLocationDto) {
        const location = await this.prisma.helperLocation.create({
            data: {
                helper_id: helperId,
                service_request_id: locationData.serviceRequestId || null,
                latitude: locationData.latitude,
                longitude: locationData.longitude,
                heading: locationData.heading,
                speed: locationData.speed,
                accuracy: locationData.accuracy,
            },
        });

        await this.prisma.servicePerson.update({
            where: { id: helperId },
            data: {
                current_latitude: locationData.latitude,
                current_longitude: locationData.longitude,
                last_location_update: new Date(),
            },
        });

        if (locationData.serviceRequestId) {
            const serviceRequest = await this.prisma.serviceRequest.findUnique({
                where: { id: locationData.serviceRequestId },
                include: { user: true },
            });

            if (serviceRequest?.user) {
                const eta = this.calculateETA(
                    locationData.latitude,
                    locationData.longitude,
                    serviceRequest.user.latitude || 0,
                    serviceRequest.user.longitude || 0,
                    locationData.speed,
                );

                this.broadcastLocation(locationData.serviceRequestId, {
                    latitude: locationData.latitude,
                    longitude: locationData.longitude,
                    heading: locationData.heading,
                    speed: locationData.speed,
                    timestamp: location.timestamp.toISOString(),
                    eta,
                });
            }
        }

        return location;
    }

    getLocationStream(serviceRequestId: string): Observable<MessageEvent> {
        if (!this.locationSubjects.has(serviceRequestId)) {
            this.locationSubjects.set(serviceRequestId, new Subject<LocationEvent>());
        }

        return this.locationSubjects.get(serviceRequestId)!.pipe(
            map((event) => ({
                data: JSON.stringify(event),
            } as MessageEvent)),
        );
    }

    private broadcastLocation(serviceRequestId: string, locationData: any) {
        const subject = this.locationSubjects.get(serviceRequestId);
        if (subject) {
            subject.next({
                type: 'location',
                data: locationData,
            });
        }
    }

    broadcastStatusUpdate(serviceRequestId: string, status: string) {
        const subject = this.locationSubjects.get(serviceRequestId);
        if (subject) {
            subject.next({
                type: 'status',
                data: { status },
            });
        }
    }

    removeStream(serviceRequestId: string) {
        const subject = this.locationSubjects.get(serviceRequestId);
        if (subject) {
            subject.complete();
            this.locationSubjects.delete(serviceRequestId);
        }
    }

    async startJourney(serviceRequestId: string, helperId: string) {
        const serviceRequest = await this.prisma.serviceRequest.findUnique({
            where: { id: serviceRequestId },
        });

        if (!serviceRequest) {
            throw new Error('Service request not found');
        }

        if (serviceRequest.assigned_helper_id !== helperId) {
            throw new Error('You are not assigned to this service request');
        }

        const updated = await this.prisma.serviceRequest.update({
            where: { id: serviceRequestId },
            data: {
                status: 'helper_on_way',
                helper_started_at: new Date(),
            },
            include: {
                user: true,
                service: true,
                assigned_helper: true,
            },
        });

        this.broadcastStatusUpdate(serviceRequestId, 'helper_on_way');

        return updated;
    }

    async markArrived(serviceRequestId: string, helperId: string) {
        const serviceRequest = await this.prisma.serviceRequest.findUnique({
            where: { id: serviceRequestId },
        });

        if (!serviceRequest) {
            throw new Error('Service request not found');
        }

        if (serviceRequest.assigned_helper_id !== helperId) {
            throw new Error('You are not assigned to this service request');
        }

        const updated = await this.prisma.serviceRequest.update({
            where: { id: serviceRequestId },
            data: {
                status: 'in_progress',
                helper_arrived_at: new Date(),
            },
        });

        this.broadcastStatusUpdate(serviceRequestId, 'in_progress');
        this.removeStream(serviceRequestId);

        return updated;
    }

    async getTrackingDetails(serviceRequestId: string, userId: string) {
        const serviceRequest = await this.prisma.serviceRequest.findUnique({
            where: { id: serviceRequestId },
            include: {
                user: {
                    select: {
                        id: true,
                        name: true,
                        phone: true,
                        address: true,
                        latitude: true,
                        longitude: true,
                    },
                },
                service: true,
                assigned_helper: {
                    select: {
                        id: true,
                        first_name: true,
                        last_name: true,
                        photo_url: true,
                        contact_number: true,
                        rating: true,
                        current_latitude: true,
                        current_longitude: true,
                        last_location_update: true,
                    },
                },
            },
        });

        if (!serviceRequest) {
            throw new Error('Service request not found');
        }

        if (serviceRequest.user_id !== userId && serviceRequest.assigned_helper_id !== userId) {
            throw new Error('You do not have access to this service request');
        }

        let eta = null;
        if (
            serviceRequest.assigned_helper?.current_latitude &&
            serviceRequest.assigned_helper?.current_longitude &&
            serviceRequest.user?.latitude &&
            serviceRequest.user?.longitude
        ) {
            eta = this.calculateETA(
                serviceRequest.assigned_helper.current_latitude,
                serviceRequest.assigned_helper.current_longitude,
                serviceRequest.user.latitude,
                serviceRequest.user.longitude,
            );
        }

        return {
            serviceRequest: {
                id: serviceRequest.id,
                status: serviceRequest.status,
                helper_started_at: serviceRequest.helper_started_at,
                helper_arrived_at: serviceRequest.helper_arrived_at,
                service: serviceRequest.service,
            },
            helper: serviceRequest.assigned_helper
                ? {
                      id: serviceRequest.assigned_helper.id,
                      first_name: serviceRequest.assigned_helper.first_name,
                      last_name: serviceRequest.assigned_helper.last_name,
                      photo_url: serviceRequest.assigned_helper.photo_url,
                      contact_number: serviceRequest.assigned_helper.contact_number,
                      rating: serviceRequest.assigned_helper.rating,
                  }
                : null,
            userLocation: {
                latitude: serviceRequest.user.latitude,
                longitude: serviceRequest.user.longitude,
                address: serviceRequest.user.address,
            },
            helperLocation: serviceRequest.assigned_helper?.current_latitude
                ? {
                      latitude: serviceRequest.assigned_helper.current_latitude,
                      longitude: serviceRequest.assigned_helper.current_longitude,
                      timestamp: serviceRequest.assigned_helper.last_location_update?.toISOString(),
                  }
                : null,
            eta,
        };
    }

    async getHelperAssignments(helperId: string) {
        return this.prisma.serviceRequest.findMany({
            where: {
                assigned_helper_id: helperId,
                status: {
                    in: ['assigned', 'helper_on_way', 'in_progress'],
                },
            },
            include: {
                user: {
                    select: {
                        id: true,
                        name: true,
                        phone: true,
                        address: true,
                        latitude: true,
                        longitude: true,
                    },
                },
                service: true,
            },
            orderBy: {
                start_date: 'asc',
            },
        });
    }

    calculateETA(
        helperLat: number,
        helperLng: number,
        userLat: number,
        userLng: number,
        currentSpeed?: number,
    ): { distanceKm: number; etaMinutes: number } {
        const R = 6371;
        const dLat = this.toRad(userLat - helperLat);
        const dLng = this.toRad(userLng - helperLng);
        const a =
            Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(this.toRad(helperLat)) *
                Math.cos(this.toRad(userLat)) *
                Math.sin(dLng / 2) *
                Math.sin(dLng / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        const distanceKm = R * c;

        const speedKmh = currentSpeed ? currentSpeed * 3.6 : 30;
        const etaMinutes = (distanceKm / speedKmh) * 60;

        return {
            distanceKm: Math.round(distanceKm * 10) / 10,
            etaMinutes: Math.round(etaMinutes),
        };
    }

    private toRad(deg: number): number {
        return deg * (Math.PI / 180);
    }
}
