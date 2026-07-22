import React from 'react';
import { 
  Search, 
  Filter, 
  ArrowUpDown, 
  RotateCw, 
  Folder, 
  FolderPlus, 
  Grid, 
  List, 
  CheckSquare, 
  Square,
  FileCode2
} from 'lucide-react';
import { FileCategory, FolderItem, SortField } from '../types';

interface SearchBarAndFiltersProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  selectedCategory: string;
  setSelectedCategory: (cat: string) => void;
  selectedSort: SortField;
  setSelectedSort: (sort: SortField) => void;
  selectedFolderId: string;
  setSelectedFolderId: (id: string) => void;
  folders: FolderItem[];
  onOpenNewFolderModal: () => void;
  onRefresh: () => void;
  viewMode: 'grid' | 'list';
  setViewMode: (mode: 'grid' | 'list') => void;
  selectAll: boolean;
  onToggleSelectAll: () => void;
  totalVisibleFiles: number;
  darkMode: boolean;
}

const CATEGORIES: { id: string; label: string }[] = [
  { id: 'all', label: 'كل الأنواع' },
  { id: 'pdf', label: 'مستندات PDF' },
  { id: 'image', label: 'الصور والرسومات' },
  { id: 'document', label: 'المستندات والملفات النصية' },
  { id: 'archive', label: 'الملفات المضغوطة (Zip/Rar)' },
  { id: 'audio', label: 'الصوتيات' },
  { id: 'video', label: 'الفيديوهات' },
  { id: 'other', label: 'أنواع أخرى' }
];

const SORT_OPTIONS: { id: SortField; label: string }[] = [
  { id: 'newest', label: 'الأحدث أولاً' },
  { id: 'oldest', label: 'الأقدم أولاً' },
  { id: 'size_desc', label: 'الأكبر حجماً' },
  { id: 'size_asc', label: 'الأصغر حجماً' },
  { id: 'name_asc', label: 'أبجدياً (أ-ي)' }
];

