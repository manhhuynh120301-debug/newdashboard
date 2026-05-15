/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useEffect, useRef } from 'react';
import { 
  LayoutDashboard, 
  BarChart3, 
  FileText, 
  Settings, 
  Plus, 
  Minus, 
  TrendingUp, 
  TrendingDown, 
  Download, 
  Moon, 
  Sun, 
  Briefcase,
  Search,
  Clock,
  AlertCircle,
  Menu,
  X,
  ArrowUp,
  ArrowDown,
  CheckCircle2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/** Utility for tailwind classes */
function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// --- Types ---

interface MonthlyStats {
  month: string;
  samples: number;
  workDays: number;
  lateDays: number;
  forgotDays: number;
}

// --- Mock Data / Initial State ---

const INITIAL_STATS: MonthlyStats = {
  month: 'Tháng 05',
  samples: 1250,
  workDays: 22,
  lateDays: 2,
  forgotDays: 1,
};

const PREV_STATS_INITIAL: MonthlyStats = {
  month: 'Tháng 04',
  samples: 1100,
  workDays: 21,
  lateDays: 3,
  forgotDays: 2,
};

// --- Components ---

const AnimatedNumber = ({ value, prefix = '', suffix = '' }: { value: number, prefix?: string, suffix?: string }) => {
  const [displayValue, setDisplayValue] = useState(0);
  
  useEffect(() => {
    const duration = 1000;
    const steps = 60;
    const stepValue = (value - displayValue) / steps;
    let current = displayValue;
    let timer = setInterval(() => {
      current += stepValue;
      if ((stepValue > 0 && current >= value) || (stepValue < 0 && current <= value)) {
        setDisplayValue(value);
        clearInterval(timer);
      } else {
        setDisplayValue(Math.floor(current));
      }
    }, duration / steps);
    
    return () => clearInterval(timer);
  }, [value]);

  return <>{prefix}{displayValue.toLocaleString()}{suffix}</>;
};

const StatCard = ({ 
  title, 
  value, 
  icon: Icon, 
  prevValue, 
  colorClass, 
  glowColor,
  unit = '',
  usePercentage = false,
  isInverse = false,
  rotation = "rotate-0"
}: { 
  title: string; 
  value: number; 
  icon: any; 
  prevValue?: number;
  colorClass: string;
  glowColor: string;
  unit?: string;
  usePercentage?: boolean;
  isInverse?: boolean;
  rotation?: string;
}) => {
  const hasComparison = prevValue !== undefined && prevValue !== null;
  const diff = hasComparison ? value - prevValue : 0;
  const percentChange = hasComparison && prevValue !== 0 ? (diff / prevValue) * 100 : 0;
  
  // Normal KPI (Samples, WorkDays): Up is Green, Down is Red
  // Inverse KPI (LateDays, ForgotDays): Down is Green, Up is Red
  const isImproved = isInverse ? diff < 0 : diff > 0;
  const isNeutral = diff === 0;
  const isUp = diff > 0;

  return (
    <motion.div 
      whileHover={{ y: -12, scale: 1.02, boxShadow: "0 40px 80px -15px rgba(0, 0, 0, 0.12), 0 25px 50px -20px rgba(0, 0, 0, 0.08)" }}
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      className="group bg-white dark:bg-slate-900 rounded-[2.5rem] p-9 shadow-[0_20px_60px_-15px_rgba(0,0,0,0.07),0_15px_30px_-12px_rgba(0,0,0,0.03)] dark:shadow-none border border-white dark:border-slate-800/60 flex flex-col transition-all duration-500 relative overflow-hidden h-full ring-1 ring-slate-200/50 dark:ring-white/5"
    >
      {/* Decorative Blur background */}
      <div className={cn(
        "absolute -right-6 -top-6 w-32 h-32 blur-[60px] opacity-10 transition-opacity group-hover:opacity-20",
        glowColor
      )} />

      <div className="flex justify-between items-start mb-6">
        <div className={cn(
          "w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg transform transition-all duration-500",
          rotation,
          "group-hover:rotate-0",
          colorClass,
          "relative"
        )}>
          <div className={cn("absolute inset-0 rounded-2xl blur-lg opacity-40 animate-pulse", glowColor)} />
          <div className={cn("absolute inset-0 rounded-2xl blur-xl opacity-20", glowColor)} />
          <Icon className="w-7 h-7 text-white relative z-10 drop-shadow-[0_0_8px_rgba(255,255,255,0.4)]" />
        </div>
      </div>

      <div className="space-y-3 mb-4">
        <div className="flex items-center gap-2">
          <div className={cn("w-1 h-3.5 rounded-full", colorClass)} />
          <p className="text-slate-900 dark:text-slate-100 text-[13px] font-bold uppercase tracking-tight">{title}</p>
        </div>
        <h3 className="text-4xl font-black text-slate-900 dark:text-white tracking-tighter flex items-baseline gap-1.5">
          <AnimatedNumber value={value} />
          <span className="text-sm font-bold text-slate-300 dark:text-slate-600 uppercase tracking-tighter">{unit}</span>
        </h3>
      </div>

      {hasComparison && (
        <div className="mt-auto pt-4 border-t border-slate-50 dark:border-slate-800/50 space-y-2">
          <p className="text-[11px] font-medium text-slate-400 dark:text-slate-500 flex items-center gap-1.5">
            tháng trước <span className="text-slate-600 dark:text-slate-300 font-bold">{prevValue}</span>
          </p>
          <div className={cn(
            "flex items-center gap-1 px-2.5 py-1 rounded-xl text-[11px] font-black w-fit transition-colors",
            isImproved 
              ? "text-emerald-600 bg-emerald-50 dark:bg-emerald-500/10" 
              : isNeutral 
                ? "text-amber-600 bg-amber-50 dark:bg-amber-500/10 border border-amber-100/50 dark:border-amber-500/20" 
                : "text-rose-600 bg-rose-50 dark:bg-rose-500/10"
          )}>
            {isUp ? <ArrowUp className="w-3 h-3 stroke-[3px]" /> : diff < 0 ? <ArrowDown className="w-3 h-3 stroke-[3px]" /> : null}
            {isNeutral ? 'DUY TRÌ' : (
              usePercentage 
                ? `${isUp ? '+' : ''}${percentChange.toFixed(1)}%`
                : `${isUp ? '+' : ''}${diff} ${unit || 'ngày'}`
            )}
          </div>
        </div>
      )}
    </motion.div>
  );
};

export default function App() {
  const [currentStats, setCurrentStats] = useState<MonthlyStats>(INITIAL_STATS);
  const [prevStats, setPrevStats] = useState<MonthlyStats | null>(PREV_STATS_INITIAL);
  const [employeeName, setEmployeeName] = useState('Nguyễn Văn A');
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [activeTab, setActiveTab] = useState('Overview');
  const dashboardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  const handleExportPNG = async () => {
    if (dashboardRef.current) {
      const canvas = await html2canvas(dashboardRef.current, {
        backgroundColor: isDarkMode ? '#18181b' : '#ffffff',
        scale: 2,
      });
      const link = document.createElement('a');
      link.download = `dashboard-${currentStats.month}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    }
  };

  const handleExportPDF = async () => {
    if (dashboardRef.current) {
      const canvas = await html2canvas(dashboardRef.current, {
        backgroundColor: isDarkMode ? '#020617' : '#ffffff',
        scale: 2,
      });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const imgProps = pdf.getImageProperties(imgData);
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, Math.min(pdfHeight, pdf.internal.pageSize.getHeight()));
      pdf.save(`dashboard-${currentStats.month}.pdf`);
    }
  };

  const navItems = [
    { id: 'Overview', icon: LayoutDashboard, label: 'Tổng quan' },
    { id: 'Analytics', icon: BarChart3, label: 'Phân tích' },
    { id: 'Reports', icon: FileText, label: 'Báo cáo' },
    { id: 'Settings', icon: Settings, label: 'Cài đặt' },
  ];

  return (
    <div className="min-h-screen bg-[#f8fafc] dark:bg-slate-950 flex font-sans transition-colors duration-300">
      {/* Sidebar */}
      <AnimatePresence>
        {isSidebarOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsSidebarOpen(false)}
            className="fixed inset-0 bg-slate-900/20 backdrop-blur-sm z-40 md:hidden"
          />
        )}
      </AnimatePresence>

      <aside 
        className={cn(
          "fixed md:sticky top-0 left-0 h-screen bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 transition-all duration-300 z-50 flex flex-col",
          isSidebarOpen ? "w-64 translate-x-0" : "w-20 -translate-x-full md:translate-x-0"
        )}
      >
        <div className="p-6 flex items-center justify-between">
          <div className={cn("flex items-center gap-3 transition-opacity duration-300", !isSidebarOpen && "opacity-0 invisible")}>
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center font-bold text-white shadow-lg shadow-indigo-100 dark:shadow-none text-sm">W</div>
            <span className="font-bold text-xl tracking-tight text-slate-800 dark:text-white">WorkStat</span>
          </div>
          <button 
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-500 transition-colors"
          >
            {isSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        <nav className="mt-4 px-4 space-y-1.5 flex-1">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={cn(
                "w-full flex items-center gap-3 p-2.5 rounded-xl transition-all group relative",
                activeTab === item.id 
                  ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300 font-medium" 
                  : "text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white"
              )}
            >
              <item.icon className="w-5 h-5 shrink-0" />
              {isSidebarOpen && <span>{item.label}</span>}
              {!isSidebarOpen && activeTab === item.id && (
                <div className="absolute left-16 bg-slate-900 text-white text-xs px-2 py-1 rounded shadow-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-50">
                  {item.label}
                </div>
              )}
            </button>
          ))}
        </nav>

        <div className="mt-auto p-4 border-t border-slate-100 dark:border-slate-800">
          <div className={cn("p-4 bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-slate-100 dark:border-slate-700 transition-all", !isSidebarOpen && "opacity-0 invisible h-0 p-0 overflow-hidden")}>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Gói tài khoản</p>
            <p className="text-sm font-bold text-slate-700 dark:text-slate-300">Pro Monthly</p>
            <div className="w-full bg-slate-200 dark:bg-slate-700 h-1.5 rounded-full mt-3 overflow-hidden">
              <div className="bg-indigo-500 h-full w-2/3"></div>
            </div>
          </div>
          
          <button
            onClick={() => setIsDarkMode(!isDarkMode)}
            className={cn(
              "w-full mt-4 flex items-center gap-4 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all",
              !isSidebarOpen && "justify-center"
            )}
          >
            {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            {isSidebarOpen && <span className="font-medium text-sm">{isDarkMode ? 'Sáng' : 'Tối'}</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-full overflow-hidden flex flex-col">
        <header className="px-10 py-6 flex items-center justify-end bg-transparent">
          <button 
            onClick={handleExportPNG}
            className="flex items-center gap-2 px-6 py-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-sm font-bold hover:bg-slate-50 dark:hover:bg-slate-700 transition-all text-slate-700 dark:text-slate-200 shadow-xl shadow-slate-200/50 dark:shadow-none"
          >
            <Download className="w-5 h-5" />
            Xuất Báo Cáo
          </button>
        </header>

        <div className="px-6 py-4 space-y-6 flex-1 min-h-0 overflow-y-auto pb-12">
          {/* Top Meta Input Section (Settings/Control Panel) */}
          <motion.section 
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="max-w-6xl mx-auto bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl p-8 rounded-[2rem] border border-white dark:border-slate-800 shadow-xl shadow-slate-200/20 dark:shadow-none"
          >
            <div className="flex items-center gap-4 mb-6">
              <div className="p-3 bg-indigo-50 dark:bg-indigo-900/40 rounded-2xl">
                <Settings className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
              </div>
              <div>
                <h3 className="text-lg font-black text-slate-900 dark:text-white">Cài đặt báo cáo</h3>
                <p className="text-slate-400 font-medium text-xs">Cấu hình thông tin hiển thị trên báo cáo</p>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-2">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-tight ml-1">Nhân viên</label>
                <input 
                  type="text" 
                  value={employeeName}
                  onChange={e => setEmployeeName(e.target.value)}
                  placeholder="Họ và tên..."
                  className="w-full px-5 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-bold focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all text-sm"
                />
              </div>
              <div className="space-y-2">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-tight ml-1">Kỳ báo cáo</label>
                <input 
                  type="text" 
                  value={currentStats.month}
                  onChange={e => setCurrentStats({...currentStats, month: e.target.value})}
                  className="w-full px-5 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-bold focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all text-sm"
                />
              </div>
              <div className="space-y-2 relative">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-tight ml-1 flex justify-between">
                  Đối chiếu
                  <button 
                    onClick={() => setPrevStats(prevStats ? null : PREV_STATS_INITIAL)}
                    className={cn(
                      "text-[10px] font-bold transition-colors uppercase tracking-tight",
                      prevStats ? "text-rose-500" : "text-indigo-600"
                    )}
                  >
                    {prevStats ? 'Gỡ bỏ' : 'Bật so sánh'}
                  </button>
                </label>
                <div className="relative">
                  <input 
                    type="text" 
                    disabled={!prevStats}
                    value={prevStats?.month || ''}
                    placeholder={prevStats ? "Kỳ so sánh..." : "Tắt đối chiếu"}
                    onChange={e => prevStats && setPrevStats({...prevStats, month: e.target.value})}
                    className={cn(
                       "w-full px-5 py-3 rounded-xl border font-bold focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all text-sm",
                      prevStats 
                        ? "bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white" 
                        : "bg-slate-100 dark:bg-slate-900/50 border-transparent text-slate-400 cursor-not-allowed italic font-normal"
                    )}
                  />
                  {!prevStats && <Minus className="absolute right-6 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />}
                </div>
              </div>
            </div>
          </motion.section>

          {/* This container will be exported as the actual Report PNG */}
          <div ref={dashboardRef} className="max-w-6xl mx-auto space-y-8 bg-slate-50/40 dark:bg-slate-950 p-10 rounded-[3rem] shadow-sm ring-1 ring-slate-100 dark:ring-slate-800">
            {/* REPORT HEADER */}
            <header className="px-4 pt-2 pb-10 border-b border-slate-200/60 dark:border-slate-800/60">
              <h1 className="text-4xl font-black text-slate-900 dark:text-white tracking-tight leading-tight uppercase">BÁO CÁO THÁNG - IPC</h1>
              <p className="text-base font-semibold text-slate-400 dark:text-slate-500 mt-1 uppercase tracking-wide">{employeeName || 'NGƯỜI DÙNG'}</p>
            </header>

            {/* KPI Section */}
            <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            <StatCard 
              title="Số mẫu phân tích"
              value={currentStats.samples}
              prevValue={prevStats?.samples}
              icon={CheckCircle2}
              colorClass="bg-gradient-to-br from-blue-500 to-blue-700"
              glowColor="bg-blue-500"
              unit="mẫu"
              usePercentage
              rotation="rotate-[-8deg]"
            />
            <StatCard 
              title="Số ngày làm"
              value={currentStats.workDays}
              prevValue={prevStats?.workDays}
              icon={Briefcase}
              colorClass="bg-gradient-to-br from-emerald-400 to-emerald-600"
              glowColor="bg-emerald-500"
              unit="ngày"
              rotation="rotate-[8deg]"
            />
            <StatCard 
              title="Số ngày đi trễ"
              value={currentStats.lateDays}
              prevValue={prevStats?.lateDays}
              icon={Clock}
              colorClass="bg-gradient-to-br from-orange-400 to-orange-600"
              glowColor="bg-orange-500"
              unit="ngày"
              isInverse
              rotation="rotate-[-8deg]"
            />
            <StatCard 
              title="Số ngày quên chấm"
              value={currentStats.forgotDays}
              prevValue={prevStats?.forgotDays}
              icon={AlertCircle}
              colorClass="bg-gradient-to-br from-rose-500 to-rose-700"
              glowColor="bg-rose-500"
              unit="ngày"
              isInverse
              rotation="rotate-[8deg]"
            />
          </section>
          </div>

          {/* Input Panel Section - Data Detail */}
          <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-6 pt-4">
            {/* Current Month Panel */}
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-white/50 dark:bg-slate-900/50 backdrop-blur-md p-7 rounded-[2rem] border border-slate-200 dark:border-slate-800 shadow-xl shadow-slate-200/40 dark:shadow-none"
            >
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-indigo-100 dark:bg-indigo-900/50 rounded-xl">
                  <Plus className="w-5 h-5 text-indigo-600" />
                </div>
                <h3 className="text-lg font-bold text-slate-800 dark:text-white uppercase tracking-tight">DỮ LIỆU {currentStats.month.toUpperCase()}</h3>
              </div>
              
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-bold text-slate-400 uppercase tracking-tight ml-1">Số mẫu</label>
                    <input 
                      type="number" 
                      value={currentStats.samples}
                      onChange={e => setCurrentStats({...currentStats, samples: parseInt(e.target.value) || 0})}
                      className="w-full px-4 py-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-medium focus:ring-4 focus:ring-indigo-500/10 text-slate-900 dark:text-white"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-bold text-slate-400 uppercase tracking-tight ml-1">Ngày làm</label>
                    <input 
                      type="number" 
                      value={currentStats.workDays}
                      onChange={e => setCurrentStats({...currentStats, workDays: parseInt(e.target.value) || 0})}
                      className="w-full px-4 py-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-medium focus:ring-4 focus:ring-indigo-500/10 text-slate-900 dark:text-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-bold text-slate-400 uppercase tracking-tight ml-1">Đi trễ</label>
                    <input 
                      type="number" 
                      value={currentStats.lateDays}
                      onChange={e => setCurrentStats({...currentStats, lateDays: parseInt(e.target.value) || 0})}
                      className="w-full px-4 py-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-medium focus:ring-4 focus:ring-indigo-500/10 text-slate-900 dark:text-white"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-bold text-slate-400 uppercase tracking-tight ml-1">Quên CC</label>
                    <input 
                      type="number" 
                      value={currentStats.forgotDays}
                      onChange={e => setCurrentStats({...currentStats, forgotDays: parseInt(e.target.value) || 0})}
                      className="w-full px-4 py-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-medium focus:ring-4 focus:ring-indigo-500/10 text-slate-900 dark:text-white"
                    />
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Previous Month Panel */}
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-white/50 dark:bg-slate-900/50 backdrop-blur-md p-7 rounded-[2rem] border border-slate-200 dark:border-slate-800 shadow-xl shadow-slate-200/40 dark:shadow-none"
            >
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-slate-100 dark:bg-slate-800 rounded-xl">
                    <BarChart3 className="w-5 h-5 text-slate-500" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-800 dark:text-white uppercase tracking-tight">DỮ LIỆU {prevStats?.month?.toUpperCase() || 'SO SÁNH'}</h3>
                </div>
              </div>
              
              {prevStats ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-[11px] font-bold text-slate-400 uppercase tracking-tight ml-1">Số mẫu</label>
                      <input 
                        type="number" 
                        value={prevStats.samples}
                        onChange={e => setPrevStats({...prevStats, samples: parseInt(e.target.value) || 0})}
                        className="w-full px-4 py-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-medium focus:ring-4 focus:ring-indigo-500/10 text-slate-900 dark:text-white"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[11px] font-bold text-slate-400 uppercase tracking-tight ml-1">Ngày làm</label>
                      <input 
                        type="number" 
                        value={prevStats.workDays}
                        onChange={e => setPrevStats({...prevStats, workDays: parseInt(e.target.value) || 0})}
                        className="w-full px-4 py-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-medium focus:ring-4 focus:ring-indigo-500/10 text-slate-900 dark:text-white"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-[11px] font-bold text-slate-400 uppercase tracking-tight ml-1">Đi trễ</label>
                      <input 
                        type="number" 
                        value={prevStats.lateDays}
                        onChange={e => setPrevStats({...prevStats, lateDays: parseInt(e.target.value) || 0})}
                        className="w-full px-4 py-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-medium focus:ring-4 focus:ring-indigo-500/10 text-slate-900 dark:text-white"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[11px] font-bold text-slate-400 uppercase tracking-tight ml-1">Quên CC</label>
                      <input 
                        type="number" 
                        value={prevStats.forgotDays}
                        onChange={e => setPrevStats({...prevStats, forgotDays: parseInt(e.target.value) || 0})}
                        className="w-full px-4 py-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-medium focus:ring-4 focus:ring-indigo-500/10 text-slate-900 dark:text-white"
                      />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="h-full min-h-[160px] flex flex-col items-center justify-center border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-[2rem] bg-slate-50/50 dark:bg-slate-800/20 text-slate-400">
                  <BarChart3 className="w-10 h-10 mb-3 opacity-20" />
                  <p className="text-xs font-semibold max-w-[160px] text-center">Bật đối chiếu tại bảng cài đặt để nhập liệu so sánh</p>
                </div>
              )}
            </motion.div>
          </div>

          {/* Summary Bar */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-indigo-900 dark:bg-indigo-950 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4"
          >
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-full bg-indigo-500/30 flex items-center justify-center text-indigo-100">
                <TrendingUp className="w-5 h-5" />
              </div>
              <div>
                <p className="text-white font-bold text-sm">Tuyệt vời! Hiệu suất của bạn đang rất ổn định.</p>
                <p className="text-indigo-300 text-xs">Bạn đang đứng trong top nhân viên có chỉ số hoàn thành tốt nhất của phòng.</p>
              </div>
            </div>
            <div className="px-4 py-1.5 bg-indigo-500/20 border border-indigo-500/30 rounded-lg shrink-0">
              <span className="text-xs font-bold text-white uppercase tracking-wider">Chỉ số: 9.4/10</span>
            </div>
          </motion.div>
        </div>

        <footer className="px-8 py-6 text-center text-slate-400 dark:text-slate-600 text-xs">
          <p>© 2026 WorkStat Analytics. Professional Tracking Interface.</p>
        </footer>
      </main>
    </div>
  );
}

