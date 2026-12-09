import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, XCircle, BellRing, X } from 'lucide-react';
import { useSocket } from '../context/SocketContext';

const ICONS = {
  success: <CheckCircle2 size={20} color="#10b981" />,
  error: <XCircle size={20} color="#ef4444" />,
  request: <BellRing size={20} color="#f59e0b" />,
  info: <BellRing size={20} color="#2563eb" />,
};

export default function ToastStack() {
  const { toasts, dismissToast } = useSocket();

  return (
    <div className="toast-stack">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            className={`toast ${t.kind}`}
            initial={{ opacity: 0, x: 80, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 80, scale: 0.9 }}
            transition={{ type: 'spring', stiffness: 320, damping: 26 }}
          >
            {ICONS[t.kind] || ICONS.info}
            <p>{t.message}</p>
            <button onClick={() => dismissToast(t.id)} aria-label="Dismiss">
              <X size={15} />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
