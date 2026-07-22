import React from 'react';
import { X, Share2, Copy, Check, Users, Shield, Link2, Trash2 } from 'lucide-react';
import { FileItem } from '../types';

interface ShareModalProps {
  file: FileItem | null;
  onClose: () => void;
  onSuccess: () => void;
  darkMode: boolean;
}

const AVAILABLE_USERS = [
  { id: 'user-2', name: 'أحمد علي', role: 'رئيس الموارد البشرية' },
  { id: 'user-3', name: 'سارة محمود', role: 'إدارة المالية والتدقيق' },
  { id: 'user-4', name: 'عمر خالد', role: 'مسؤول الأرشيف والوثائق' },
  { id: 'team-all', name: 'فريق العمل العام (All Staff)', role: 'مجموعة عمل' }
];

export const ShareModal: React.FC<ShareModalProps> = ({
  file,
  onClose,
  onSuccess,
  darkMode
}) => {
  const [selectedUser, setSelectedUser] = React.useState(AVAILABLE_USERS[0].id);
  const [role, setRole] = React.useState<'viewer' | 'editor'>('viewer');
  const [copiedLink, setCopiedLink] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);
  const [message, setMessage] = React.useState('');

  if (!file) return null;

  const shareLink = `${window.location.origin}/api/files/preview/${file.id}`;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(shareLink);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleAddShare = async () => {
    setSubmitting(true);
    const userObj = AVAILABLE_USERS.find(u => u.id === selectedUser);
    
    try {
      const res = await fetch(`/api/files/${file.id}/share`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: selectedUser,
          userName: userObj ? userObj.name : 'مستخدم',
          role
        })
      });
      const data = await res.json();
      if (data.success) {
        setMessage(`تمت مشاركة الملف بنجاح مع ${userObj?.name}`);
        onSuccess();
      }
    } catch (err) {
      setMessage('حدث خطأ أثناء حفظ مشاركة الملف');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRemoveShare = async (userId: string) => {
    try {
      const res = await fetch(`/api/files/${file.id}/share/${userId}`, {
        method: 'DELETE'
      });
      const data = await res.json();
      if (data.success) {
        onSuccess();
      }
    } catch (err) {}
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
      <div className={`relative w-full max-w-lg rounded-2xl border shadow-2xl p-6 ${
        darkMode ? 'bg-slate-900 border-slate-700 text-slate-100' : 'bg-white border-slate-200 text-slate-900'
      }`}>
        {/* Header */}
        <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-purple-500/10 text-purple-500">
              <Share2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold">مشاركة وإدارة صلاحيات الوثيقة</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate max-w-xs">{file.name}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-4">
          
          {/* Direct User Picker */}
          <div>
            <label className="block text-xs font-bold mb-1.5 text-slate-700 dark:text-slate-300">
              مشاركة مع مستخدم أو فريق عمل:
            </label>
            <div className="flex items-center gap-2">
              <select
                value={selectedUser}
                onChange={(e) => setSelectedUser(e.target.value)}
                className={`flex-1 p-2.5 text-xs font-semibold rounded-xl border focus:outline-none focus:ring-2 focus:ring-purple-500 ${
                  darkMode ? 'bg-slate-800 border-slate-700 text-slate-100' : 'bg-slate-50 border-slate-200 text-slate-800'
                }`}
              >
                {AVAILABLE_USERS.map(u => (
                  <option key={u.id} value={u.id}>👤 {u.name} - ({u.role})</option>
                ))}
              </select>

              <select
                value={role}
                onChange={(e) => setRole(e.target.value as 'viewer' | 'editor')}
                className={`w-28 p-2.5 text-xs font-semibold rounded-xl border focus:outline-none focus:ring-2 focus:ring-purple-500 ${
                  darkMode ? 'bg-slate-800 border-slate-700 text-slate-100' : 'bg-slate-50 border-slate-200 text-slate-800'
                }`}
              >
                <option value="viewer">عرض فقط</option>
                <option value="editor">تعديل وإدارة</option>
              </select>

              <button
                onClick={handleAddShare}
                disabled={submitting}
                className="px-4 py-2.5 bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs rounded-xl shadow-md shrink-0"
              >
                إضافة
              </button>
            </div>
          </div>

          {/* Currently Shared List */}
          {file.sharedWith && file.sharedWith.length > 0 && (
            <div className="p-3 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700">
              <div className="text-xs font-bold mb-2 text-slate-700 dark:text-slate-300 flex items-center gap-1">
                <Users className="w-3.5 h-3.5 text-purple-500" /> المستخدمين المشارك معهم حالياً:
              </div>
              <div className="space-y-1.5">
                {file.sharedWith.map((s) => (
                  <div key={s.userId} className="flex items-center justify-between p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs">
                    <span className="font-semibold">{s.userName}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] bg-purple-500/10 text-purple-600 dark:text-purple-400 px-2 py-0.5 rounded font-mono">
                        {s.role === 'editor' ? 'تعديل' : 'عرض'}
                      </span>
                      <button
                        onClick={() => handleRemoveShare(s.userId)}
                        className="text-rose-500 hover:text-rose-700 p-1"
                        title="إلغاء المشاركة"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Shareable Link Generator */}
          <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
            <label className="block text-xs font-bold mb-1.5 text-slate-700 dark:text-slate-300 flex items-center gap-1">
              <Link2 className="w-3.5 h-3.5 text-blue-500" /> رابط معاينة مباشر للمستند:
            </label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                readOnly
                value={shareLink}
                className={`flex-1 p-2 text-xs font-mono rounded-xl border dir-ltr truncate ${
                  darkMode ? 'bg-slate-950 border-slate-800 text-slate-400' : 'bg-slate-100 border-slate-300 text-slate-600'
                }`}
              />
              <button
                onClick={handleCopyLink}
                className="px-3 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 shrink-0"
              >
                {copiedLink ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                <span>{copiedLink ? 'تم النسخ' : 'نسخ الرابط'}</span>
              </button>
            </div>
          </div>

          {message && <p className="text-xs font-bold text-emerald-500">{message}</p>}

        </div>

        <div className="mt-6 flex justify-end pt-3 border-t border-slate-200 dark:border-slate-800">
          <button
            onClick={onClose}
            className="px-5 py-2 text-xs font-bold rounded-xl bg-slate-800 hover:bg-slate-700 text-white"
          >
            إغلاق
          </button>
        </div>
      </div>
    </div>
  );
};
