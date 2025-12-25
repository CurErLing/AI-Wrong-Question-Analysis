
import React from 'react';

interface Props {
  children: React.ReactNode;
  onOpenHistory: () => void;
}

export const Layout: React.FC<Props> = ({ children, onOpenHistory }) => {
  return (
    <div className="w-full max-w-5xl mx-auto px-6 py-10">
      <header className="mb-12 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <span className="bg-indigo-600 text-white text-[10px] font-black px-2 py-0.5 rounded uppercase tracking-widest shadow-lg shadow-indigo-100">
              V2.0 PRO
            </span>
            <h1 className="text-3xl font-black text-slate-900 tracking-tight">
              AI 错题教研助手
            </h1>
          </div>
          <p className="text-slate-400 text-sm font-medium">
            多维度学情诊断 & 智能梯度教研系统
          </p>
        </div>
        
        <div className="flex items-center gap-3">
          <button 
            onClick={onOpenHistory}
            className="flex items-center gap-2 px-5 py-2.5 bg-slate-900 text-white rounded-xl hover:bg-black transition-all shadow-xl shadow-slate-200 group"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-indigo-400 group-hover:scale-110 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span className="font-bold text-sm tracking-wide">学情历史</span>
          </button>
        </div>
      </header>
      
      <main className="relative">
        {children}
      </main>
      
      <footer className="mt-20 pt-8 border-t border-slate-100 text-center">
        <p className="text-slate-300 text-[10px] font-bold uppercase tracking-[0.2em]">
          &copy; 2024 AI Education Assistant &bull; Precise Diagnosis &bull; Intelligent Pedagogy
        </p>
      </footer>
    </div>
  );
};
