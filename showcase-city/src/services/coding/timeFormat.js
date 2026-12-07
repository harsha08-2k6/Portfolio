/**
 * Formats an ISO 8601 timestamp into human-readable local time using Date and Intl.DateTimeFormat:
 * - "Just now" (< 60s)
 * - "X minutes ago" (< 60m)
 * - "Today, 10:45 AM"
 * - "Yesterday, 6:30 PM"
 * - "Dec 6, 6:30 PM"
 */
export function formatLastSynced(iso) {
  if (!iso) return 'Never';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Never';

  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);

  if (diffMs >= 0 && diffMins < 1) {
    return 'Just now';
  }
  if (diffMs >= 0 && diffMins < 60) {
    return `${diffMins} ${diffMins === 1 ? 'minute' : 'minutes'} ago`;
  }

  const timeStr = new Intl.DateTimeFormat(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);

  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfTarget = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const dayDiff = Math.round((startOfToday.getTime() - startOfTarget.getTime()) / 86400000);

  if (dayDiff === 0) return `Today, ${timeStr}`;
  if (dayDiff === 1) return `Yesterday, ${timeStr}`;

  const dateStr = new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
  }).format(date);
  return `${dateStr}, ${timeStr}`;
}
