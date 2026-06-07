import { useState, useEffect, useCallback, useMemo } from 'react';
import type { TrafficView, SourceData, PageRankItem, DeviceData, DateRange } from '../types';
import { getHourLabels, getDayLabels } from '../utils/helpers';

function getDaysInRange(startDate: string, endDate: string): number {
  const start = new Date(startDate);
  const end = new Date(endDate);
  const diffTime = Math.abs(end.getTime() - start.getTime());
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
}

function getDateLabels(startDate: string, endDate: string): string[] {
  const labels: string[] = [];
  const start = new Date(startDate);
  const end = new Date(endDate);
  const current = new Date(start);

  while (current <= end) {
    const month = current.getMonth() + 1;
    const day = current.getDate();
    labels.push(`${month}/${day}`);
    current.setDate(current.getDate() + 1);
  }

  return labels;
}

function generateHourData(multiplier: number): { time: string; value: number }[] {
  const labels = getHourLabels();
  const now = new Date().getHours();
  return labels.map((t, i) => ({
    time: t,
    value: i <= now ? Math.floor((Math.random() * 3000 + 500) * multiplier) : 0,
  }));
}

function generateDayData(multiplier: number, startDate: string, endDate: string): { time: string; value: number }[] {
  const days = getDaysInRange(startDate, endDate);
  let labels: string[];

  if (days <= 7) {
    labels = getDayLabels();
  } else {
    labels = getDateLabels(startDate, endDate);
  }

  return labels.map((t) => ({
    time: t,
    value: Math.floor((Math.random() * 50000 + 10000) * multiplier),
  }));
}

function generateSources(multiplier: number): SourceData[] {
  return [
    { name: '搜索引擎', value: Math.floor((Math.random() * 5000 + 3000) * multiplier) },
    { name: '直接访问', value: Math.floor((Math.random() * 4000 + 2000) * multiplier) },
    { name: '社交媒体', value: Math.floor((Math.random() * 3000 + 1500) * multiplier) },
    { name: '外部链接', value: Math.floor((Math.random() * 2000 + 800) * multiplier) },
    { name: '邮件营销', value: Math.floor((Math.random() * 1000 + 300) * multiplier) },
  ];
}

function generatePages(multiplier: number): PageRankItem[] {
  const pages = [
    { path: '/home', visits: 12450, avgDuration: '2:34' },
    { path: '/products', visits: 8320, avgDuration: '3:12' },
    { path: '/blog/how-to-guide', visits: 6780, avgDuration: '4:05' },
    { path: '/pricing', visits: 5420, avgDuration: '1:48' },
    { path: '/about', visits: 3890, avgDuration: '1:22' },
    { path: '/contact', visits: 2150, avgDuration: '0:56' },
    { path: '/docs/api', visits: 1980, avgDuration: '5:30' },
    { path: '/login', visits: 1650, avgDuration: '0:42' },
  ];
  return pages.map((p) => ({
    ...p,
    visits: Math.max(100, Math.floor((p.visits + Math.floor((Math.random() - 0.5) * 1000)) * multiplier)),
  }));
}

function generateDevices(): DeviceData[] {
  const desktop = Math.floor(Math.random() * 30) + 40;
  return [
    { name: '桌面端', value: desktop },
    { name: '移动端', value: 100 - desktop },
  ];
}

function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function useTrafficData(dateRange: DateRange) {
  const multiplier = useMemo(() => {
    return getDaysInRange(dateRange.startDate, dateRange.endDate);
  }, [dateRange.startDate, dateRange.endDate]);

  const [onlineUsers, setOnlineUsers] = useState(3420);
  const [totalVisits, setTotalVisits] = useState(128450);
  const [avgDuration, setAvgDuration] = useState('2:45');
  const [bounceRate, setBounceRate] = useState(34.2);

  const [traffic, setTraffic] = useState<TrafficView>({
    hour: generateHourData(multiplier),
    day: generateDayData(multiplier, dateRange.startDate, dateRange.endDate),
  });
  const [sources, setSources] = useState<SourceData[]>(generateSources(multiplier));
  const [pages, setPages] = useState<PageRankItem[]>(generatePages(multiplier));
  const [devices, setDevices] = useState<DeviceData[]>(generateDevices());

  const refreshAll = useCallback(() => {
    const m = getDaysInRange(dateRange.startDate, dateRange.endDate);
    setOnlineUsers(Math.floor(Math.random() * 2000 + 2000));
    setTotalVisits(Math.floor((Math.random() * 50000 + 100000) * m));
    setAvgDuration(formatDuration(Math.floor(Math.random() * 180 + 60)));
    setBounceRate(Math.floor(Math.random() * 40 + 20));

    setTraffic({
      hour: generateHourData(m),
      day: generateDayData(m, dateRange.startDate, dateRange.endDate),
    });
    setSources(generateSources(m));
    setPages(generatePages(m));
    setDevices(generateDevices());
  }, [dateRange.startDate, dateRange.endDate]);

  const tick = useCallback(() => {
    const m = getDaysInRange(dateRange.startDate, dateRange.endDate);
    setOnlineUsers((v) => Math.max(100, v + Math.floor((Math.random() - 0.5) * 200)));
    setTotalVisits((v) => v + Math.floor(Math.random() * 50 * m));
    setBounceRate((v) => Math.max(10, Math.min(90, v + (Math.random() - 0.5) * 2)));

    setTraffic({
      hour: generateHourData(m),
      day: generateDayData(m, dateRange.startDate, dateRange.endDate),
    });
    setSources(generateSources(m));
    setPages(generatePages(m));
    setDevices(generateDevices());
  }, [dateRange.startDate, dateRange.endDate]);

  useEffect(() => {
    refreshAll();
  }, [refreshAll]);

  useEffect(() => {
    const interval = setInterval(tick, 5000);
    return () => clearInterval(interval);
  }, [tick]);

  return {
    onlineUsers,
    totalVisits,
    avgDuration,
    bounceRate,
    traffic,
    sources,
    pages,
    devices,
    dateRange,
  };
}
