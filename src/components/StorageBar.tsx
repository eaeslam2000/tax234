import React from 'react';
import { HardDrive, Server, FileText, Database } from 'lucide-react';
import { StorageStats } from '../types';

interface StorageBarProps {
  stats: StorageStats | null;
  darkMode: boolean;
}

export const StorageBar: React.FC<StorageBarProps> = ({ stats, darkMode }) => {
  if (!stats) return null;

  const formatSize = (bytes: number): string => {
    if (bytes === 0) return '0 بايت';
    const k = 1024;
    const sizes = ['بايت', 'كيلوبايت', 'ميجابايت', 'جيجابايت'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const usedFormatted = formatSize(stats.usedBytes);
  const totalFormatted = formatSize(stats.totalBytes);
  const percentage = stats.usedPercentage;

  // Determine progress bar color based on usage
  let progressColor = 'bg-blue-500';
  if (percentage > 85) progressColor = 'bg-rose-500';
  else if (percentage > 65) progressColor = 'bg-amber-500';

  return (
    <div className={`p-4 rounded-2xl border transition-all ${
      darkMode ? 'bg-slate-800/90 border-slate-700/80' : 'bg-white border-slate-200 shadow-sm'
    }`}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-2.5">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-blue-500/10 text-blue-500">
            <HardDrive className="w-5 h-5" />
          </div>
          <div>
            <div className="text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
              <span>سعة القرص والتخزين المحلي:</span>
              <span className="text-xs font-mono font-bold text-blue-600 dark:text-blue-400 dir-ltr">
                {usedFormatted} من {totalFormatted} ({percentage}%)
              </span>
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              إجمالي الملفات: <strong className="text-slate-700 dark:text-slate-200">{stats.totalFiles}</strong> | المجلدات: <strong className="text-slate-700 dark:text-slate-200">{stats.totalFolders}</strong>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 text-xs font-semibold text-slate-500 dark:text-slate-400">
          <span className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-700/60 px-2.5 py-1 rounded-lg">
            <Database className="w-3.5 h-3.5 text-indigo-500" /> SQLite Engine Active
          </span>
        </div>
      </div>

      {/* Progress Bar Container */}
      <div className="relative w-full h-3 bg-slate-100 dark:bg-slate-700/80 rounded-full overflow-hidden p-0.5 border border-slate-200/50 dark:border-slate-700">
        <div 
          className={`h-full rounded-full transition-all duration-500 ${progressColor}`} 
          style={{ width: `${Math.max(percentage, 1)}%` }}
        />
      </div>
    </div>
  );
};
