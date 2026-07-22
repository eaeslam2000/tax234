import React from 'react';
import { X, FolderPlus, Palette } from 'lucide-react';

interface NewFolderModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  darkMode: boolean;
}

const COLORS = [
  { id: '#3b82f6', label: 'أزرق' },
  { id: '#10b981', label: 'أخضر' },
  { id: '#f59e0b', label: 'برتقالي' },
  { id: '#8b5cf6', label: 'بنفسجي' },
  { id: '#ef4444', label: 'أحمر' },
  { id: '#ec4899', label: 'وردي' },
  { id: '#6b7280', label: 'رمادي' }
];

export const NewFolderModal: React.FC<NewFolderModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  darkMode
}) => {
  const [folderName, setFolderName] = React.useState('');
  const [selectedColor, setSelectedColor] = React.useState('#3b82f6');
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!folderName.trim()) {
      setError('يرجى كتابة اسم المجلد');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      const res = await fetch('/api/folders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: folderName.trim(), color: selectedColor })
      });
      const data = await res.json();
      if (data.success) {
        setFolderName('');
        onSuccess();
        onClose();
      } else {
        setError(data.message || 'فشل إنشاء المجلد');
      }
    } catch (err) {
      setError('حدث خطأ بالاتصال مع الخادم');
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
            <FolderPlus className="w-5 h-5 text-emerald-500" />
            <h2 className="text-base font-bold">إنشاء مجلد جديد في الأرشيف</h2>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800">
            <X className="w-5 h-5 text-slate-400" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold mb-1.5 text-slate-700 dark:text-slate-300">
              اسم المجلد:
            </label>
            <input
              type="text"
              placeholder="مثال: عقود المشاريع 2026"
              value={folderName}
              onChange={(e) => setFolderName(e.target.value)}
              className={`w-full p-2.5 text-xs font-semibold rounded-xl border focus:outline-none focus:ring-2 focus:ring-emerald-500 ${
                darkMode ? 'bg-slate-800 border-slate-700 text-slate-100' : 'bg-slate-50 border-slate-200 text-slate-800'
              }`}
            />
          </div>

          <div>
            <label className="block text-xs font-bold mb-1.5 text-slate-700 dark:text-slate-300 flex items-center gap-1">
              <Palette className="w-3.5 h-3.5 text-amber-500" /> اختر لون تمييز المجلد:
            </label>
            <div className="flex items-center gap-2">
              {COLORS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setSelectedColor(c.id)}
                  className={`w-7 h-7 rounded-full transition-transform ${
                    selectedColor === c.id ? 'scale-125 ring-2 ring-white ring-offset-2 ring-offset-slate-900' : 'opacity-70 hover:opacity-100'
                  }`}
                  style={{ backgroundColor: c.id }}
                  title={c.label}
                />
              ))}
            </div>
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
              className="px-5 py-2 text-xs font-bold rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-600/20"
            >
              حفظ المجلد
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
