const SHORT_MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const;

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;

function parseDate(isoString: string): Date | null {
  if (!isoString) {
    return null;
  }
  const timestamp = Date.parse(isoString);
  if (Number.isNaN(timestamp)) {
    return null;
  }
  return new Date(timestamp);
}

export function formatShortDate(date: Date): string {
  const day = date.getDate();
  const month = SHORT_MONTHS[date.getMonth()];
  const year = date.getFullYear();
  return `${day} ${month} ${year}`;
}

export function formatPublishedDate(isoString: string, now: Date = new Date()): string {
  const parsed = parseDate(isoString);
  if (!parsed) {
    return 'Recent';
  }

  const diffMs = now.getTime() - parsed.getTime();
  if (diffMs >= 0) {
    const diffMinutes = Math.floor(diffMs / 60_000);
    if (diffMinutes < 1) {
      return 'Just now';
    }
    if (diffMinutes < 60) {
      return `${diffMinutes}m ago`;
    }
    const diffHours = Math.floor(diffMinutes / 60);
    if (diffHours < 24) {
      return `${diffHours}h ago`;
    }
    const diffDays = Math.floor(diffHours / 24);
    if (diffDays === 1) {
      return 'Yesterday';
    }
    if (diffDays < 7) {
      return `${diffDays}d ago`;
    }
  }

  return formatShortDate(parsed);
}

export function formatFullPublishedDate(isoString: string): string {
  const parsed = parseDate(isoString);
  if (!parsed) {
    return 'Published recently';
  }

  const weekday = WEEKDAYS[parsed.getDay()];
  const datePart = formatShortDate(parsed);
  const hours24 = parsed.getHours();
  const minutes = String(parsed.getMinutes()).padStart(2, '0');
  const period = hours24 >= 12 ? 'PM' : 'AM';
  const hours12 = hours24 % 12 || 12;

  return `${weekday}, ${datePart} • ${hours12}:${minutes} ${period}`;
}

export function getGreetingByHour(now: Date = new Date()): string {
  const hour = now.getHours();
  if (hour < 12) {
    return 'Good morning';
  }
  if (hour < 17) {
    return 'Good afternoon';
  }
  return 'Good evening';
}

export function formatEditionBannerDate(now: Date = new Date()): string {
  const weekday = WEEKDAYS[now.getDay()];
  const day = now.getDate();
  const month = SHORT_MONTHS[now.getMonth()];
  return `${weekday}, ${day} ${month}`;
}
