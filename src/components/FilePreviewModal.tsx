import React from 'react';
import { 
  X, 
  Download, 
  Share2, 
  FileText, 
  FileImage, 
  FileSpreadsheet, 
  FileArchive, 
  FileAudio, 
  FileVideo, 
  File as FileIcon, 
  ExternalLink,
  Info,
  Calendar,
  HardDrive,
  User,
  ZoomIn,
  ZoomOut
} from 'lucide-react';
import { FileItem } from '../types';

interface FilePreviewModalProps {
  file: FileItem | null;
  onClose: () => void;
  onDownload: (file: FileItem) => void;
  onShare: (file: FileItem) => void;
  darkMode: boolean;
}

export const FilePreviewModal: React.FC<FilePreviewModalProps> = ({
  file,
  onClose,
  onDownload,
  onShare,
  darkMode
}) => {
  const [textContent, setTextContent] = React.useState<string | null>(null);
  const [loadingContent, setLoadingContent] = React.useState<boolean>(false);
  const [zoomLevel, setZoomLevel] = React.useState<number>(1);

  React.useEffect(() => {
    if (file && (file.category === 'document' || file.mimeType.includes('text') || file.name.endsWith('.txt') || file.name.endsWith('.md'))) {
      setLoadingContent(true);
      fetch(`/api/files/preview/${file.id}`)
        .then((res) => res.text())
        .then((text) => {
          setTextContent(text);
          setLoadingContent(false);
        })
        .catch(() => {
          setTextContent('تعذر تحميل نص المستند للمعابنة');
          setLoadingContent(false);
        });
    } else {
      setTextContent(null);
    }
  }, [file]);

  if (!file) return null;

  const previewUrl = `/api/files/preview/${file.id}`;

  const formatSize = (bytes: number): string => {
    if (!bytes) return '0 بايت';
    const k = 1024;
    const sizes = ['بايت', 'كيلوبايت', 'ميجابايت', 'جيجابايت'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
      <div className={`relative w-full max-w-4xl max-h-[90vh] rounded-2xl border shadow-2xl flex flex-col overflow-hidden ${
        darkMode ? 'bg-slate-900 border-slate-700 text-slate-100' : 'bg-white border-slate-200 text-slate-900'
      }`}>
        
        {/* Modal Header */}
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="p-2 rounded-xl bg-blue-500/10 text-blue-500">
              <EyeIcon category={file.category} />
            </div>
            <div className="min-w-0">
              <h2 className="text-base font-bold truncate text-right dir-rtl">{file.name}</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                المجلد: {file.folderName || 'المجلد الرئيسي'} | {formatSize(file.size)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => onDownload(file)}
              className="px-3 py-1.5 text-xs font-bold rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white flex items-center gap-1.5 shadow-sm transition-all"
            >
              <Download className="w-4 h-4" />
              <span>تحميل</span>
            </button>

            <button
              onClick={() => onShare(file)}
              className="px-3 py-1.5 text-xs font-bold rounded-xl bg-purple-600 hover:bg-purple-500 text-white flex items-center gap-1.5 shadow-sm transition-all"
            >
              <Share2 className="w-4 h-4" />
              <span>مشاركة</span>
            </button>

            <button
              onClick={onClose}
              className="p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-200 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Body Preview Content */}
        <div className="flex-1 overflow-auto p-4 flex flex-col items-center justify-center min-h-[350px] bg-slate-950/20">
          
          {/* 1. Image Preview */}
          {file.category === 'image' && (
            <div className="relative flex flex-col items-center justify-center w-full h-full">
              <div className="flex items-center gap-2 mb-2">
                <button 
                  onClick={() => setZoomLevel(prev => Math.min(prev + 0.2, 2.5))}
                  className="p-1.5 rounded-lg bg-slate-800 text-slate-200 hover:bg-slate-700"
                  title="تكبير"
                >
                  <ZoomIn className="w-4 h-4" />
                </button>
                <span className="text-xs font-mono text-slate-400">{Math.round(zoomLevel * 100)}%</span>
                <button 
                  onClick={() => setZoomLevel(prev => Math.max(prev - 0.2, 0.5))}
                  className="p-1.5 rounded-lg bg-slate-800 text-slate-200 hover:bg-slate-700"
                  title="تصغير"
                >
                  <ZoomOut className="w-4 h-4" />
                </button>
              </div>

              <img
                src={previewUrl}
                alt={file.name}
                className="max-h-[60vh] max-w-full object-contain rounded-lg shadow-lg transition-transform duration-200"
                style={{ transform: `scale(${zoomLevel})` }}
                onError={(e) => {
                  (e.target as HTMLElement).style.display = 'none';
                }}
              />
            </div>
          )}

          {/* 2. PDF Preview */}
          {file.category === 'pdf' && (
            <iframe
              src={previewUrl}
              title={file.name}
              className="w-full h-[65vh] rounded-xl border border-slate-700 bg-white"
            />
          )}

          {/* 3. Text & Markdown Preview */}
          {(file.mimeType.includes('text') || textContent !== null) && (
            <div className="w-full h-[60vh] overflow-auto p-4 rounded-xl border border-slate-700 bg-slate-900 text-slate-100 font-mono text-sm leading-relaxed text-right dir-rtl whitespace-pre-wrap">
              {loadingContent ? 'جاري قراءة محتوى النص...' : textContent}
            </div>
          )}

          {/* 4. Audio Preview */}
          {file.category === 'audio' && (
            <div className="p-8 text-center space-y-4">
              <FileAudio className="w-20 h-20 mx-auto text-pink-500 animate-pulse" />
              <audio controls src={previewUrl} className="w-80 max-w-full mx-auto" />
            </div>
          )}

          {/* 5. Video Preview */}
          {file.category === 'video' && (
            <video controls src={previewUrl} className="max-h-[60vh] rounded-xl shadow-lg" />
          )}

          {/* 6. General Office/Other Documents fallback detail card */}
          {file.category !== 'image' && file.category !== 'pdf' && file.category !== 'audio' && file.category !== 'video' && !file.mimeType.includes('text') && (
            <div className="p-8 max-w-md text-center bg-slate-800/80 rounded-2xl border border-slate-700 space-y-4 shadow-xl">
              <div className="p-4 rounded-2xl bg-blue-500/10 text-blue-400 w-20 h-20 mx-auto flex items-center justify-center">
                <FileSpreadsheet className="w-10 h-10" />
              </div>
              <h3 className="text-lg font-bold">{file.name}</h3>
              <p className="text-xs text-slate-400">
                هذا المستند محفوظ محلياً بأمان في قاعدة البيانات. انقر فوق زر التحميل أدناه لفتحه وتعديله في برامج Office أو البرامج المخصصة.
              </p>
              <button
                onClick={() => onDownload(file)}
                className="w-full py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm shadow-lg flex items-center justify-center gap-2"
              >
                <Download className="w-4 h-4" /> تحميل النسخة الأصلية
              </button>
            </div>
          )}

        </div>

        {/* Modal Footer File Info */}
        <div className="p-3 bg-slate-950/40 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-400 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> تاريخ الرفع: {new Date(file.uploadDate).toLocaleString('ar-EG')}</span>
            <span className="flex items-center gap-1"><User className="w-3.5 h-3.5" /> مالك الوثيقة: {file.ownerName}</span>
          </div>
          <span className="font-mono text-[10px] text-slate-500">ID: {file.id}</span>
        </div>

      </div>
    </div>
  );
};

const EyeIcon: React.FC<{ category: string }> = ({ category }) => {
  switch (category) {
    case 'image': return <FileImage className="w-5 h-5" />;
    case 'pdf': return <FileText className="w-5 h-5" />;
    case 'document': return <FileSpreadsheet className="w-5 h-5" />;
    case 'archive': return <FileArchive className="w-5 h-5" />;
    case 'audio': return <FileAudio className="w-5 h-5" />;
    case 'video': return <FileVideo className="w-5 h-5" />;
    default: return <FileIcon className="w-5 h-5" />;
  }
};
