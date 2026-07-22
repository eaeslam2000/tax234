import React from 'react';
import { Trash2, FolderInput, RotateCcw, X, CheckSquare, Download } from 'lucide-react';

interface BulkActionBarProps {
  selectedCount: number;
  onClearSelection: () => void;
  onBulkTrash: () => void;
  onBulkRestore?: () => void;
  onBulkMove: () => void;
  onBulkDeletePermanent?: () => void;
  isTrashMode?: boolean;
}

export const BulkActionBar: React.FC<BulkActionBarProps> = ({
  selectedCount,
  onClearSelection,
  onBulkTrash,
  onBulkRestore,
  onBulkMove,
  onBulkDeletePermanent,
  isTrashMode = false
}) => {
  if (selectedCount === 0) return null;

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 bg-slate-900/95 text-white border border-slate-700 p-3 px-5 rounded-2xl shadow-2xl backdrop-blur-md flex items-center gap-4 animate-in slide-in-from-bottom-5">
      
      <div className="flex items-center gap-2 border-l border-slate-700 pl-4">
        <CheckSquare className="w-4 h-4 text-blue-400" />
        <span className="text-xs font-bold">تم تحديد {selectedCount} عناصر</span>
      </div>

      <div className="flex items-center gap-2">
        {!isTrashMode ? (
          <>
            <button
              onClick={onBulkMove}
              className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold flex items-center gap-1.5 border border-slate-700 transition-colors"
            >
              <FolderInput className="w-3.5 h-3.5 text-blue-400" />
              <span>نقل المحدد</span>
            </button>

            <button
              onClick={onBulkTrash}
              className="px-3 py-1.5 rounded-xl bg-rose-600/20 hover:bg-rose-600 text-rose-300 hover:text-white text-xs font-bold flex items-center gap-1.5 border border-rose-500/30 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>حذف لسلة المهملات</span>
            </button>
          </>
        ) : (
          <>
            <button
              onClick={onBulkRestore}
              className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-bold flex items-center gap-1.5 shadow transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>استرجاع الكل</span>
            </button>

            <button
              onClick={onBulkDeletePermanent}
              className="px-3 py-1.5 rounded-xl bg-rose-600 text-white text-xs font-bold flex items-center gap-1.5 shadow transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>حذف نهائي</span>
            </button>
          </>
        )}
      </div>

      <button
        onClick={onClearSelection}
        className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white"
        title="إلغاء التحديد"
      >
        <X className="w-4 h-4" />
      </button>

    </div>
  );
};
