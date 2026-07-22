import React from 'react';
import { 
  FileText, 
  FileImage, 
  FileSpreadsheet, 
  FileArchive, 
  FileAudio, 
  FileVideo, 
  File as FileIcon, 
  Eye, 
  Download, 
  FolderInput, 
  Share2, 
  Edit3, 
  Trash2, 
  RotateCcw,
  CheckSquare,
  Square,
  Clock,
  HardDrive,
  Users
} from 'lucide-react';
import { FileItem } from '../types';

interface FileGridProps {
  files: FileItem[];
  selectedFileIds: string[];
  onToggleSelectFile: (id: string) => void;
  onPreview: (file: FileItem) => void;
  onDownload: (file: FileItem) => void;
  onMove: (file: FileItem) => void;
  onShare: (file: FileItem) => void;
  onRename: (file: FileItem) => void;
  onDelete: (file: FileItem) => void;
  onRestore?: (file: FileItem) => void;
  isTrashMode?: boolean;
  darkMode: boolean;
}

export const FileGrid: React.FC<FileGridProps> = ({
  files,
  selectedFileIds,
  onToggleSelectFile,
  onPreview,
  onDownload,
  onMove,
  onShare,
  onRename,
  onDelete,
  onRestore,
  isTrashMode = false,
  darkMode
}) => {

  const formatSize = (bytes: number): string => {
    if (!bytes) return '0 بايت';
    const k = 1024;
    const sizes = ['بايت', 'كيلوبايت', 'ميجابايت', 'جيجابايت'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  const formatDate = (isoString: string): string => {
    if (!isoString) return '';
    const d = new Date(isoString);
    return d.toLocaleDateString('ar-EG', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const renderFileCategoryIcon = (category: string) => {
    switch (category) {
      case 'image':
        return <FileImage className="w-8 h-8 text-emerald-500" />;
      case 'pdf':
        return <FileText className="w-8 h-8 text-rose-500" />;
      case 'document':
        return <FileSpreadsheet className="w-8 h-8 text-blue-500" />;
      case 'archive':
        return <FileArchive className="w-8 h-8 text-amber-500" />;
      case 'audio':
        return <FileAudio className="w-8 h-8 text-pink-500" />;
      case 'video':
        return <FileVideo className="w-8 h-8 text-purple-500" />;
      default:
        return <FileIcon className="w-8 h-8 text-slate-500" />;
    }
  };

  if (files.length === 0) {
    return (
      <div className={`p-12 text-center rounded-2xl border ${
        darkMode ? 'bg-slate-800/40 border-slate-800 text-slate-400' : 'bg-slate-50 border-slate-200 text-slate-500'
      }`}>
        <FileIcon className="w-12 h-12 mx-auto mb-3 opacity-40 text-slate-400" />
        <h3 className="text-base font-bold mb-1 text-slate-700 dark:text-slate-300">لا توجد ملفات مطابقة في هذا المجلد</h3>
        <p className="text-xs">قم برفع ملفات جديدة أو تغيير خيارات البحث والفلترة أعلاه</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-4">
      {files.map((file) => {
        const isSelected = selectedFileIds.includes(file.id);

        return (
          <div
            key={file.id}
            className={`group relative rounded-2xl border p-4 transition-all duration-200 hover:shadow-lg ${
              isSelected
                ? 'border-blue-500 ring-2 ring-blue-500/30 bg-blue-50/50 dark:bg-blue-950/20'
                : darkMode 
                  ? 'bg-slate-800/90 border-slate-700/80 hover:border-slate-600' 
                  : 'bg-white border-slate-200/90 hover:border-slate-300 shadow-sm'
            }`}
          >
            {/* Header: Checkbox + Icon + Filename */}
            <div className="flex items-start gap-3 mb-3">
              
              {/* Checkbox */}
              <button
                onClick={() => onToggleSelectFile(file.id)}
                className="mt-1 text-slate-400 hover:text-blue-500 transition-colors shrink-0"
              >
                {isSelected ? (
                  <CheckSquare className="w-5 h-5 text-blue-500" />
                ) : (
                  <Square className="w-5 h-5" />
                )}
              </button>

              {/* Category Icon */}
              <div className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-700/60 shrink-0">
                {renderFileCategoryIcon(file.category)}
              </div>

              {/* Title & Metadata */}
              <div className="flex-1 min-w-0">
                <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 truncate text-right dir-rtl" title={file.name}>
                  {file.name}
                </h3>

                <div className="flex flex-wrap items-center gap-2 mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                  <span className="flex items-center gap-1 font-mono font-medium">
                    <HardDrive className="w-3 h-3 text-slate-400" /> {formatSize(file.size)}
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3 text-slate-400" /> {formatDate(file.uploadDate)}
                  </span>
                </div>

                {/* Badges: Folder Name & Shared Badge */}
                <div className="flex flex-wrap items-center gap-1.5 mt-2">
                  <span className="text-[10px] bg-slate-100 dark:bg-slate-700/80 text-slate-600 dark:text-slate-300 px-2 py-0.5 rounded-md font-semibold">
                    {file.folderName || 'المجلد الرئيسي'}
                  </span>

                  {file.sharedWith && file.sharedWith.length > 0 && (
                    <span className="text-[10px] bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/30 px-1.5 py-0.5 rounded-md font-semibold flex items-center gap-1">
                      <Users className="w-2.5 h-2.5" /> مشارك مع ({file.sharedWith.length})
                    </span>
                  )}
                </div>

              </div>
            </div>

            {/* Action Buttons Row matching user reference image */}
            <div className="pt-3 border-t border-slate-100 dark:border-slate-700/70 grid grid-cols-3 sm:grid-cols-6 gap-1.5 text-xs">
              
              {!isTrashMode ? (
                <>
                  {/* 1. عرض (Preview) */}
                  <button
                    onClick={() => onPreview(file)}
                    className="flex items-center justify-center gap-1 py-1.5 px-2 rounded-lg bg-sky-500/10 hover:bg-sky-500 text-sky-600 hover:text-white font-bold transition-all"
                    title="عرض ومعاينة الملف"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>عرض</span>
                  </button>

                  {/* 2. تحميل (Download) */}
                  <button
                    onClick={() => onDownload(file)}
                    className="flex items-center justify-center gap-1 py-1.5 px-2 rounded-lg bg-emerald-500/10 hover:bg-emerald-500 text-emerald-600 hover:text-white font-bold transition-all"
                    title="تحميل الملف للكمبيوتر"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>تحميل</span>
                  </button>

                  {/* 3. نقل (Move) */}
                  <button
                    onClick={() => onMove(file)}
                    className="flex items-center justify-center gap-1 py-1.5 px-2 rounded-lg bg-slate-500/10 hover:bg-slate-600 text-slate-600 hover:text-white font-bold transition-all"
                    title="نقل الملف إلى مجلد آخر"
                  >
                    <FolderInput className="w-3.5 h-3.5" />
                    <span>نقل</span>
                  </button>

                  {/* 4. مشاركة (Share) */}
                  <button
                    onClick={() => onShare(file)}
                    className="flex items-center justify-center gap-1 py-1.5 px-2 rounded-lg bg-purple-500/10 hover:bg-purple-500 text-purple-600 hover:text-white font-bold transition-all"
                    title="مشاركة الملف"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    <span>مشاركة</span>
                  </button>

                  {/* 5. تعديل الاسم (Rename) */}
                  <button
                    onClick={() => onRename(file)}
                    className="flex items-center justify-center gap-1 py-1.5 px-2 rounded-lg bg-amber-500/10 hover:bg-amber-500 text-amber-600 hover:text-white font-bold transition-all"
                    title="تعديل اسم الملف"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>تعديل</span>
                  </button>

                  {/* 6. حذف (Delete) */}
                  <button
                    onClick={() => onDelete(file)}
                    className="flex items-center justify-center gap-1 py-1.5 px-2 rounded-lg bg-rose-500/10 hover:bg-rose-500 text-rose-600 hover:text-white font-bold transition-all"
                    title="نقل إلى سلة المهملات"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>حذف</span>
                  </button>
                </>
              ) : (
                <>
                  {/* Restore Button */}
                  <button
                    onClick={() => onRestore && onRestore(file)}
                    className="col-span-3 flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg bg-emerald-500/10 hover:bg-emerald-500 text-emerald-600 hover:text-white font-bold transition-all"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>استرجاع الملف</span>
                  </button>

                  {/* Permanent Delete Button */}
                  <button
                    onClick={() => onDelete(file)}
                    className="col-span-3 flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg bg-rose-500/10 hover:bg-rose-600 text-rose-600 hover:text-white font-bold transition-all"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>حذف نهائي</span>
                  </button>
                </>
              )}

            </div>

          </div>
        );
      })}
    </div>
  );
};
