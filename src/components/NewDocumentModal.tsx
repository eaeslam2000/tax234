import React from 'react';
import { X, FilePlus, Save } from 'lucide-react';
import { FolderItem } from '../types';

interface NewDocumentModalProps {
  isOpen: boolean;
  onClose: () => void;
  folders: FolderItem[];
  selectedFolderId: string;
  onSuccess: () => void;
  darkMode: boolean;
}

export const NewDocumentModal: React.FC<NewDocumentModalProps> = ({
  isOpen,
  onClose,
  folders,
  selectedFolderId,
  onSuccess,
  darkMode
}) => {
  const [docName, setDocName] = React.useState('');
  const [docContent, setDocContent] = React.useState('');
  const [folderId, setFolderId] = React.useState('');
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState('');

  React.useEffect(() => {
    if (selectedFolderId !== 'all' && selectedFolderId !== 'null') {
      setFolderId(selectedFolderId);
    }
  }, [selectedFolderId]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!docName.trim()) {
      setError('يرجى إدخال عنوان المستند النصي');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      const res = await fetch('/api/files/create-text', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: docName.trim(), content: docContent, folderId: folderId || null })
      });
      const data = await res.json();
      if (data.success) {
        setDocName('');
        setDocContent('');
        onSuccess();
        onClose();
      } else {
        setError(data.message || 'فشل إنشاء المستند');
      }
    } catch (err) {
      setError('حدث خطأ بالاتصال بالخادم');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
      <div className={`relative w-full max-w-lg rounded-2xl border shadow-2xl p-6 ${
        darkMode ? 'bg-slate-900 border-slate-700 text-slate-100' : 'bg-white border-slate-200 text-slate-900'
      }`}>
        <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <FilePlus className="w-5 h-5 text-blue-500" />
            <h2 className="text-base font-bold">إنشاء مستند نصي / ملاحظة رسمية</h2>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800">
            <X className="w-5 h-5 text-slate-400" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold mb-1.5 text-slate-700 dark:text-slate-300">
              عنوان المستند:
            </label>
            <input
              type="text"
              placeholder="مثال: محضر اجتماع مجلس الإدارة.txt"
              value={docName}
              onChange={(e) => setDocName(e.target.value)}
              className={`w-full p-2.5 text-xs font-semibold rounded-xl border focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                darkMode ? 'bg-slate-800 border-slate-700 text-slate-100' : 'bg-slate-50 border-slate-200 text-slate-800'
              }`}
            />
          </div>

          <div>
            <label className="block text-xs font-bold mb-1.5 text-slate-700 dark:text-slate-300">
              حفظ داخل المجلد:
            </label>
            <select
              value={folderId}
              onChange={(e) => setFolderId(e.target.value)}
              className={`w-full p-2.5 text-xs font-semibold rounded-xl border focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                darkMode ? 'bg-slate-800 border-slate-700 text-slate-100' : 'bg-slate-50 border-slate-200 text-slate-800'
              }`}
            >
              <option value="">المجلد الرئيسي</option>
              {folders.map(f => (
                <option key={f.id} value={f.id}>📁 {f.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold mb-1.5 text-slate-700 dark:text-slate-300">
              محتوى النص:
            </label>
            <textarea
              rows={6}
              placeholder="اكتب تفاصيل ومحتوى المستند أو الملاحظات هنا..."
              value={docContent}
              onChange={(e) => setDocContent(e.target.value)}
              className={`w-full p-3 text-xs font-mono rounded-xl border focus:outline-none focus:ring-2 focus:ring-blue-500 text-right dir-rtl ${
                darkMode ? 'bg-slate-800 border-slate-700 text-slate-100' : 'bg-slate-50 border-slate-200 text-slate-800'
              }`}
            />
          </div>

          {error && <p className="text-xs font-bold text-rose-500">{error}</p>}

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-bold rounded-xl border border-slate-300 dark:border-slate-700"
            >
              إلغاء
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 text-xs font-bold rounded-xl bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-600/20 flex items-center gap-1.5"
            >
              <Save className="w-4 h-4" />
              <span>حفظ المستند</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
