const BLOG_TIME_ZONE = 'Australia/Brisbane';
const BLOG_TIME_ZONE_LABEL = 'AEST';

export const formatBlogDate = (date: Date) => {
  const day = date.toLocaleDateString('en-AU', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: BLOG_TIME_ZONE,
  });
  const time = date.toLocaleTimeString('en-AU', {
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
    timeZone: BLOG_TIME_ZONE,
  });
  return `${day}, ${time} ${BLOG_TIME_ZONE_LABEL}`;
};
