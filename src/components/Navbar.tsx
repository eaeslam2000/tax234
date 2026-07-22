import React from 'react';
import { 
  FolderArchive, 
  Search, 
  Sun, 
  Moon, 
  Download, 
  HardDrive, 
  CheckCircle2, 
  User, 
  LogOut,
  Sparkles
} from 'lucide-react';
import { AppUser } from '../types';

interface NavbarProps {
  darkMode: boolean;
  setDarkMode: (val: boolean) => void;
  currentUser: AppUser;
  setCurrentUser: (user: AppUser) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  onOpenElectronModal: () => void;
}

const SAMPLE_USERS: AppUser[] = [
  { id: 'user-1', name: 'محمد أحمد', role: 'مدير النظام (Admin)', avatar: 'م' },
  { id: 'user-2', name: 'أحمد علي', role: 'رئيس قسم الموارد البشرية', avatar: 'أ' },
  { id: 'user-3', name: 'سارة محمود', role: 'المحاسبة والمالية', avatar: 'س' },
  { id: 'user-4', name: 'عمر خالد', role: 'مسؤول الأرشيف', avatar: 'ع' }
];

export const Navbar: React.FC<NavbarProps> = ({
  darkMode,
  setDarkMode,
  currentUser,
  setCurrentUser,
  searchQuery,
  setSearchQuery,
  onOpenElectronModal
}) => {
  const [showUserDropdown, setShowUserDropdown] = React.useState(false);

  return (
    <header className={`sticky top-0 z-30 border-b transition-colors ${
      darkMode 
        ? 'bg-slate-900/95 border-slate-800 text-slate-100 backdrop-blur-md' 
        : 'bg-slate-900 text-white border-slate-800 shadow-md'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        
        {/* Brand & Title */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center text-white shadow-lg shadow-blue-500/20">
            <FolderArchive className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold tracking-tight">نظام الأرشيف الإلكتروني</h1>
              <span className="text-[10px] bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded-full flex items-center gap-1 font-mono">
                <CheckCircle2 className="w-3 h-3" /> Offline / SQLite Ready
              </span>
            </div>
            <p className="text-xs text-slate-400 hidden sm:block">إدارة وإيواء الملفات والوثائق المحلية والبحث السريع</p>
          </div>
        </div>

        {/* Global Search Bar */}
        <div className="flex-1 max-w-md relative hidden md:block">
          <Search className="w-4 h-4 absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="ابحث باسم الملف أو الوثيقة في الأرشيف..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-4 pr-10 py-2 text-sm rounded-xl bg-slate-800/80 border border-slate-700/70 text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
          />
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Electron Desktop Package Export Button */}
          <button
            onClick={onOpenElectronModal}
            className="px-3 py-1.5 text-xs font-medium rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white flex items-center gap-1.5 shadow-sm transition-all"
            title="تنزيل حزمة تطبيق سطح المكتب Electron .exe"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">حزمة سطح المكتب (.exe)</span>
            <span className="lg:hidden">.exe</span>
          </button>

          {/* Dark / Light Toggle */}
          <button
            onClick={() => setDarkMode(!darkMode)}
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
            title={darkMode ? 'التحويل للوضع الفاتح' : 'التحويل للوضع الداكن'}
          >
            {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-300" />}
          </button>

          {/* User Profile Dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowUserDropdown(!showUserDropdown)}
              className="flex items-center gap-2 p-1.5 rounded-xl bg-slate-800/80 border border-slate-700 hover:bg-slate-700/80 transition-all text-right"
            >
              <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-amber-500 to-orange-500 flex items-center justify-center font-bold text-slate-950 text-sm shadow">
                {currentUser.avatar}
              </div>
              <div className="hidden sm:block text-right text-xs">
                <div className="font-semibold text-slate-200">{currentUser.name}</div>
                <div className="text-[10px] text-slate-400 truncate max-w-[100px]">{currentUser.role}</div>
              </div>
            </button>

            {showUserDropdown && (
              <div className="absolute left-0 mt-2 w-64 rounded-xl bg-slate-800 border border-slate-700 shadow-2xl p-2 z-50 text-slate-200 text-xs animate-in fade-in slide-in-from-top-2">
                <div className="px-3 py-2 border-b border-slate-700 font-semibold text-slate-400">
                  تبديل حساب المستخدم الحالي:
                </div>
                <div className="py-1 space-y-1">
                  {SAMPLE_USERS.map((usr) => (
                    <button
                      key={usr.id}
                      onClick={() => {
                        setCurrentUser(usr);
                        setShowUserDropdown(false);
                      }}
                      className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-right transition-colors ${
                        currentUser.id === usr.id ? 'bg-blue-600/20 text-blue-400 font-bold border border-blue-500/30' : 'hover:bg-slate-700/60'
                      }`}
                    >
                      <div className="w-6 h-6 rounded-md bg-amber-500/20 text-amber-400 flex items-center justify-center font-bold text-xs">
                        {usr.avatar}
                      </div>
                      <div className="flex-1 overflow-hidden">
                        <div className="truncate">{usr.name}</div>
                        <div className="text-[10px] text-slate-400 truncate">{usr.role}</div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

        </div>
      </div>
    </header>
  );
};
