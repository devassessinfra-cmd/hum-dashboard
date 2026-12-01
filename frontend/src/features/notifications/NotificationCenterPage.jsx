import { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bell, Check, Trash2, ArrowUpRight, RefreshCw, Search, CheckCheck
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import {
  NOTIFICATION_CATEGORIES,
  CATEGORY_META,
  fetchNotifications,
  getCachedNotifications,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  subscribeNotifications,
  formatRelativeTime,
} from '@/services/notificationService';

export default function NotificationCenterPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [notifications, setNotifications] = useState(() => getCachedNotifications());
  const [unreadCount, setUnreadCount] = useState(() => getUnreadCount());
  const [loading, setLoading] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [search, setSearch] = useState('');
  const [toastMsg, setToastMsg] = useState(null);

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  const loadList = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchNotifications({
        category: categoryFilter,
        unreadOnly,
        limit: 100,
      });
      setNotifications(res.items || []);
      setUnreadCount(res.unreadCount || 0);
    } finally {
      setLoading(false);
    }
  }, [categoryFilter, unreadOnly]);

  useEffect(() => {
    const unsubscribe = subscribeNotifications((snap) => {
      setNotifications(snap.items);
      setUnreadCount(snap.unreadCount);
    });
    loadList();
    return unsubscribe;
  }, [loadList, user?.id]);

  const filteredList = useMemo(() => {
    const q = search.trim().toLowerCase();
    return notifications.filter((n) => {
      if (categoryFilter !== 'ALL') {
        if (categoryFilter === 'READINESS_EXAM_DAY') {
          if (n.category !== 'READINESS' && n.category !== 'EXAM_DAY') return false;
        } else if (n.category !== categoryFilter) {
          return false;
        }
      }
      if (unreadOnly && n.isRead) return false;
      if (q) {
        return (
          (n.title || '').toLowerCase().includes(q) ||
          (n.message || '').toLowerCase().includes(q) ||
          (n.category || '').toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [notifications, categoryFilter, unreadOnly, search]);

  const handleMarkRead = async (id, e) => {
    e?.stopPropagation();
    await markAsRead(id);
    showToast('Notification marked as read');
  };

  const handleDelete = async (id, e) => {
    e?.stopPropagation();
    await deleteNotification(id);
    showToast('Notification deleted');
  };

  const handleMarkAllRead = async () => {
    await markAllAsRead(categoryFilter === 'ALL' ? undefined : categoryFilter);
    await loadList();
    showToast('Marked as read');
  };

  const handleItemClick = async (notif) => {
    if (!notif.isRead) {
      await markAsRead(notif.id);
    }
    if (notif.actionUrl) {
      navigate(notif.actionUrl);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {toastMsg && (
        <div
          style={{
            position: 'fixed',
            bottom: 24,
            right: 24,
            zIndex: 100,
            background: '#0f172a',
            color: '#fff',
            padding: '10px 16px',
            borderRadius: 8,
            fontSize: '0.84rem',
            boxShadow: '0 8px 24px rgba(0,0,0,0.2)',
          }}
        >
          {toastMsg}
        </div>
      )}

      {/* Header */}
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 className="page-title" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Bell size={20} />
            Notifications
            {unreadCount > 0 && (
              <span className="badge badge-danger" style={{ fontSize: '0.75rem' }}>
                {unreadCount} unread
              </span>
            )}
          </h1>
          <p className="page-subtitle">
            Real-time alerts across onboarding, bookings, allocations, readiness, exam-day, invoices, support, and policies.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={loadList}
            disabled={loading}
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            Refresh
          </button>
          {unreadCount > 0 && (
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={handleMarkAllRead}
            >
              <CheckCheck size={14} />
              Mark all as read
            </button>
          )}
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div
        className="card"
        style={{
          padding: '10px 14px',
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          flexWrap: 'wrap',
        }}
      >
        {NOTIFICATION_CATEGORIES.map((cat) => {
          const active = categoryFilter === cat.key;
          return (
            <button
              key={cat.key}
              type="button"
              className={`btn btn-sm ${active ? 'btn-primary' : 'btn-ghost'}`}
              onClick={() => setCategoryFilter(cat.key)}
            >
              {cat.label}
            </button>
          );
        })}
      </div>

      {/* Search & Unread Filter */}
      <div
        className="card"
        style={{
          padding: '12px 16px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          flexWrap: 'wrap',
        }}
      >
        <div className="search-wrapper" style={{ flex: '1 1 260px', maxWidth: 420 }}>
          <Search size={14} className="search-icon" />
          <input
            type="search"
            className="search-input"
            placeholder="Search notifications by title, message, or module…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: '0.84rem', cursor: 'pointer' }}>
          <input
            type="checkbox"
            checked={unreadOnly}
            onChange={(e) => setUnreadOnly(e.target.checked)}
          />
          Unread only
        </label>
      </div>

      {/* Notification Feed */}
      <div className="card" style={{ overflow: 'hidden' }}>
        {loading && filteredList.length === 0 ? (
          <div style={{ padding: '40px 16px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.88rem' }}>
            Loading notifications…
          </div>
        ) : filteredList.length === 0 ? (
          <div style={{ padding: '48px 16px', textAlign: 'center', color: 'var(--text-muted)' }}>
            <Bell size={28} style={{ opacity: 0.35, margin: '0 auto 10px' }} />
            <div style={{ fontWeight: 600, fontSize: '0.95rem', color: 'var(--text-primary)' }}>
              No notifications yet
            </div>
            <div style={{ fontSize: '0.82rem', marginTop: 4 }}>
              Updates from centre onboarding, bookings, allocations, readiness, exam-day, invoices, support, and policies will appear here.
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {filteredList.map((n, idx) => {
              const catMeta = CATEGORY_META[n.category] || { label: n.category || 'General', badgeClass: 'badge-neutral' };
              return (
                <div
                  key={n.id}
                  onClick={() => handleItemClick(n)}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    justifyContent: 'space-between',
                    gap: 14,
                    padding: '14px 18px',
                    borderTop: idx > 0 ? '1px solid var(--border-subtle)' : 'none',
                    background: !n.isRead ? 'rgba(37, 99, 235, 0.04)' : 'transparent',
                    cursor: n.actionUrl ? 'pointer' : 'default',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, flex: 1, minWidth: 0 }}>
                    <span
                      style={{
                        width: 9,
                        height: 9,
                        borderRadius: '50%',
                        marginTop: 6,
                        flexShrink: 0,
                        background: !n.isRead ? '#2563eb' : 'transparent',
                        border: !n.isRead ? 'none' : '1px solid var(--border-subtle)',
                      }}
                    />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                        <span className={`badge ${catMeta.badgeClass}`} style={{ fontSize: '0.68rem' }}>
                          {catMeta.label}
                        </span>
                        <span style={{ fontWeight: !n.isRead ? 600 : 500, fontSize: '0.92rem', color: 'var(--text-primary)' }}>
                          {n.title}
                        </span>
                        <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                          · {formatRelativeTime(n.createdAt)}
                        </span>
                      </div>
                      <p style={{ margin: '5px 0 0', fontSize: '0.84rem', color: 'var(--text-secondary)', lineHeight: 1.45 }}>
                        {n.message}
                      </p>
                      {n.actionUrl && (
                        <div style={{ marginTop: 6, display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: '0.76rem', color: '#2563eb', fontWeight: 500 }}>
                          Open {n.actionUrl} <ArrowUpRight size={12} />
                        </div>
                      )}
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
                    {!n.isRead && (
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        title="Mark as read"
                        onClick={(e) => handleMarkRead(n.id, e)}
                      >
                        <Check size={14} />
                      </button>
                    )}
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      title="Delete notification"
                      onClick={(e) => handleDelete(n.id, e)}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
