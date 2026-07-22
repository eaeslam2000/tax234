import React from 'react';
import { 
  BarChart3, 
  HardDrive, 
  FileText, 
  Folder, 
  Trash2, 
  PieChart, 
  Activity, 
  ShieldCheck, 
  Database,
  ArrowUpRight
} from 'lucide-react';
import { StorageStats } from '../types';

interface AnalyticsDashboardProps {
  stats: StorageStats | null;
  onEmptyTrash: () => void;
  darkMode: boolean;
}

export const AnalyticsDashboard: React.FC<AnalyticsDashboardProps> = ({
  stats,
  onEmptyTrash,
  darkMode
}) => {
  if (!stats) return null;

  const formatSize = (bytes: number): string => {
    if (!bytes) return '0 بايت';
    const k = 1024;
    const sizes = ['بايت', 'كيلوبايت', 'ميجابايت', 'جيجابايت'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="space-y-6">
      
      {/* Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        <div className={`p-5 rounded-2xl border transition-all ${
          darkMode ? 'bg-slate-800/90 border-slate-700/80' : 'bg-white border-slate-200 shadow-sm'
        }`}>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400">إجمالي مساحة الأرشيف المستعملة</span>
            <div className="p-2 rounded-xl bg-blue-500/10 text-blue-500">
              <HardDrive className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-800 dark:text-slate-100 dir-ltr text-right">
            {formatSize(stats.usedBytes)}
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
            السعة الإجمالية المتاحة: {formatSize(stats.totalBytes)} ({stats.usedPercentage}%)
          </div>
        </div>

        <div className={`p-5 rounded-2xl border transition-all ${
          darkMode ? 'bg-slate-800/90 border-slate-700/80' : 'bg-white border-slate-200 shadow-sm'
        }`}>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400">إجمالي الملفات المؤرشفة</span>
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-500">
              <FileText className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-800 dark:text-slate-100">
            {stats.totalFiles} ملف
          </div>
          <div className="text-[11px] text-emerald-500 mt-1 flex items-center gap-1 font-semibold">
            <ShieldCheck className="w-3.5 h-3.5" /> جميع الملفات مفهرسة بأمان
          </div>
        </div>

        <div className={`p-5 rounded-2xl border transition-all ${
          darkMode ? 'bg-slate-800/90 border-slate-700/80' : 'bg-white border-slate-200 shadow-sm'
        }`}>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400">عدد المجلدات والتصنيفات</span>
            <div className="p-2 rounded-xl bg-amber-500/10 text-amber-500">
              <Folder className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-800 dark:text-slate-100">
            {stats.totalFolders} مجلد
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
            شجرة مجلدات مهيكلة محلياً
          </div>
        </div>

        <div className={`p-5 rounded-2xl border transition-all ${
          darkMode ? 'bg-slate-800/90 border-slate-700/80' : 'bg-white border-slate-200 shadow-sm'
        }`}>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400">مساحة سلة المهملات</span>
            <div className="p-2 rounded-xl bg-rose-500/10 text-rose-500">
              <Trash2 className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-800 dark:text-slate-100 dir-ltr text-right">
            {formatSize(stats.trashSize)}
          </div>
          <div className="flex items-center justify-between mt-1">
            <span className="text-[11px] text-slate-500 dark:text-slate-400">{stats.trashFilesCount} ملف محذوف</span>
            {stats.trashFilesCount > 0 && (
              <button
                onClick={onEmptyTrash}
                className="text-[10px] font-bold text-rose-500 hover:underline"
              >
                تفريغ السلة الآن
              </button>
            )}
          </div>
        </div>

      </div>

      {/* Category Usage Breakdown Section */}
      <div className={`p-6 rounded-2xl border transition-all ${
        darkMode ? 'bg-slate-800/90 border-slate-700/80' : 'bg-white border-slate-200 shadow-sm'
      }`}>
        <div className="flex items-center justify-between mb-6 pb-3 border-b border-slate-200 dark:border-slate-700">
          <div className="flex items-center gap-2">
            <PieChart className="w-5 h-5 text-blue-500" />
            <h3 className="text-base font-bold text-slate-800 dark:text-slate-100">
              توزيع مساحة الاستهلاك حسب نوع الملفات
            </h3>
          </div>
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            تحليل SQLite لقاعدة البيانات
          </span>
        </div>

        <div className="space-y-4">
          {stats.categoryStats.map((cat) => {
            const catPercentage = stats.usedBytes > 0 
              ? Math.round((cat.size / stats.usedBytes) * 100) 
              : 0;

            return (
              <div key={cat.category} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-bold">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full" style={{ backgroundColor: cat.color }} />
                    <span className="text-slate-800 dark:text-slate-200">{cat.label}</span>
                    <span className="text-slate-400 font-normal">({cat.count} ملفات)</span>
                  </div>
                  <div className="flex items-center gap-2 dir-ltr">
                    <span className="font-mono text-slate-600 dark:text-slate-300">{formatSize(cat.size)}</span>
                    <span className="text-slate-400 text-[10px]">({catPercentage}%)</span>
                  </div>
                </div>

                <div className="w-full h-2.5 bg-slate-100 dark:bg-slate-700/70 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: `${Math.max(catPercentage, cat.count > 0 ? 3 : 0)}%`, backgroundColor: cat.color }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
};
