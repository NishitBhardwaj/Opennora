export function timeAgo(iso: string): string {
  const date = new Date(iso);
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d`;
  const weeks = Math.floor(days / 7);
  if (weeks < 5) return `${weeks}w`;
  return date.toLocaleDateString();
}

export function parseHashtags(text: string): { text: string; tags: string[] } {
  const tags = (text.match(/#[\p{L}0-9_]+/gu) ?? []).map((t) => t.slice(1).toLowerCase());
  return { text, tags: [...new Set(tags)] };
}

export function linkify(text: string): string {
  const escaped = text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
  return escaped
    .replace(/#([\p{L}0-9_]+)/gu, '<a class="text-primary hover:underline" href="/hashtag/$1">#$1</a>')
    .replace(/@([\w.]+)/g, '<a class="text-primary hover:underline" href="/profile/$1">@$1</a>');
}
