import { useState, useRef, useEffect } from 'react';
import { Calendar, ChevronDown } from 'lucide-react';
import type { DateRange, DateRangePreset } from '../types';

interface Props {
  value: DateRange;
  onChange: (range: DateRange) => void;
}

const presets: { value: DateRangePreset; label: string }[] = [
  { value: 'today', label: '今日' },
  { value: 'yesterday', label: '昨日' },
  { value: '7days', label: '最近7天' },
  { value: '30days', label: '最近30天' },
  { value: 'custom', label: '自定义' },
];

function formatDate(date: Date): string {
  return date.toISOString().split('T')[0];
}

function getDateRange(preset: DateRangePreset): { startDate: string; endDate: string; label: string } {
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  switch (preset) {
    case 'today':
      return {
        startDate: formatDate(today),
        endDate: formatDate(today),
        label: '今日',
      };
    case 'yesterday':
      return {
        startDate: formatDate(yesterday),
        endDate: formatDate(yesterday),
        label: '昨日',
      };
    case '7days': {
      const sevenDaysAgo = new Date(today);
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
      return {
        startDate: formatDate(sevenDaysAgo),
        endDate: formatDate(today),
        label: '最近7天',
      };
    }
    case '30days': {
      const thirtyDaysAgo = new Date(today);
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 29);
      return {
        startDate: formatDate(thirtyDaysAgo),
        endDate: formatDate(today),
        label: '最近30天',
      };
    }
    case 'custom':
    default:
      return {
        startDate: formatDate(today),
        endDate: formatDate(today),
        label: '自定义',
      };
  }
}

export default function DateRangePicker({ value, onChange }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const [customStart, setCustomStart] = useState(value.startDate);
  const [customEnd, setCustomEnd] = useState(value.endDate);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handlePresetClick = (preset: DateRangePreset) => {
    if (preset === 'custom') {
      const range = getDateRange('custom');
      onChange({
        preset: 'custom',
        startDate: customStart,
        endDate: customEnd,
        label: `${customStart} ~ ${customEnd}`,
      });
    } else {
      const range = getDateRange(preset);
      onChange({
        preset,
        ...range,
      });
      setCustomStart(range.startDate);
      setCustomEnd(range.endDate);
    }
    setIsOpen(false);
  };

  const handleCustomApply = () => {
    if (customStart && customEnd && customStart <= customEnd) {
      onChange({
        preset: 'custom',
        startDate: customStart,
        endDate: customEnd,
        label: `${customStart} ~ ${customEnd}`,
      });
      setIsOpen(false);
    }
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 rounded-lg text-sm text-slate-300 transition-colors border border-slate-700"
      >
        <Calendar size={14} />
        <span>{value.label}</span>
        <ChevronDown size={14} className={`transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute right-0 top-full mt-1 bg-slate-800 border border-slate-700 rounded-lg shadow-xl z-50 min-w-[200px] overflow-hidden">
          <div className="p-2">
            {presets.map((preset) => (
              <button
                key={preset.value}
                onClick={() => handlePresetClick(preset.value)}
                className={`w-full text-left px-3 py-2 text-sm rounded-md transition-colors ${
                  value.preset === preset.value
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-300 hover:bg-slate-700'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>

          <div className="border-t border-slate-700 p-3">
            <div className="text-xs text-slate-400 mb-2">自定义日期</div>
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-500 w-8">开始</span>
                <input
                  type="date"
                  value={customStart}
                  onChange={(e) => setCustomStart(e.target.value)}
                  className="flex-1 bg-slate-900 border border-slate-600 rounded px-2 py-1 text-sm text-slate-300 focus:outline-none focus:border-blue-500"
                />
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-500 w-8">结束</span>
                <input
                  type="date"
                  value={customEnd}
                  onChange={(e) => setCustomEnd(e.target.value)}
                  className="flex-1 bg-slate-900 border border-slate-600 rounded px-2 py-1 text-sm text-slate-300 focus:outline-none focus:border-blue-500"
                />
              </div>
              <button
                onClick={handleCustomApply}
                disabled={!customStart || !customEnd || customStart > customEnd}
                className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-slate-600 disabled:cursor-not-allowed text-white text-sm py-1.5 rounded-md transition-colors"
              >
                应用
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function getInitialDateRange(): DateRange {
  const range = getDateRange('today');
  return {
    preset: 'today',
    ...range,
  };
}