export const SearchBarAndFilters: React.FC<SearchBarAndFiltersProps> = ({
  searchQuery,
  setSearchQuery,
  selectedCategory,
  setSelectedCategory,
  selectedSort,
  setSelectedSort,
  selectedFolderId,
  setSelectedFolderId,
  folders,
  onOpenNewFolderModal,
  onRefresh,
  viewMode,
  setViewMode,
  selectAll,
  onToggleSelectAll,
  totalVisibleFiles,
  darkMode
}) => {
  return (
    <div className={`p-4 rounded-2xl border space-y-4 transition-all ${
      darkMode ? 'bg-slate-800/90 border-slate-700/80' : 'bg-white border-slate-200 shadow-sm'
    }`}>
      
      {/* Top Search & Filter Bar Row */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-3">
        
        {/* Search input */}
        <div className="relative w-full md:flex-1">
          <Search className="w-4 h-4 absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="ابحث بالاسم..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className={`w-full pl-4 pr-10 py-2.5 text-sm rounded-xl border focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all ${
              darkMode 
                ? 'bg-slate-900 border-slate-700 text-slate-100 placeholder-slate-500' 
                : 'bg-slate-50 border-slate-200 text-slate-800 placeholder-slate-400'
            }`}
          />
        </div>

        {/* Category Dropdown */}
        <div className="flex items-center gap-2 w-full md:w-auto">
          <div className="relative flex-1 md:w-48">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className={`w-full appearance-none px-3 py-2.5 text-xs font-semibold rounded-xl border focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                darkMode 
                  ? 'bg-slate-900 border-slate-700 text-slate-200' 
                  : 'bg-slate-50 border-slate-200 text-slate-700'
              }`}
            >
              {CATEGORIES.map(cat => (
                <option key={cat.id} value={cat.id}>{cat.label}</option>
              ))}
            </select>
            <Filter className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400" />
          </div>

          {/* Sort Dropdown */}
          <div className="relative flex-1 md:w-44">
            <select
              value={selectedSort}
              onChange={(e) => setSelectedSort(e.target.value as SortField)}
              className={`w-full appearance-none px-3 py-2.5 text-xs font-semibold rounded-xl border focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                darkMode 
                  ? 'bg-slate-900 border-slate-700 text-slate-200' 
                  : 'bg-slate-50 border-slate-200 text-slate-700'
              }`}
            >
              {SORT_OPTIONS.map(s => (
                <option key={s.id} value={s.id}>{s.label}</option>
              ))}
            </select>
            <ArrowUpDown className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400" />
          </div>

          {/* Refresh Button */}
          <button
            onClick={onRefresh}
            className={`p-2.5 rounded-xl border transition-colors shrink-0 ${
              darkMode 
                ? 'bg-slate-900 hover:bg-slate-700 border-slate-700 text-slate-300' 
                : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-600'
            }`}
            title="تحديث البيانات"
          >
            <RotateCw className="w-4 h-4" />
          </button>
        </div>

      </div>

      {/* Folder Filtering Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        
        {/* Tab 1: الكل */}
        <button
          onClick={() => setSelectedFolderId('all')}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-bold shrink-0 transition-all ${
            selectedFolderId === 'all'
              ? 'bg-blue-600 text-white shadow-sm'
              : darkMode 
                ? 'bg-slate-900 text-slate-300 hover:bg-slate-700' 
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
          }`}
        >
          الكل
        </button>

        {/* Tab 2: بدون مجلد */}
        <button
          onClick={() => setSelectedFolderId('null')}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-bold shrink-0 transition-all ${
            selectedFolderId === 'null'
              ? 'bg-blue-600 text-white shadow-sm'
              : darkMode 
                ? 'bg-slate-900 text-slate-300 hover:bg-slate-700' 
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
          }`}
        >
          بدون مجلد
        </button>

        {/* Custom Folders */}
        {folders.map((f) => (
          <button
            key={f.id}
            onClick={() => setSelectedFolderId(f.id)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 flex items-center gap-1.5 transition-all ${
              selectedFolderId === f.id
                ? 'bg-blue-600 text-white shadow-sm'
                : darkMode 
                  ? 'bg-slate-900 text-slate-300 hover:bg-slate-700 border border-slate-700/50' 
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <Folder className="w-3.5 h-3.5" style={{ color: selectedFolderId === f.id ? '#ffffff' : f.color || '#3b82f6' }} />
            <span>{f.name}</span>
            <span className={`text-[10px] px-1.5 rounded-full ${
              selectedFolderId === f.id ? 'bg-white/20 text-white' : 'bg-slate-200 dark:bg-slate-800 text-slate-500'
            }`}>
              {f.fileCount || 0}
            </span>
          </button>
        ))}

        {/* Add New Folder Chip */}
        <button
          onClick={onOpenNewFolderModal}
          className="px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 flex items-center gap-1 text-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300/50 dark:border-emerald-800/60 hover:bg-emerald-100 transition-colors"
        >
          <FolderPlus className="w-3.5 h-3.5" />
          <span>+ مجلد جديد</span>
        </button>

      </div>

      {/* Select All Checkbox & View Switcher Bar */}
      <div className="flex items-center justify-between pt-2 border-t border-slate-200/60 dark:border-slate-700/60">
        
        <button
          onClick={onToggleSelectAll}
          className="flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-blue-500 transition-colors"
        >
          {selectAll ? (
            <CheckSquare className="w-4 h-4 text-blue-500" />
          ) : (
            <Square className="w-4 h-4 text-slate-400" />
          )}
          <span>تحديد الكل ({totalVisibleFiles} ملف)</span>
        </button>

        {/* Grid vs List View Toggle */}
        <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-900 p-1 rounded-xl border border-slate-200 dark:border-slate-700">
          <button
            onClick={() => setViewMode('grid')}
            className={`p-1.5 rounded-lg text-xs transition-colors ${
              viewMode === 'grid' 
                ? 'bg-blue-600 text-white shadow' 
                : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
            title="عرض الشبكة (Grid)"
          >
            <Grid className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => setViewMode('list')}
            className={`p-1.5 rounded-lg text-xs transition-colors ${
              viewMode === 'list' 
                ? 'bg-blue-600 text-white shadow' 
                : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
            title="عرض القائمة (List)"
          >
            <List className="w-3.5 h-3.5" />
          </button>
        </div>

      </div>

    </div>
  );
};
