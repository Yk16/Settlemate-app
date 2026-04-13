import { Server, Socket } from 'socket.io';
import { Server as HttpServer } from 'http';
import jwt from 'jsonwebtoken';
import { config } from '../../config';
import prisma from '../../shared/database/prisma';

interface JWTPayload {
    userId: string;
    role: string;
    email?: string;
    phone?: string;
}

export const setupSocketIO = (httpServer: HttpServer) => {
    const io = new Server(httpServer, {
        cors: {
            origin: process.env.CORS_ORIGIN || '*',
            methods: ['GET', 'POST'],
        },
    });

    // Authentication middleware
    io.use((socket, next) => {
        const token = socket.handshake.auth.token || socket.handshake.headers['authorization']?.replace('Bearer ', '');

        if (!token) {
            return next(new Error('Authentication error: Token missing'));
        }

        try {
            const decoded = jwt.verify(token, config.jwt.accessSecret) as JWTPayload;
            socket.data.user = decoded;
            next();
        } catch (error) {
            next(new Error('Authentication error: Invalid or expired token'));
        }
    });

    io.on('connection', (socket: Socket) => {
        const userId = socket.data.user.userId;
        console.log(`[Socket.io] User connected: ${userId}`);

        // Join a specific chat room
        socket.on('join_room', async (roomId: string) => {
            // Verify room exists or user is authorized to join the room
            // Simple validation: roomId should ideally contain the userIds (e.g. "chat-user1-user2")
            if (!roomId.includes(userId) && !roomId.startsWith('room-')) {
                socket.emit('error', { message: 'Unauthorized to join this room' });
                return;
            }

            socket.join(roomId);
            console.log(`[Socket.io] User ${userId} joined room ${roomId}`);
            socket.emit('room_joined', { roomId });
        });

        // Send a message
        socket.on('send_message', async (data: { roomId: string; content: string }) => {
            const { roomId, content } = data;

            try {
                if (!roomId || !content) {
                    return socket.emit('error', { message: 'Invalid message payload' });
                }

                // 1. Save to DB
                // TODO: Ensure the recipient actually exists, or limit sending if they blocked
                const message = await prisma.message.create({
                    data: {
                        senderId: userId,
                        roomId,
                        content,
                    },
                    include: {
                        sender: {
                            select: {
                                id: true,
                                firstName: true,
                                lastName: true,
                                avatar: true,
                            },
                        },
                    },
                });

                // 2. Broadcast to room (including sender to confirm delivery)
                io.to(roomId).emit('receive_message', message);
            } catch (error) {
                console.error(`[Socket.io] Error sending message:`, error);
                socket.emit('error', { message: 'Failed to send message' });
            }
        });

        // Mark message as read
        socket.on('mark_read', async (messageId: string) => {
            try {
                const message = await prisma.message.update({
                    where: { id: messageId },
                    data: { isRead: true },
                });
                // Optional: broadcast read receipt
                io.to(message.roomId).emit('message_read', { messageId });
            } catch (error) {
                console.error(`[Socket.io] Error marking message read:`, error);
            }
        });

        socket.on('disconnect', () => {
            console.log(`[Socket.io] User disconnected: ${userId}`);
        });
    });

    return io;
};
