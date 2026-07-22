import React from 'react';
import { 
  Upload, 
  Folder, 
  Share2, 
  BarChart3, 
  Trash2, 
  FolderPlus, 
  FilePlus, 
  Sparkles
} from 'lucide-react';
import { ActiveTab } from '../types';

interface HeaderActionsProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  onOpenUploadModal: () => void;
  onOpenNewFolderModal: () => void;
  onOpenNewDocumentModal: () => void;
  trashCount: number;
  sharedCount: number;
  darkMode: boolean;
}

export const HeaderActions: React.FC<HeaderActionsProps> = ({
  activeTab,
  setActiveTab,
  onOpenUploadModal,
  onOpenNewFolderModal,
  onOpenNewDocumentModal,
  trashCount,
  sharedCount,
  darkMode
}) => {
  return (
    <div className="space-y-4">
      {/* Primary Action Buttons Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
        
        {/* 1. Upload File Button (Green) */}
        <button
          onClick={onOpenUploadModal}
          className="relative group overflow-hidden bg-emerald-600 hover:bg-emerald-500 text-white p-3.5 rounded-2xl font-bold shadow-lg shadow-emerald-600/20 hover:shadow-emerald-500/30 transition-all flex items-center justify-center gap-2 text-sm sm:text-base border border-emerald-400/30 active:scale-95"
        >
          <Upload className="w-5 h-5 transition-transform group-hover:-translate-y-0.5" />
          <span>رفع ملف</span>
        </button>

        {/* 2. My Files Tab (Blue) */}
        <button
          onClick={() => setActiveTab('my_files')}
          className={`p-3.5 rounded-2xl font-bold text-sm sm:text-base flex items-center justify-center gap-2 transition-all border active:scale-95 ${
            activeTab === 'my_files'
              ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/25 border-blue-400/30 ring-2 ring-blue-500/50'
              : darkMode 
                ? 'bg-slate-800 text-slate-200 border-slate-700/80 hover:bg-slate-700' 
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50 shadow-sm'
          }`}
        >
          <Folder className="w-5 h-5 text-blue-400" />
          <span>ملفاتي</span>
        </button>

        {/* 3. Shared With Me Tab (Purple) */}
        <button
          onClick={() => setActiveTab('shared')}
          className={`relative p-3.5 rounded-2xl font-bold text-sm sm:text-base flex items-center justify-center gap-2 transition-all border active:scale-95 ${
            activeTab === 'shared'
              ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/25 border-purple-400/30 ring-2 ring-purple-500/50'
              : darkMode 
                ? 'bg-slate-800 text-slate-200 border-slate-700/80 hover:bg-slate-700' 
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50 shadow-sm'
          }`}
        >
          <Share2 className="w-5 h-5 text-purple-400" />
          <span>مشاركة معي</span>
          {sharedCount > 0 && (
            <span className="bg-purple-500 text-white text-[10px] px-1.5 py-0.2 rounded-full font-bold">
              {sharedCount}
            </span>
          )}
        </button>

        {/* 4. Analytics Tab (Orange) */}
        <button
          onClick={() => setActiveTab('analytics')}
          className={`p-3.5 rounded-2xl font-bold text-sm sm:text-base flex items-center justify-center gap-2 transition-all border active:scale-95 ${
            activeTab === 'analytics'
              ? 'bg-amber-600 text-white shadow-lg shadow-amber-600/25 border-amber-400/30 ring-2 ring-amber-500/50'
              : darkMode 
                ? 'bg-slate-800 text-slate-200 border-slate-700/80 hover:bg-slate-700' 
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50 shadow-sm'
          }`}
        >
          <BarChart3 className="w-5 h-5 text-amber-400" />
          <span>إحصائياتي</span>
        </button>

        {/* 5. Trash Bin Tab (Red) */}
        <button
          onClick={() => setActiveTab('trash')}
          className={`p-3.5 rounded-2xl font-bold text-sm sm:text-base flex items-center justify-center gap-2 transition-all border active:scale-95 ${
            activeTab === 'trash'
              ? 'bg-rose-600 text-white shadow-lg shadow-rose-600/25 border-rose-400/30 ring-2 ring-rose-500/50'
              : darkMode 
                ? 'bg-slate-800 text-slate-200 border-slate-700/80 hover:bg-slate-700' 
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50 shadow-sm'
          }`}
        >
          <Trash2 className="w-5 h-5 text-rose-400" />
          <span>سلة المهملات</span>
          {trashCount > 0 && (
            <span className="bg-rose-500 text-white text-[10px] px-1.5 py-0.2 rounded-full font-bold">
              {trashCount}
            </span>
          )}
        </button>

      </div>

      {/* Secondary Quick Create Controls */}
      <div className="flex items-center justify-between gap-3 pt-1">
        <div className="flex items-center gap-2">
          <button
            onClick={onOpenNewFolderModal}
            className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-2 border transition-all ${
              darkMode 
                ? 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700' 
                : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200 shadow-sm'
            }`}
          >
            <FolderPlus className="w-4 h-4 text-emerald-500" />
            <span>مجلد جديد</span>
          </button>

          <button
            onClick={onOpenNewDocumentModal}
            className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-2 border transition-all ${
              darkMode 
                ? 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700' 
                : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200 shadow-sm'
            }`}
          >
            <FilePlus className="w-4 h-4 text-blue-500" />
            <span>مستند نصي جديد</span>
          </button>
        </div>

        <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 hidden sm:block">
          {activeTab === 'my_files' && 'عرض كافة الملفات والمجلدات الشخصية'}
          {activeTab === 'shared' && 'الملفات المشاركة من قِبل المستخدمين الآخرين'}
          {activeTab === 'trash' && 'الملفات المحذوفة الممكن استرجاعها'}
          {activeTab === 'analytics' && 'تحليل مساحة التخزين ونسب الاستهلاك'}
        </div>
      </div>
    </div>
  );
};
