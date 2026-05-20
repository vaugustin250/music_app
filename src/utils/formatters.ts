// src/utils/formatters.ts

export const formatDuration = (millis: number): string => {
  if (!millis || isNaN(millis)) return '0:00';
  const minutes = Math.floor(millis / 60000);
  const seconds = ((millis % 60000) / 1000).toFixed(0);
  return `${minutes}:${Number(seconds) < 10 ? '0' : ''}${seconds}`;
};

export const truncate = (str: string, maxLength: number): string => {
  if (!str) return '';
  if (str.length <= maxLength) return str;
  return `${str.slice(0, maxLength)}...`;
};

export const formatYear = (dateStr: string): string => {
  if (!dateStr) return '';
  try {
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return dateStr.slice(0, 4);
    return String(date.getFullYear());
  } catch {
    return dateStr.slice(0, 4);
  }
};
