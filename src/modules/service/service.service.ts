import prisma from '../../shared/database/prisma';
import { NotFoundError, ForbiddenError } from '../../shared/errors';
import { CreateListingInput, BookServiceInput } from './service.schema';

export class MarketplaceService {
    async createListing(providerId: string, input: CreateListingInput) {
        const listing = await prisma.serviceProvider.create({
            data: {
                providerId,
                type: input.type,
                title: input.title,
                description: input.description,
                price: input.price,
                pricingModel: input.pricingModel,
                images: input.images ? JSON.stringify(input.images) : '[]',
            },
        });
        return {
            ...listing,
            images: JSON.parse(listing.images),
        };
    }

    async getListings(type?: string) {
        const where = type ? { type } : {};
        const listings = await prisma.serviceProvider.findMany({
            where,
            include: {
                provider: {
                    select: { id: true, firstName: true, email: true },
                },
            },
            orderBy: { createdAt: 'desc' },
        });

        return listings.map(listing => ({
            ...listing,
            images: JSON.parse(listing.images),
        }));
    }

    async bookService(userId: string, input: BookServiceInput) {
        const listing = await prisma.serviceProvider.findUnique({
            where: { id: input.listingId },
        });

        if (!listing) {
            throw new NotFoundError('Service listing not found');
        }

        if (listing.providerId === userId) {
            throw new ForbiddenError('You cannot book your own service');
        }

        const booking = await prisma.serviceBooking.create({
            data: {
                userId,
                listingId: input.listingId,
                status: 'REQUESTED',
                startDate: input.startDate ? new Date(input.startDate) : null,
                endDate: input.endDate ? new Date(input.endDate) : null,
                totalAmount: input.totalAmount,
            },
        });

        return booking;
    }

    // Additional methods like "updateBookingStatus" can be added similarly
}

export const marketplaceService = new MarketplaceService();