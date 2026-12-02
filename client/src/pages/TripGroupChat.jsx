import { useEffect, useRef, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Send, ArrowLeft, Users } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';

export default function TripGroupChat() {
  const { id: tripId } = useParams();
  const { user } = useAuth();
  const { socket } = useSocket();

  const [trip, setTrip] = useState(null);
  const [messages, setMessages] = useState([]);
  const [roomOnline, setRoomOnline] = useState([]);
  const [typingUsers, setTypingUsers] = useState([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const bottomRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  useEffect(() => {
    api
      .get(`/chat/${tripId}`)
      .then((res) => {
        setTrip(res.data.trip);
        setMessages(res.data.messages || []);
      })
      .catch((err) => {
        setError(err.response?.data?.message || 'Access denied to this chat room');
      })
      .finally(() => setLoading(false));
  }, [tripId]);

  useEffect(() => {
    if (!socket || error) return;

    socket.emit('trip:join', { tripId });

    const onReceive = (msg) => {
      if (msg.tripId === tripId) {
        setMessages((prev) => [...prev, msg]);
      }
    };

    const onRoomUsers = (payload) => {
      if (payload.tripId === tripId) {
        setRoomOnline(payload.onlineMembers || []);
      }
    };

    const onTypingStart = ({ tripId: tid, userId, username }) => {
      if (tid === tripId && userId !== user?._id) {
        setTypingUsers((prev) => (prev.includes(username) ? prev : [...prev, username]));
      }
    };

    const onTypingStop = ({ tripId: tid, username }) => {
      if (tid === tripId) {
        setTypingUsers((prev) => prev.filter((u) => u !== username));
      }
    };

    socket.on('chat:receive', onReceive);
    socket.on('trip:room_users', onRoomUsers);
    socket.on('typing:start', onTypingStart);
    socket.on('typing:stop', onTypingStop);

    return () => {
      socket.emit('trip:leave', { tripId });
      socket.off('chat:receive', onReceive);
      socket.off('trip:room_users', onRoomUsers);
      socket.off('typing:start', onTypingStart);
      socket.off('typing:stop', onTypingStop);
    };
  }, [socket, tripId, user?._id, error]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typingUsers]);

  const handleInputChange = (e) => {
    setText(e.target.value);
    if (!socket) return;
    socket.emit('typing:start', { tripId });
    clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      socket.emit('typing:stop', { tripId });
    }, 1200);
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    const content = text.trim();
    setText('');

    if (socket?.connected) {
      socket.emit('chat:send', { tripId, message: content });
      socket.emit('typing:stop', { tripId });
    } else {
      try {
        await api.post(`/chat/${tripId}/message`, { message: content });
      } catch {
        toast.error('Failed to send message');
      }
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-teal border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="font-display font-bold text-2xl text-navy">Private Trip Room</h2>
        <p className="text-sm text-rose-600">{error}</p>
        <Link to={`/trips/${tripId}`} className="inline-block bg-navy text-white text-sm font-bold px-5 py-2.5 rounded-xl">
          Return to Trip Details
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden grid grid-cols-1 lg:grid-cols-4 h-[76vh]">
        <div className="lg:col-span-3 flex flex-col h-full">
          <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-navy text-white">
            <div className="flex items-center gap-3">
              <Link to={`/trips/${tripId}`} className="p-1.5 rounded-lg hover:bg-white/10">
                <ArrowLeft className="w-5 h-5" />
              </Link>
              <div>
                <h1 className="font-display font-bold text-base sm:text-lg line-clamp-1">{trip?.tripTitle}</h1>
                <p className="text-xs text-teal-light">
                  {trip?.destination?.name} • {roomOnline.length} online in room
                </p>
              </div>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-sand">
            {messages.length === 0 ? (
              <p className="text-center text-xs text-slate-400 py-10">
                No messages yet. Kick off the conversation with your travel buddies!
              </p>
            ) : (
              messages.map((m) => {
                const isMine = (m.senderId?._id || m.senderId) === user?._id;
                return (
                  <div key={m._id} className={`flex items-end gap-2.5 ${isMine ? 'justify-end' : 'justify-start'}`}>
                    {!isMine && (
                      <img
                        src={m.senderId?.profileImage}
                        alt={m.senderId?.username}
                        className="w-8 h-8 rounded-full object-cover"
                      />
                    )}
                    <div
                      className={`max-w-md px-4 py-2.5 rounded-2xl text-sm shadow-sm ${
                        isMine
                          ? 'bg-navy text-white rounded-br-none'
                          : 'bg-white text-slateDark border border-slate-200 rounded-bl-none'
                      }`}
                    >
                      {!isMine && (
                        <p className="text-[11px] font-bold text-teal mb-0.5">{m.senderId?.username}</p>
                      )}
                      <p className="leading-relaxed break-words">{m.message}</p>
                      <p className={`text-[10px] mt-1 text-right ${isMine ? 'text-slate-300' : 'text-slate-400'}`}>
                        {new Date(m.createdDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  </div>
                );
              })
            )}
            <div ref={bottomRef} />
          </div>

          {typingUsers.length > 0 && (
            <div className="px-6 py-1.5 bg-sand text-xs text-teal font-medium italic">
              {typingUsers.join(', ')} {typingUsers.length > 1 ? 'are' : 'is'} typing...
            </div>
          )}

          <form onSubmit={handleSend} className="p-4 bg-white border-t border-slate-200 flex gap-3">
            <input
              type="text"
              value={text}
              onChange={handleInputChange}
              placeholder="Write a message to your trip group..."
              className="flex-1 px-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-teal"
            />
            <button
              type="submit"
              className="bg-teal hover:bg-teal-dark text-white font-bold px-5 py-2.5 rounded-xl inline-flex items-center gap-2 transition-colors"
            >
              <Send className="w-4 h-4" /> Send
            </button>
          </form>
        </div>

        <div className="hidden lg:flex flex-col border-l border-slate-200 bg-white p-5">
          <h3 className="font-display font-bold text-sm text-navy flex items-center gap-2 pb-3 border-b border-slate-100">
            <Users className="w-4 h-4 text-teal" /> Active in Room ({roomOnline.length})
          </h3>
          <div className="mt-4 space-y-3 overflow-y-auto">
            {roomOnline.map((member) => (
              <div key={member._id} className="flex items-center gap-2.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                <img src={member.profileImage} alt={member.username} className="w-8 h-8 rounded-full object-cover" />
                <span className="text-xs font-semibold text-navy">{member.username}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
