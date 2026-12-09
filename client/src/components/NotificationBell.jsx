import { useEffect, useRef, useState } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import { useSocket } from '../context/SocketContext';

function timeAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export default function NotificationBell() {
  const { notifications, unread, markAllRead, markRead } = useSocket();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <div className="notif-wrap" ref={ref}>
      <button className="bell-btn" onClick={() => setOpen((v) => !v)} aria-label="Notifications">
        <Bell size={19} />
        {unread > 0 && <span className="bell-dot">{unread > 9 ? '9+' : unread}</span>}
      </button>

      {open && (
        <div className="notif-dropdown">
          <div className="notif-head">
            <h4>Notifications {unread > 0 && `(${unread} new)`}</h4>
            {unread > 0 && (
              <button onClick={markAllRead}>
                <CheckCheck size={14} style={{ verticalAlign: -3, marginRight: 4 }} />
                Mark all read
              </button>
            )}
          </div>
          <div className="notif-list">
            {notifications.length === 0 ? (
              <div className="notif-empty">No notifications yet. You're all caught up! 🎉</div>
            ) : (
              notifications.map((n) => (
                <div
                  key={n._id}
                  className={`notif-item ${!n.read ? 'unread' : ''}`}
                  onClick={() => !n.read && markRead(n._id)}
                >
                  <span className={`ni-icon ${n.type}`}>
                    {n.type === 'accepted' ? '✓' : n.type === 'rejected' ? '✕' : '🔔'}
                  </span>
                  <div>
                    <p>{n.message}</p>
                    <small>{timeAgo(n.createdAt)}</small>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
