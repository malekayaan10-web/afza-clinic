import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import api from '../api';
import { useAuth } from './AuthContext';

const SocketContext = createContext(null);

let toastId = 0;

export function SocketProvider({ children }) {
  const { user } = useAuth();
  const socketRef = useRef(null);
  const [notifications, setNotifications] = useState([]);
  const [unread, setUnread] = useState(0);
  const [toasts, setToasts] = useState([]);

  const pushToast = useCallback((message, kind = 'info') => {
    const id = ++toastId;
    setToasts((prev) => [...prev, { id, message, kind }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 6000);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const refreshNotifications = useCallback(async () => {
    if (!user) return;
    try {
      const { data } = await api.get('/notifications');
      setNotifications(data.notifications);
      setUnread(data.unread);
    } catch {
      /* silently ignore */
    }
  }, [user]);

  // Load initial notifications whenever the user changes
  useEffect(() => {
    if (!user) {
      setNotifications([]);
      setUnread(0);
      return;
    }
    refreshNotifications();
  }, [user, refreshNotifications]);

  // Real-time socket connection
  useEffect(() => {
    if (!user) return;
    // Dev connects to the same origin (Vite proxy). Production connects
    // directly to the deployed API via VITE_SOCKET_URL.
    const socketUrl = import.meta.env.VITE_SOCKET_URL || undefined;
    const socket = io(socketUrl, { path: '/socket.io' });
    socketRef.current = socket;
    socket.emit('join', String(user._id));

    socket.on('new_request', ({ message, notification }) => {
      setNotifications((prev) => [notification, ...prev]);
      setUnread((n) => n + 1);
      pushToast(message, 'request');
      window.dispatchEvent(new CustomEvent('afza:appointments-changed'));
    });

    socket.on('appointment_update', ({ message, notification }) => {
      setNotifications((prev) => [notification, ...prev]);
      setUnread((n) => n + 1);
      pushToast(message, notification.type === 'accepted' ? 'success' : 'error');
      window.dispatchEvent(new CustomEvent('afza:appointments-changed'));
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [user, pushToast]);

  const markAllRead = useCallback(async () => {
    if (!user) return;
    try {
      await api.patch('/notifications/read-all');
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
      setUnread(0);
    } catch {
      /* ignore */
    }
  }, [user]);

  const markRead = useCallback(async (id) => {
    if (!user) return;
    try {
      await api.patch(`/notifications/${id}/read`);
      setNotifications((prev) => prev.map((n) => (String(n._id) === String(id) ? { ...n, read: true } : n)));
      setUnread((n) => Math.max(0, n - 1));
    } catch {
      /* ignore */
    }
  }, [user]);

  return (
    <SocketContext.Provider
      value={{
        notifications,
        unread,
        toasts,
        pushToast,
        dismissToast,
        refreshNotifications,
        markAllRead,
        markRead,
      }}
    >
      {children}
    </SocketContext.Provider>
  );
}

export const useSocket = () => useContext(SocketContext);
