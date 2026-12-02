const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Trip = require('../models/Trip');
const ChatMessage = require('../models/ChatMessage');

const onlineUsersMap = new Map();
const tripRoomPresence = new Map();

const verifyTripMember = async (tripId, userId) => {
  const trip = await Trip.findById(tripId).select('createdBy joinedTravellers');
  if (!trip) return false;
  const isCreator = trip.createdBy.toString() === userId.toString();
  const isJoined = trip.joinedTravellers.some((id) => id.toString() === userId.toString());
  return isCreator || isJoined;
};

const initSocket = (io) => {
  io.use(async (socket, next) => {
    try {
      const token =
        socket.handshake.auth?.token ||
        socket.handshake.headers?.authorization?.replace('Bearer ', '');

      if (!token) {
        return next(new Error('Authentication error: Token required'));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id).select('_id username profileImage role');
      if (!user) {
        return next(new Error('Authentication error: User not found'));
      }

      socket.user = {
        _id: user._id.toString(),
        username: user.username,
        profileImage: user.profileImage,
      };
      next();
    } catch (err) {
      next(new Error('Authentication error: Invalid token'));
    }
  });

  io.on('connection', async (socket) => {
    const userId = socket.user._id;
    socket.join(`user:${userId}`);

    if (!onlineUsersMap.has(userId)) {
      onlineUsersMap.set(userId, new Set());
      await User.findByIdAndUpdate(userId, { isOnline: true });
      io.emit('user:online', { userId, username: socket.user.username });
    }
    onlineUsersMap.get(userId).add(socket.id);

    io.emit('users:online', Array.from(onlineUsersMap.keys()));

    socket.on('trip:join', async ({ tripId }) => {
      if (!tripId) return;
      const authorized = await verifyTripMember(tripId, userId);
      if (!authorized) {
        return socket.emit('error:socket', {
          message: 'Access denied: Only trip creators and joined travellers can join this chat room.',
        });
      }

      const roomName = `trip:${tripId}`;
      socket.join(roomName);

      if (!tripRoomPresence.has(tripId)) {
        tripRoomPresence.set(tripId, new Map());
      }
      tripRoomPresence.get(tripId).set(userId, socket.user);

      io.to(roomName).emit('trip:room_users', {
        tripId,
        onlineMembers: Array.from(tripRoomPresence.get(tripId).values()),
      });
    });

    socket.on('trip:leave', ({ tripId }) => {
      if (!tripId) return;
      const roomName = `trip:${tripId}`;
      socket.leave(roomName);

      if (tripRoomPresence.has(tripId)) {
        tripRoomPresence.get(tripId).delete(userId);
        io.to(roomName).emit('trip:room_users', {
          tripId,
          onlineMembers: Array.from(tripRoomPresence.get(tripId).values()),
        });
      }
    });

    socket.on('chat:send', async ({ tripId, message }) => {
      try {
        if (!tripId || !message || !message.trim()) return;
        const authorized = await verifyTripMember(tripId, userId);
        if (!authorized) {
          return socket.emit('error:socket', {
            message: 'Unauthorized: Cannot send messages to this trip room.',
          });
        }

        const savedMessage = await ChatMessage.create({
          tripId,
          senderId: userId,
          message: message.trim(),
        });

        const populated = await savedMessage.populate('senderId', 'username profileImage');
        io.to(`trip:${tripId}`).emit('chat:receive', populated);
      } catch (err) {
        socket.emit('error:socket', { message: 'Failed to send message' });
      }
    });

    socket.on('typing:start', ({ tripId }) => {
      if (!tripId) return;
      socket.to(`trip:${tripId}`).emit('typing:start', {
        tripId,
        userId,
        username: socket.user.username,
      });
    });

    socket.on('typing:stop', ({ tripId }) => {
      if (!tripId) return;
      socket.to(`trip:${tripId}`).emit('typing:stop', {
        tripId,
        userId,
        username: socket.user.username,
      });
    });

    socket.on('disconnect', async () => {
      const sockets = onlineUsersMap.get(userId);
      if (sockets) {
        sockets.delete(socket.id);
        if (sockets.size === 0) {
          onlineUsersMap.delete(userId);
          await User.findByIdAndUpdate(userId, { isOnline: false, lastSeen: new Date() });
          io.emit('user:offline', { userId, username: socket.user.username });
          io.emit('users:online', Array.from(onlineUsersMap.keys()));

          tripRoomPresence.forEach((membersMap, tripId) => {
            if (membersMap.has(userId)) {
              membersMap.delete(userId);
              io.to(`trip:${tripId}`).emit('trip:room_users', {
                tripId,
                onlineMembers: Array.from(membersMap.values()),
              });
            }
          });
        }
      }
    });
  });
};

module.exports = initSocket;
