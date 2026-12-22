const UNITS = [
  ["w", 604800],
  ["d", 86400],
  ["h", 3600],
  ["m", 60],
];

/** Short age of a date, such as "5m" or "2d". */
export const timeAgo = (date, now = Date.now()) => {
  const seconds = (now - new Date(date).getTime()) / 1000;
  if (Number.isNaN(seconds)) return "";
  const unit = UNITS.find(([, size]) => seconds >= size);
  return unit ? `${Math.floor(seconds / unit[1])}${unit[0]}` : "now";
};
