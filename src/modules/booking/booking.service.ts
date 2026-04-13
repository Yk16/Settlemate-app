import prisma from '../../shared/database/prisma';
import { NotFoundError, ForbiddenError, ConflictError } from '../../shared/errors';
import { UserRole } from '../../shared/types/enums';

export class BookingService {
    /**
     * User requests to book a house
     */
    async createBooking(userId: string, data: { houseId: string; message?: string; checkInDate?: string }) {
        const { houseId, message, checkInDate } = data;

        // Check if house exists and is available
        const house = await prisma.house.findUnique({
            where: { id: houseId },
        });

        if (!house) {
            throw new NotFoundError('House not found');
        }

        if (house.status !== 'AVAILABLE') {
            throw new ConflictError('House is currently not available for booking');
        }

        if (house.ownerId === userId) {
            throw new ConflictError('You cannot book your own house');
        }

        // Check if user already requested this house
        const existingBooking = await prisma.booking.findFirst({
            where: { houseId, userId, status: 'REQUESTED' }
        });

        if (existingBooking) {
            throw new ConflictError('You already have a pending booking request for this house');
        }

        const booking = await prisma.booking.create({
            data: {
                houseId,
                userId,
                status: 'REQUESTED',
                message,
                checkInDate: checkInDate ? new Date(checkInDate) : undefined,
            },
            include: {
                house: {
                    select: { title: true, addressLine1: true, rent: true }
                },
                user: {
                    select: { firstName: true, lastName: true, email: true, phone: true }
                }
            }
        });

        // Increase inquiry count
        await prisma.house.update({
            where: { id: houseId },
            data: { inquiryCount: { increment: 1 } }
        });

        return booking;
    }

    /**
     * Owner accepts or rejects booking, OR user cancels booking
     */
    async updateBookingStatus(bookingId: string, userId: string, userRole: string, status: 'ACCEPTED' | 'REJECTED' | 'CANCELLED') {
        const booking = await prisma.booking.findUnique({
            where: { id: bookingId },
            include: { house: true }
        });

        if (!booking) {
            throw new NotFoundError('Booking not found');
        }

        // Handle Tenant logic (can only cancel their own requested bookings)
        if (status === 'CANCELLED') {
            if (booking.userId !== userId) {
                throw new ForbiddenError('You can only cancel your own bookings');
            }
            if (booking.status !== 'REQUESTED') {
                throw new ConflictError(`Cannot cancel booking with status ${booking.status}`);
            }
        } 
        // Handle Owner logic (can only accept/reject bookings for their houses)
        else if (status === 'ACCEPTED' || status === 'REJECTED') {
            if (booking.house.ownerId !== userId) {
                throw new ForbiddenError('You can only accept or reject bookings for your own properties');
            }
            if (booking.status !== 'REQUESTED') {
                throw new ConflictError(`Cannot ${status.toLowerCase()} booking with status ${booking.status}`);
            }
        }

        const updatedBooking = await prisma.booking.update({
            where: { id: bookingId },
            data: { status }
        });

        // If accepted, change the house status to RENTED?
        // Depends on the business logic, usually it's only RENTED after agreement/payment, but we'll do it here for now
        /*
        if (status === 'ACCEPTED') {
            await prisma.house.update({
                where: { id: booking.houseId },
                data: { status: 'RENTED' }
            });
        }
        */

        return updatedBooking;
    }

    /**
     * Get booking requests for a user (tenant)
     */
    async getUserBookings(userId: string) {
        return prisma.booking.findMany({
            where: { userId },
            include: {
                house: {
                    select: { id: true, title: true, images: true, rent: true, addressLine1: true, city: true, owner: { select: { firstName: true, lastName: true }}}
                }
            },
            orderBy: { createdAt: 'desc' }
        });
    }

    /**
     * Get booking requests for an owner's houses
     */
    async getOwnerBookings(ownerId: string) {
        return prisma.booking.findMany({
            where: { house: { ownerId } },
            include: {
                house: {
                    select: { id: true, title: true, images: true, addressLine1: true, city: true }
                },
                user: {
                    select: { id: true, firstName: true, lastName: true, avatar: true, email: true, phone: true }
                }
            },
            orderBy: { createdAt: 'desc' }
        });
    }
}

export const bookingService = new BookingService();
