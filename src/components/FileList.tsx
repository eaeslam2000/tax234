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
  Users
} from 'lucide-react';
import { FileItem } from '../types';

interface FileListProps {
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

export const FileList: React.FC<FileListProps> = ({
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

  const renderFileIcon = (category: string) => {
    switch (category) {
      case 'image': return <FileImage className="w-5 h-5 text-emerald-500" />;
      case 'pdf': return <FileText className="w-5 h-5 text-rose-500" />;
      case 'document': return <FileSpreadsheet className="w-5 h-5 text-blue-500" />;
      case 'archive': return <FileArchive className="w-5 h-5 text-amber-500" />;
      case 'audio': return <FileAudio className="w-5 h-5 text-pink-500" />;
      case 'video': return <FileVideo className="w-5 h-5 text-purple-500" />;
      default: return <FileIcon className="w-5 h-5 text-slate-500" />;
    }
  };

  if (files.length === 0) {
    return (
      <div className={`p-12 text-center rounded-2xl border ${
        darkMode ? 'bg-slate-800/40 border-slate-800 text-slate-400' : 'bg-slate-50 border-slate-200 text-slate-500'
      }`}>
        <FileIcon className="w-12 h-12 mx-auto mb-3 opacity-40 text-slate-400" />
        <h3 className="text-base font-bold mb-1 text-slate-700 dark:text-slate-300">لا توجد ملفات للعرض</h3>
      </div>
    );
  }

  return (
    <div className={`rounded-2xl border overflow-hidden transition-all ${
      darkMode ? 'bg-slate-800/90 border-slate-700/80' : 'bg-white border-slate-200 shadow-sm'
    }`}>
      <div className="overflow-x-auto">
        <table className="w-full text-right text-xs">
          <thead className={`border-b font-bold text-slate-500 dark:text-slate-400 ${
            darkMode ? 'bg-slate-900/60 border-slate-700' : 'bg-slate-50 border-slate-200'
          }`}>
            <tr>
              <th className="p-3 w-10 text-center">#</th>
              <th className="p-3">اسم الملف</th>
              <th className="p-3">المجلد التابع له</th>
              <th className="p-3">الحجم</th>
              <th className="p-3">تاريخ الرفع</th>
              <th className="p-3 text-center">الإجراءات والعمليات</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-700/60">
            {files.map((file) => {
              const isSelected = selectedFileIds.includes(file.id);

              return (
                <tr
                  key={file.id}
                  className={`transition-colors hover:bg-slate-50/80 dark:hover:bg-slate-700/40 ${
                    isSelected ? 'bg-blue-50/60 dark:bg-blue-950/30' : ''
                  }`}
                >
                  <td className="p-3 text-center">
                    <button
                      onClick={() => onToggleSelectFile(file.id)}
                      className="text-slate-400 hover:text-blue-500 transition-colors"
                    >
                      {isSelected ? <CheckSquare className="w-4 h-4 text-blue-500" /> : <Square className="w-4 h-4" />}
                    </button>
                  </td>

                  <td className="p-3 font-semibold text-slate-800 dark:text-slate-100">
                    <div className="flex items-center gap-2.5">
                      {renderFileIcon(file.category)}
                      <span className="truncate max-w-xs">{file.name}</span>
                      {file.sharedWith && file.sharedWith.length > 0 && (
                        <span className="bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20 px-1.5 py-0.2 rounded text-[10px]">
                          مشارك
                        </span>
                      )}
                    </div>
                  </td>

                  <td className="p-3 text-slate-600 dark:text-slate-300">
                    <span className="bg-slate-100 dark:bg-slate-700 px-2 py-0.5 rounded text-[11px] font-semibold">
                      {file.folderName || 'المجلد الرئيسي'}
                    </span>
                  </td>

                  <td className="p-3 font-mono text-slate-600 dark:text-slate-300 dir-ltr text-right">
                    {formatSize(file.size)}
                  </td>

                  <td className="p-3 text-slate-500 dark:text-slate-400">
                    {formatDate(file.uploadDate)}
                  </td>

                  <td className="p-3">
                    <div className="flex items-center justify-center gap-1.5">
                      {!isTrashMode ? (
                        <>
                          <button
                            onClick={() => onPreview(file)}
                            className="p-1.5 rounded-lg bg-sky-500/10 hover:bg-sky-500 text-sky-600 hover:text-white font-bold"
                            title="عرض"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => onDownload(file)}
                            className="p-1.5 rounded-lg bg-emerald-500/10 hover:bg-emerald-500 text-emerald-600 hover:text-white font-bold"
                            title="تحميل"
                          >
                            <Download className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => onMove(file)}
                            className="p-1.5 rounded-lg bg-slate-500/10 hover:bg-slate-600 text-slate-600 hover:text-white font-bold"
                            title="نقل"
                          >
                            <FolderInput className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => onShare(file)}
                            className="p-1.5 rounded-lg bg-purple-500/10 hover:bg-purple-500 text-purple-600 hover:text-white font-bold"
                            title="مشاركة"
                          >
                            <Share2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => onRename(file)}
                            className="p-1.5 rounded-lg bg-amber-500/10 hover:bg-amber-500 text-amber-600 hover:text-white font-bold"
                            title="تعديل الاسم"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => onDelete(file)}
                            className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500 text-rose-600 hover:text-white font-bold"
                            title="حذف"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            onClick={() => onRestore && onRestore(file)}
                            className="px-2 py-1 rounded bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500 hover:text-white font-bold flex items-center gap-1"
                          >
                            <RotateCcw className="w-3 h-3" /> استرجاع
                          </button>
                          <button
                            onClick={() => onDelete(file)}
                            className="px-2 py-1 rounded bg-rose-500/10 text-rose-600 hover:bg-rose-600 hover:text-white font-bold flex items-center gap-1"
                          >
                            <Trash2 className="w-3 h-3" /> حذف نهائي
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
