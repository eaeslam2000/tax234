import React from 'react';
import { 
  X, 
  UploadCloud, 
  Folder, 
  FileCheck, 
  AlertCircle, 
  CheckCircle2,
  HardDrive
} from 'lucide-react';
import { FolderItem } from '../types';

interface UploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  folders: FolderItem[];
  selectedFolderId: string;
  onUploadSuccess: () => void;
  darkMode: boolean;
}

export const UploadModal: React.FC<UploadModalProps> = ({
  isOpen,
  onClose,
  folders,
  selectedFolderId,
  onUploadSuccess,
  darkMode
}) => {
  const [dragActive, setDragActive] = React.useState(false);
  const [selectedFiles, setSelectedFiles] = React.useState<File[]>([]);
  const [targetFolderId, setTargetFolderId] = React.useState<string>(
    selectedFolderId !== 'all' && selectedFolderId !== 'null' ? selectedFolderId : ''
  );
  const [uploading, setUploading] = React.useState(false);
  const [uploadProgress, setUploadProgress] = React.useState(0);
  const [statusMessage, setStatusMessage] = React.useState<{ type: 'success' | 'error'; text: string } | null>(null);

  React.useEffect(() => {
    if (selectedFolderId !== 'all' && selectedFolderId !== 'null') {
      setTargetFolderId(selectedFolderId);
    }
  }, [selectedFolderId]);

  if (!isOpen) return null;

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      setSelectedFiles(Array.from(e.dataTransfer.files));
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setSelectedFiles(Array.from(e.target.files));
    }
  };

  const handleUpload = async () => {
    if (selectedFiles.length === 0) {
      setStatusMessage({ type: 'error', text: 'يرجى اختيار ملف واحد على الأقل للرفع' });
      return;
    }

    setUploading(true);
    setUploadProgress(10);
    setStatusMessage(null);

    const formData = new FormData();
    selectedFiles.forEach((file) => {
      formData.append('files', file);
    });
    formData.append('folderId', targetFolderId || 'null');

    try {
      const interval = setInterval(() => {
        setUploadProgress((prev) => Math.min(prev + 20, 90));
      }, 200);

      const response = await fetch('/api/files/upload', {
        method: 'POST',
        body: formData
      });

      clearInterval(interval);
      setUploadProgress(100);

      const result = await response.json();

      if (result.success) {
        setStatusMessage({ type: 'success', text: `تم أرشفة ورفع ${selectedFiles.length} ملف بنجاح` });
        setTimeout(() => {
          setUploading(false);
          setSelectedFiles([]);
          onUploadSuccess();
          onClose();
        }, 1000);
      } else {
        setUploading(false);
        setStatusMessage({ type: 'error', text: result.message || 'حدث خطأ أثناء الرفع' });
      }
    } catch (error) {
      setUploading(false);
      setStatusMessage({ type: 'error', text: 'فشل الاتصال بخادم التخزين المحلي' });
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
      <div className={`relative w-full max-w-lg rounded-2xl border shadow-2xl overflow-hidden p-6 ${
        darkMode ? 'bg-slate-900 border-slate-700 text-slate-100' : 'bg-white border-slate-200 text-slate-900'
      }`}>
        
        {/* Header */}
        <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-500">
              <UploadCloud className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold">رفع وأرشفة ملفات جديدة</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">اختر الملفات لحفظها في الأرشيف المحلي</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Target Folder Selector */}
        <div className="mb-4">
          <label className="block text-xs font-bold mb-1.5 text-slate-700 dark:text-slate-300">
            تحديد المجلد المستهدف للرفع:
          </label>
          <select
            value={targetFolderId}
            onChange={(e) => setTargetFolderId(e.target.value)}
            className={`w-full p-2.5 text-xs font-semibold rounded-xl border focus:outline-none focus:ring-2 focus:ring-emerald-500 ${
              darkMode ? 'bg-slate-800 border-slate-700 text-slate-100' : 'bg-slate-50 border-slate-200 text-slate-800'
            }`}
          >
            <option value="">المجلد الرئيسي (بدون مجلد فرعي)</option>
            {folders.map(f => (
              <option key={f.id} value={f.id}>📁 {f.name}</option>
            ))}
          </select>
        </div>

        {/* Drag & Drop Area */}
        <div
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          className={`relative border-2 border-dashed rounded-2xl p-6 text-center transition-all cursor-pointer ${
            dragActive 
              ? 'border-emerald-500 bg-emerald-50/20' 
              : darkMode 
                ? 'border-slate-700 hover:border-slate-600 bg-slate-800/40' 
                : 'border-slate-300 hover:border-slate-400 bg-slate-50'
          }`}
        >
          <input
            type="file"
            multiple
            onChange={handleFileChange}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          />

          <UploadCloud className="w-12 h-12 mx-auto mb-2 text-emerald-500 animate-bounce" />
          <p className="text-sm font-bold text-slate-800 dark:text-slate-200">
            اسحب وأفلت الملفات هنا، أو انقر للاختيار من الكمبيوتر
          </p>
          <p className="text-xs text-slate-400 mt-1">
            يدعم كافة أنواع الملفات (PDF, Word, Excel, Images, Zip, Audio, Video)
          </p>
        </div>

        {/* Selected Files List */}
        {selectedFiles.length > 0 && (
          <div className="mt-4 p-3 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 max-h-36 overflow-auto">
            <div className="text-xs font-bold mb-2 text-slate-700 dark:text-slate-300">
              الملفات المحددة ({selectedFiles.length}):
            </div>
            <div className="space-y-1">
              {selectedFiles.map((file, idx) => (
                <div key={idx} className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-900 p-1.5 rounded-lg border border-slate-200 dark:border-slate-800">
                  <span className="truncate max-w-xs">{file.name}</span>
                  <span className="font-mono text-[10px] text-slate-400">{(file.size / 1024).toFixed(1)} KB</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Progress Bar */}
        {uploading && (
          <div className="mt-4 space-y-1">
            <div className="flex justify-between text-xs font-bold">
              <span>جاري أرشفة ونسخ الملفات...</span>
              <span>{uploadProgress}%</span>
            </div>
            <div className="w-full h-2 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-500 transition-all duration-300"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          </div>
        )}

        {/* Status Message */}
        {statusMessage && (
          <div className={`mt-3 p-2.5 rounded-xl text-xs font-bold flex items-center gap-2 ${
            statusMessage.type === 'success' ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/30' : 'bg-rose-500/10 text-rose-500 border border-rose-500/30'
          }`}>
            {statusMessage.type === 'success' ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
            <span>{statusMessage.text}</span>
          </div>
        )}

        {/* Action Buttons */}
        <div className="mt-5 flex items-center justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-bold rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
          >
            إلغاء
          </button>
          <button
            onClick={handleUpload}
            disabled={uploading || selectedFiles.length === 0}
            className="px-5 py-2 text-xs font-bold rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-600/20 disabled:opacity-50 flex items-center gap-2"
          >
            <UploadCloud className="w-4 h-4" />
            <span>بدء الرفع والأرشفة</span>
          </button>
        </div>

      </div>
    </div>
  );
};
