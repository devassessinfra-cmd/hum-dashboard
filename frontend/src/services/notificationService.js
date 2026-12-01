import { apiClient } from './apiClient';
import { ENDPOINTS } from './endpoints';

export const NOTIFICATION_CATEGORIES = [
  { key: 'ALL', label: 'All' },
  { key: 'ONBOARDING', label: 'Onboarding' },
  { key: 'BOOKING', label: 'Bookings' },
  { key: 'ALLOCATION', label: 'Allocations' },
  { key: 'READINESS_EXAM_DAY', label: 'Readiness & Exam-Day' },
  { key: 'INVOICE', label: 'Invoices' },
  { key: 'SUPPORT', label: 'Support' },
  { key: 'POLICY', label: 'Policies' },
];

export const CATEGORY_META = {
  ONBOARDING: { label: 'Onboarding', badgeClass: 'badge-primary' },
  BOOKING: { label: 'Booking', badgeClass: 'badge-info' },
  ALLOCATION: { label: 'Allocation', badgeClass: 'badge-success' },
  READINESS: { label: 'Readiness', badgeClass: 'badge-warning' },
  EXAM_DAY: { label: 'Exam-Day', badgeClass: 'badge-danger' },
  INVOICE: { label: 'Invoice', badgeClass: 'badge-secondary' },
  SUPPORT: { label: 'Support', badgeClass: 'badge-warning' },
  POLICY: { label: 'Policy', badgeClass: 'badge-neutral' },
};

let cachedItems = [];
let cachedUnreadCount = 0;
const listeners = new Set();

function emitChange() {
  const snapshot = { items: cachedItems, unreadCount: cachedUnreadCount };
  listeners.forEach((fn) => {
    try {
      fn(snapshot);
    } catch {
      // ignore subscriber errors
    }
  });
}

export function subscribeNotifications(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getCachedNotifications() {
  return cachedItems;
}

export function getUnreadCount() {
  return cachedUnreadCount;
}

export function clearNotificationCache() {
  cachedItems = [];
  cachedUnreadCount = 0;
  emitChange();
}

export async function fetchNotifications({ category, unreadOnly, limit = 50 } = {}) {
  try {
    const params = new URLSearchParams();
    if (category && category !== 'ALL') params.set('category', category);
    if (unreadOnly) params.set('unreadOnly', 'true');
    if (limit) params.set('limit', String(limit));

    const qs = params.toString();
    const url = qs ? `${ENDPOINTS.NOTIFICATIONS.LIST}?${qs}` : ENDPOINTS.NOTIFICATIONS.LIST;
    const res = await apiClient.get(url);
    if (res && res.success && res.data) {
      cachedItems = Array.isArray(res.data.items) ? res.data.items : [];
      cachedUnreadCount = Number(res.data.unreadCount || 0);
      emitChange();
      return { items: cachedItems, unreadCount: cachedUnreadCount };
    }
  } catch (err) {
    console.warn('[notificationService.fetchNotifications] Error:', err?.message || err);
  }
  return { items: cachedItems, unreadCount: cachedUnreadCount };
}

export async function markAsRead(id) {
  if (!id) return null;
  // Optimistic update
  const target = cachedItems.find((n) => n.id === id);
  if (target && !target.isRead) {
    cachedItems = cachedItems.map((n) => (n.id === id ? { ...n, isRead: true } : n));
    cachedUnreadCount = Math.max(0, cachedUnreadCount - 1);
    emitChange();
  }

  try {
    const res = await apiClient.patch(ENDPOINTS.NOTIFICATIONS.MARK_READ(id), {});
    if (res && res.success && res.data) {
      cachedUnreadCount = Number(res.data.unreadCount ?? cachedUnreadCount);
      emitChange();
    }
    return res?.data || null;
  } catch (err) {
    console.warn('[notificationService.markAsRead] Error:', err?.message || err);
    return null;
  }
}

export async function markAllAsRead(category) {
  // Optimistic update
  cachedItems = cachedItems.map((n) => {
    if (!category || category === 'ALL') return { ...n, isRead: true };
    if (category === 'READINESS_EXAM_DAY') {
      return n.category === 'READINESS' || n.category === 'EXAM_DAY'
        ? { ...n, isRead: true }
        : n;
    }
    return n.category === category ? { ...n, isRead: true } : n;
  });
  if (!category || category === 'ALL') {
    cachedUnreadCount = 0;
  }
  emitChange();

  try {
    const body = category && category !== 'ALL' ? { category } : {};
    const res = await apiClient.patch(ENDPOINTS.NOTIFICATIONS.READ_ALL, body);
    if (res && res.success && res.data) {
      cachedUnreadCount = Number(res.data.unreadCount ?? 0);
      emitChange();
    }
    return res?.data || null;
  } catch (err) {
    console.warn('[notificationService.markAllAsRead] Error:', err?.message || err);
    return null;
  }
}

export async function deleteNotification(id) {
  if (!id) return null;
  const target = cachedItems.find((n) => n.id === id);
  cachedItems = cachedItems.filter((n) => n.id !== id);
  if (target && !target.isRead) {
    cachedUnreadCount = Math.max(0, cachedUnreadCount - 1);
  }
  emitChange();

  try {
    const res = await apiClient.delete(ENDPOINTS.NOTIFICATIONS.DELETE(id));
    if (res && res.success && res.data) {
      cachedUnreadCount = Number(res.data.unreadCount ?? cachedUnreadCount);
      emitChange();
    }
    return res?.data || null;
  } catch (err) {
    console.warn('[notificationService.deleteNotification] Error:', err?.message || err);
    return null;
  }
}

export async function dispatchNotificationEvent(payload) {
  try {
    const res = await apiClient.post(ENDPOINTS.NOTIFICATIONS.EVENTS, payload);
    return res?.data || null;
  } catch (err) {
    console.warn('[notificationService.dispatchNotificationEvent] Error:', err?.message || err);
    return null;
  }
}

export function formatRelativeTime(isoDate) {
  if (!isoDate) return '';
  const ts = new Date(isoDate).getTime();
  if (!Number.isFinite(ts)) return '';
  const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (diffSec < 60) return 'Just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDays = Math.floor(diffHr / 24);
  if (diffDays < 7) return `${diffDays}d ago`;
  return new Date(ts).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
}
