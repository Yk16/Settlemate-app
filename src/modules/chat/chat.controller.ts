import { Request, Response } from 'express';
import prisma from '../../shared/database/prisma';
import { asyncHandler, successResponse } from '../../shared/utils/response';

export class ChatController {
    /**
     * GET /api/v1/chat/:roomId
     * Fetch chat history for a specific room
     */
    getChatHistory = asyncHandler(async (req: Request, res: Response) => {
        const { roomId } = req.params;
        const page = parseInt(req.query.page as string) || 1;
        const limit = parseInt(req.query.limit as string) || 50;
        const skip = (page - 1) * limit;

        const messages = await prisma.message.findMany({
            where: { roomId },
            include: {
                sender: {
                    select: { id: true, firstName: true, lastName: true, avatar: true },
                },
            },
            orderBy: { createdAt: 'desc' },
            skip,
            take: limit,
        });

        // Mark messages as read automatically if fetched by the other user
        const userId = req.user!.userId;
        const unreadMessages = messages.filter(
            m => m.senderId !== userId && !m.isRead
        );
        
        if (unreadMessages.length > 0) {
            await prisma.message.updateMany({
                where: { id: { in: unreadMessages.map(m => m.id) } },
                data: { isRead: true },
            });
        }

        successResponse(res, messages);
    });

    /**
     * GET /api/v1/chat/rooms/my
     * List all chat rooms the user is part of
     */
    getMyRooms = asyncHandler(async (req: Request, res: Response) => {
        const userId = req.user!.userId;
        
        // Distinct room IDs where the user has sent or received messages
        const userMessages = await prisma.message.findMany({
            where: {
                OR: [
                    { senderId: userId },
                    { roomId: { contains: userId } },
                ],
            },
            distinct: ['roomId'],
            select: { roomId: true },
            orderBy: { createdAt: 'desc' },
        });

        // Optional: Fetch the latest message for each room
        const roomsWithLatestMsg = await Promise.all(
            userMessages.map(async ({ roomId }) => {
                const latestMsg = await prisma.message.findFirst({
                    where: { roomId },
                    orderBy: { createdAt: 'desc' },
                    include: { sender: { select: { id: true, firstName: true, lastName: true } } },
                });
                return { roomId, latestMessage: latestMsg };
            })
        );

        successResponse(res, roomsWithLatestMsg);
    });
}

export const chatController = new ChatController();