import { createContext, useContext, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { connectSocket, disconnectSocket } from '../services/socket';
import { useAuth } from './AuthContext';
import api from '../services/api';

const SocketContext = createContext(null);

export const SocketProvider = ({ children }) => {
  const { token, isAuthenticated } = useAuth();
  const [socket, setSocket] = useState(null);
  const [onlineUserIds, setOnlineUserIds] = useState([]);
  const [activities, setActivities] = useState([]);
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    api
      .get('/users/activities')
      .then((res) => setActivities(res.data.activities || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!isAuthenticated || !token) {
      disconnectSocket();
      setSocket(null);
      setOnlineUserIds([]);
      return;
    }

    const s = connectSocket(token);
    setSocket(s);

    api
      .get('/users/notifications')
      .then((res) => setNotifications(res.data.notifications || []))
      .catch(() => {});

    s.on('users:online', (ids) => setOnlineUserIds(ids));

    s.on('activity:new', (activity) => {
      setActivities((prev) => [activity, ...prev].slice(0, 25));
    });

    s.on('trip:new', (newTrip) => {
      toast.success(`New trip posted: ${newTrip.tripTitle}`, { icon: '✈️' });
    });

    s.on('notification:new', (notif) => {
      setNotifications((prev) => [notif, ...prev]);
      toast(notif.title, { icon: '🔔' });
    });

    return () => {
      s.off('users:online');
      s.off('activity:new');
      s.off('trip:new');
      s.off('notification:new');
    };
  }, [isAuthenticated, token]);

  const markAllNotificationsRead = async () => {
    await api.patch('/users/notifications/read');
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  };

  return (
    <SocketContext.Provider
      value={{
        socket,
        onlineUserIds,
        activities,
        notifications,
        unreadCount: notifications.filter((n) => !n.isRead).length,
        markAllNotificationsRead,
      }}
    >
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => useContext(SocketContext);
