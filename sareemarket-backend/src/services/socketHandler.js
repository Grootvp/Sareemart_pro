const logger = require('../utils/logger');
const { User, LiveStream, Chat, Notification } = require('../models');

module.exports = (io) => {
  // Store connected users
  const connectedUsers = new Map();

  io.on('connection', (socket) => {
    logger.info(`Socket connected: ${socket.id}`);

    // Authenticate socket
    socket.on('authenticate', async (token) => {
      try {
        const jwt = require('jsonwebtoken');
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(decoded.id);

        if (user) {
          socket.userId = user._id.toString();
          socket.user = user;
          connectedUsers.set(socket.userId, socket.id);

          // Join user's room for notifications
          socket.join(`user_${socket.userId}`);

          socket.emit('authenticated', { success: true });
          logger.info(`Socket authenticated: ${socket.id} for user ${socket.userId}`);
        }
      } catch (error) {
        socket.emit('authenticated', { success: false, error: 'Invalid token' });
      }
    });

    // Join live stream
    socket.on('join_stream', async (streamId) => {
      try {
        const stream = await LiveStream.findById(streamId);
        if (!stream || stream.status !== 'live') {
          socket.emit('error', { message: 'Stream not found or not live' });
          return;
        }

        socket.streamId = streamId;
        socket.join(`stream_${streamId}`);

        // Add viewer to stream
        await stream.addViewer(socket.id, socket.userId);

        // Notify others
        socket.to(`stream_${streamId}`).emit('viewer_joined', {
          viewerCount: stream.viewers.current + 1
        });

        socket.emit('joined_stream', {
          streamId,
          viewerCount: stream.viewers.current + 1,
          messages: stream.chatMessages.slice(-50) // Last 50 messages
        });
      } catch (error) {
        logger.error(`Join stream error: ${error.message}`);
        socket.emit('error', { message: error.message });
      }
    });

    // Leave live stream
    socket.on('leave_stream', async () => {
      try {
        if (socket.streamId) {
          const stream = await LiveStream.findById(socket.streamId);
          if (stream) {
            await stream.removeViewer(socket.id);

            socket.to(`stream_${socket.streamId}`).emit('viewer_left', {
              viewerCount: stream.viewers.current - 1
            });
          }

          socket.leave(`stream_${socket.streamId}`);
          socket.streamId = null;
        }
      } catch (error) {
        logger.error(`Leave stream error: ${error.message}`);
      }
    });

    // Send chat message in stream
    socket.on('stream_message', async (data) => {
      try {
        if (!socket.streamId) {
          socket.emit('error', { message: 'Not in a stream' });
          return;
        }

        const stream = await LiveStream.findById(socket.streamId);
        if (!stream) return;

        // Check slow mode
        if (stream.chatSlowMode.enabled && socket.userId) {
          const lastMessage = stream.chatMessages
            .filter(m => m.user?.toString() === socket.userId)
            .pop();
          
          if (lastMessage) {
            const timeDiff = (Date.now() - lastMessage.createdAt) / 1000;
            if (timeDiff < stream.chatSlowMode.delay) {
              socket.emit('error', { 
                message: `Please wait ${Math.ceil(stream.chatSlowMode.delay - timeDiff)} seconds` 
              });
              return;
            }
          }
        }

        const message = await stream.addChatMessage(
          socket.userId || null,
          data.message,
          data.type || 'text'
        );

        await message.populate('user', 'name avatar');

        io.to(`stream_${socket.streamId}`).emit('new_message', message);
      } catch (error) {
        logger.error(`Stream message error: ${error.message}`);
        socket.emit('error', { message: error.message });
      }
    });

    // Join chat room
    socket.on('join_chat', async (chatId) => {
      try {
        const chat = await Chat.findById(chatId);
        if (!chat) {
          socket.emit('error', { message: 'Chat not found' });
          return;
        }

        // Check if user is participant
        const isParticipant = chat.participants.some(
          p => p.user.toString() === socket.userId
        );

        if (!isParticipant && chat.type !== 'customer_support') {
          socket.emit('error', { message: 'Not authorized to join this chat' });
          return;
        }

        socket.chatId = chatId;
        socket.join(`chat_${chatId}`);

        socket.emit('joined_chat', { chatId });
      } catch (error) {
        logger.error(`Join chat error: ${error.message}`);
        socket.emit('error', { message: error.message });
      }
    });

    // Send chat message
    socket.on('chat_message', async (data) => {
      try {
        if (!socket.chatId) {
          socket.emit('error', { message: 'Not in a chat' });
          return;
        }

        const chat = await Chat.findById(socket.chatId);
        if (!chat) return;

        const message = await chat.addMessage(
          socket.userId,
          data.content,
          data.type || 'text',
          data.attachments || []
        );

        await message.populate('sender', 'name avatar');

        io.to(`chat_${socket.chatId}`).emit('new_message', message);

        // Send notification to other participants
        chat.participants.forEach(async (participant) => {
          if (participant.user.toString() !== socket.userId) {
            await Notification.createNotification({
              user: participant.user,
              type: 'chat',
              title: 'New Message',
              message: `You have a new message from ${socket.user.name}`,
              data: { chatId: socket.chatId },
              actionUrl: `/chats/${socket.chatId}`
            });
          }
        });
      } catch (error) {
        logger.error(`Chat message error: ${error.message}`);
        socket.emit('error', { message: error.message });
      }
    });

    // Typing indicator
    socket.on('typing', (data) => {
      if (socket.chatId) {
        socket.to(`chat_${socket.chatId}`).emit('user_typing', {
          userId: socket.userId,
          userName: socket.user?.name
        });
      }
    });

    // Stop typing
    socket.on('stop_typing', () => {
      if (socket.chatId) {
        socket.to(`chat_${socket.chatId}`).emit('user_stopped_typing', {
          userId: socket.userId
        });
      }
    });

    // Handle disconnection
    socket.on('disconnect', async () => {
      logger.info(`Socket disconnected: ${socket.id}`);

      // Leave stream if in one
      if (socket.streamId) {
        try {
          const stream = await LiveStream.findById(socket.streamId);
          if (stream) {
            await stream.removeViewer(socket.id);
            socket.to(`stream_${socket.streamId}`).emit('viewer_left', {
              viewerCount: stream.viewers.current
            });
          }
        } catch (error) {
          logger.error(`Disconnect stream error: ${error.message}`);
        }
      }

      // Remove from connected users
      if (socket.userId) {
        connectedUsers.delete(socket.userId);
      }
    });
  });

  // Make io accessible globally for notifications
  global.io = io;
};
