import React from 'react';
import { X, FolderInput, Folder } from 'lucide-react';
import { FileItem, FolderItem } from '../types';

interface MoveModalProps {
  file: FileItem | null;
  folders: FolderItem[];
  onClose: () => void;
  onSuccess: () => void;
  darkMode: boolean;
}

export const MoveModal: React.FC<MoveModalProps> = ({
  file,
  folders,
  onClose,
  onSuccess,
  darkMode
}) => {
  const [selectedFolderId, setSelectedFolderId] = React.useState<string>('null');
  const [submitting, setSubmitting] = React.useState(false);

  React.useEffect(() => {
    if (file) {
      setSelectedFolderId(file.folderId || 'null');
    }
  }, [file]);

  if (!file) return null;

  const handleMove = async () => {
    setSubmitting(true);
    try {
      const res = await fetch(`/api/files/${file.id}/move`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ folderId: selectedFolderId === 'null' ? null : selectedFolderId })
      });
      const data = await res.json();
      if (data.success) {
        onSuccess();
        onClose();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
      <div className={`relative w-full max-w-md rounded-2xl border shadow-2xl p-6 ${
        darkMode ? 'bg-slate-900 border-slate-700 text-slate-100' : 'bg-white border-slate-200 text-slate-900'
      }`}>
        <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <FolderInput className="w-5 h-5 text-blue-500" />
            <h2 className="text-base font-bold">نقل الملف لمجلد آخر</h2>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400">
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-xs text-slate-500 dark:text-slate-400 mb-3 truncate">
          الملف المراد نقله: <strong className="text-slate-800 dark:text-slate-200">{file.name}</strong>
        </p>

        <div className="space-y-2 max-h-60 overflow-auto p-2 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700">
          
          <label className={`flex items-center gap-2.5 p-2.5 rounded-xl cursor-pointer border transition-colors ${
            selectedFolderId === 'null' ? 'bg-blue-600/10 border-blue-500 text-blue-500 font-bold' : 'hover:bg-slate-200 dark:hover:bg-slate-700/50 border-transparent'
          }`}>
            <input
              type="radio"
              name="moveFolder"
              checked={selectedFolderId === 'null'}
              onChange={() => setSelectedFolderId('null')}
              className="hidden"
            />
            <Folder className="w-4 h-4 text-slate-400" />
            <span className="text-xs">المجلد الرئيسي (بدون مجلد)</span>
          </label>

          {folders.map(f => (
            <label
              key={f.id}
              className={`flex items-center justify-between p-2.5 rounded-xl cursor-pointer border transition-colors ${
                selectedFolderId === f.id ? 'bg-blue-600/10 border-blue-500 text-blue-500 font-bold' : 'hover:bg-slate-200 dark:hover:bg-slate-700/50 border-transparent'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <input
                  type="radio"
                  name="moveFolder"
                  checked={selectedFolderId === f.id}
                  onChange={() => setSelectedFolderId(f.id)}
                  className="hidden"
                />
                <Folder className="w-4 h-4" style={{ color: f.color || '#3b82f6' }} />
                <span className="text-xs">{f.name}</span>
              </div>
              <span className="text-[10px] bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 px-2 py-0.5 rounded-full font-mono">
                {f.fileCount || 0} ملف
              </span>
            </label>
          ))}
        </div>

        <div className="mt-5 flex justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-bold rounded-xl border border-slate-300 dark:border-slate-700"
          >
            إلغاء
          </button>
          <button
            onClick={handleMove}
            disabled={submitting}
            className="px-5 py-2 text-xs font-bold rounded-xl bg-blue-600 hover:bg-blue-500 text-white shadow-lg"
          >
            تأكيد النقل
          </button>
        </div>
      </div>
    </div>
  );
};
