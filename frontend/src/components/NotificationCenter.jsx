import React, { useState, useEffect, useRef } from 'react';
import { notificationApi } from '../api/client';
import { Bell, CheckCheck, ExternalLink, Calendar, CheckCircle, Info } from 'lucide-react';
import { Link } from 'react-router-dom';
import NavGlowButton from './NavGlowButton';
import './notification-center.css';

export default function NotificationCenter() {
  const centerRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (!open) return;

    function closeOnOutsidePress(event) {
      if (!centerRef.current?.contains(event.target)) setOpen(false);
    }

    document.addEventListener('pointerdown', closeOnOutsidePress, true);
    return () => document.removeEventListener('pointerdown', closeOnOutsidePress, true);
  }, [open]);

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 15000);
    return () => clearInterval(interval);
  }, []);

  const fetchNotifications = async () => {
    try {
      const data = await notificationApi.getMyNotifications();
      setNotifications(data.notifications || []);
      setUnreadCount(data.unreadCount || 0);
    } catch (e) {
      // Background poll silently
    }
  };

  const markAllRead = async () => {
    try {
      await notificationApi.markAllAsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
      setUnreadCount(0);
    } catch (e) {
      console.error(e);
    }
  };

  const markSingleRead = async (id) => {
    try {
      await notificationApi.markAsRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, is_read: true } : n))
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div ref={centerRef} className="relative">
      <NavGlowButton
        type="button"
        always
        glowColor="red"
        onClick={() => setOpen(!open)}
        className="h-9 w-9"
        title="Notifications"
        aria-label="Notifications"
        aria-expanded={open}
      >
        <Bell className="w-5 h-5" aria-hidden="true" />
        {unreadCount > 0 && (
          <span className="absolute -right-0.5 top-0 w-2 h-2 bg-[#FF6A00] rounded-full ring-2 ring-[#0B0B0C] animate-pulse" />
        )}
      </NavGlowButton>

      {open && (
        <div className="notification-glass absolute right-0 z-50 mt-3 w-80 max-w-[calc(100vw-4.5rem)] overflow-hidden rounded-2xl py-3 sm:w-96">
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-2">
            <div className="flex items-center gap-2">
              <span className="font-bold text-[#F5F5F5] text-sm">Notifications</span>
              {unreadCount > 0 && (
                <span className="text-[10px] font-bold bg-[#FF6A00]/20 text-[#FF6A00] px-2 py-0.5 rounded-full border border-[#FF6A00]/30">
                  {unreadCount} new
                </span>
              )}
            </div>
            {unreadCount > 0 && (
              <button
                onClick={markAllRead}
                className="text-xs text-[#FF6A00] hover:text-[#FF8A30] font-medium flex items-center gap-1 cursor-pointer"
              >
                <CheckCheck className="w-3.5 h-3.5" />
                Mark all read
              </button>
            )}
          </div>

          <div className="max-h-80 divide-y divide-white/10 overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="flex flex-col items-center gap-3 p-7 text-center text-xs text-slate-300">
                <span className="notification-glass__empty-icon" aria-hidden="true"><Bell size={16} /></span>
                No notifications yet.
              </div>
            ) : (
              notifications.map((n) => (
                <div
                  key={n.id}
                  onClick={() => markSingleRead(n.id)}
                  className={`p-3.5 hover:bg-white/10 transition-colors cursor-pointer flex items-start gap-3 ${
                    !n.is_read ? 'bg-[#FF6A00]/5' : ''
                  }`}
                >
                  <div className="p-2 rounded-lg bg-[#202020] text-[#FF6A00] flex-shrink-0 mt-0.5">
                    {n.type === 'CERTIFICATE_ISSUED' ? (
                      <CheckCircle className="w-4 h-4 text-emerald-400" />
                    ) : (
                      <Info className="w-4 h-4 text-[#FF8A30]" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-semibold text-[#F5F5F5] leading-tight">
                      {n.title}
                    </div>
                    <div className="text-[11px] text-[#A3A3A3] mt-0.5 line-clamp-2">
                      {n.message}
                    </div>
                    <div className="text-[10px] text-[#71717A] mt-1.5 flex items-center justify-between">
                      <span>{new Date(n.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      {n.link && (
                        <Link
                          to={n.link}
                          onClick={() => setOpen(false)}
                          className="text-[#FF6A00] hover:underline flex items-center gap-1"
                        >
                          View <ExternalLink className="w-2.5 h-2.5" />
                        </Link>
                      )}
                    </div>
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
