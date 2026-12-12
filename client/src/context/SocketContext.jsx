import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import api from '../api';
import { useAuth } from './AuthContext';

const SocketContext = createContext(null);

let toastId = 0;

/**
 * Notification centre.
 *
 * The live site runs as serverless functions (no persistent WebSocket), so
 * notifications are fetched every 4 seconds. New items automatically produce
 * a toast and refresh the dashboards — the effect is the same as before.
 */
export function SocketProvider({ children }) {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [unread, setUnread] = useState(0);
  const [toasts, setToasts] = useState([]);

  const seenRef = useRef(new Set());
  const firstRef = useRef(true);
  const userRef = useRef(null);

  const pushToast = useCallback((message, kind = 'info') => {
    const id = ++toastId;
    setToasts((prev) => [...prev, { id, message, kind }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 6000);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const load = useCallback(async () => {
    if (!user) return;
    try {
      const { data } = await api.get('/notifications');
      const incoming = data.notifications || [];
      const fresh = incoming.filter((n) => !seenRef.current.has(String(n._id)));

      if (!firstRef.current) {
        fresh.forEach((n) => {
          const kind =
            n.type === 'accepted' ? 'success' : n.type === 'rejected' ? 'error' : 'request';
          pushToast(n.message, kind);
          window.dispatchEvent(new CustomEvent('afza:appointments-changed'));
        });
      }

      incoming.forEach((n) => seenRef.current.add(String(n._id)));
      firstRef.current = false;
      setNotifications(incoming);
      setUnread(data.unread || 0);
    } catch {
      /* silently ignore and try again on the next tick */
    }
  }, [user, pushToast]);

  const refreshNotifications = useCallback(() => load(), [load]);

  useEffect(() => {
    if (!user) {
      userRef.current = null;
      seenRef.current = new Set();
      firstRef.current = true;
      setNotifications([]);
      setUnread(0);
      return;
    }
    if (userRef.current !== String(user._id)) {
      userRef.current = String(user._id);
      seenRef.current = new Set();
      firstRef.current = true;
    }
    load();
    const timer = setInterval(load, 4000);
    return () => clearInterval(timer);
  }, [user, load]);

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
      setNotifications((prev) =>
        prev.map((n) => (String(n._id) === String(id) ? { ...n, read: true } : n))
      );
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
