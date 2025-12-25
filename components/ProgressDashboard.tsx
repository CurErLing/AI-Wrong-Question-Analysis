
import React, { useMemo } from 'react';
import { HistoryItem, ErrorType } from '../types';

interface Props {
  history: HistoryItem[];
}

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#8b5cf6', '#ef4444', '#06b6d4'];

export const ProgressDashboard: React.FC<Props> = ({ history }) => {
  // 1. Data: Daily Analysis Count (Last 14 days)
  const trendData = useMemo(() => {
    const counts: Record<string, number> = {};
    const sortedHistory = [...history].sort((a, b) => a.timestamp - b.timestamp);
    
    // Last 14 days dates
    const dates = [];
    for (let i = 13; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      dates.push(d.toLocaleDateString('zh-CN', { month: 'numeric', day: 'numeric' }));
    }

    sortedHistory.forEach(item => {
      const date = new Date(item.timestamp).toLocaleDateString('zh-CN', { month: 'numeric', day: 'numeric' });
      counts[date] = (counts[date] || 0) + 1;
    });

    return dates.map(date => ({ name: date, count: counts[date] || 0 }));
  }, [history]);

  // 2. Data: Error Type Distribution
  const errorTypeData = useMemo(() => {
    const counts: Record<string, number> = {};
    let total = 0;
    history.forEach(item => {
      const type = item.analysis.errorType;
      counts[type] = (counts[type] || 0) + 1;
      total++;
    });
    return Object.entries(counts)
      .map(([name, value]) => ({ name, value, percent: total > 0 ? (value / total) * 100 : 0 }))
      .sort((a, b) => b.value - a.value);
  }, [history]);

  // 3. Data: Top Weak Knowledge Points
  const knowledgeData = useMemo(() => {
    const counts: Record<string, number> = {};
    history.forEach(item => {
      item.analysis.weakKnowledgePoints.forEach(kp => {
        counts[kp] = (counts[kp] || 0) + 1;
      });
    });
    // Get max value for scaling
    const maxVal = Math.max(...Object.values(counts), 1);
    
    return Object.entries(counts)
      .map(([name, count]) => ({ name, count, percent: (count / maxVal) * 100 }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
  }, [history]);

  // --- Custom Chart Components ---

  const AreaChart = ({ data }: { data: { name: string, count: number }[] }) => {
    const height = 200;
    const width = 600; // viewBox width
    const max = Math.max(...data.map(d => d.count), 5); // Minimum y-scale of 5
    const padding = 20;
    
    const points = data.map((d, i) => {
      const x = padding + (i / (data.length - 1)) * (width - 2 * padding);
      const y = height - padding - (d.count / max) * (height - 2 * padding);
      return `${x},${y}`;
    }).join(' ');

    const areaPath = `${points} ${width - padding},${height - padding} ${padding},${height - padding}`;

    return (
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full overflow-visible">
        {/* Grid lines */}
        {[0, 0.25, 0.5, 0.75, 1].map(t => {
           const y = height - padding - t * (height - 2 * padding);
           return <line key={t} x1={padding} y1={y} x2={width - padding} y2={y} stroke="#f1f5f9" strokeWidth="1" />;
        })}
        
        {/* Area */}
        <path d={`M ${points.split(' ')[0]} L ${areaPath} Z`} fill="rgba(99, 102, 241, 0.1)" />
        
        {/* Line */}
        <polyline points={points} fill="none" stroke="#6366f1" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        
        {/* Dots */}
        {data.map((d, i) => {
          const x = padding + (i / (data.length - 1)) * (width - 2 * padding);
          const y = height - padding - (d.count / max) * (height - 2 * padding);
          return (
             <g key={i} className="group">
               <circle cx={x} cy={y} r="4" fill="white" stroke="#6366f1" strokeWidth="2" className="group-hover:r-6 transition-all" />
               <rect x={x - 20} y={y - 30} width="40" height="20" rx="4" fill="#1e293b" className="opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
               <text x={x} y={y - 16} textAnchor="middle" fill="white" fontSize="10" className="opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">{d.count}</text>
               {/* Date Labels (every 2nd or 3rd to avoid clutter) */}
               {i % 2 === 0 && (
                 <text x={x} y={height} textAnchor="middle" fill="#94a3b8" fontSize="10">{d.name}</text>
               )}
             </g>
          );
        })}
      </svg>
    );
  };

  const DonutChart = ({ data }: { data: { name: string, value: number, percent: number }[] }) => {
    let cumulativePercent = 0;
    
    // If no data, show empty gray circle
    if (data.length === 0) {
      return (
        <div className="w-40 h-40 rounded-full border-8 border-slate-100 flex items-center justify-center">
           <span className="text-slate-300 text-xs">无数据</span>
        </div>
      );
    }

    const gradient = data.map((d, i) => {
      const start = cumulativePercent;
      cumulativePercent += d.percent;
      const color = COLORS[i % COLORS.length];
      return `${color} ${start}% ${cumulativePercent}%`;
    }).join(', ');

    return (
      <div className="flex flex-row items-center gap-8">
        <div 
          className="w-40 h-40 rounded-full shrink-0 relative"
          style={{ background: `conic-gradient(${gradient})` }}
        >
          <div className="absolute inset-4 bg-white rounded-full flex items-center justify-center shadow-inner">
             <div className="text-center">
               <span className="block text-2xl font-black text-slate-800">{history.length}</span>
               <span className="text-[10px] text-slate-400 uppercase font-bold">总题数</span>
             </div>
          </div>
        </div>
        
        <div className="flex-1 space-y-2">
           {data.map((d, i) => (
             <div key={i} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ background: COLORS[i % COLORS.length] }}></div>
                  <span className="text-slate-600 font-medium">{d.name}</span>
                </div>
                <span className="font-bold text-slate-800">{Math.round(d.percent)}%</span>
             </div>
           ))}
        </div>
      </div>
    );
  };

  if (history.length === 0) {
    return (
      <div className="bg-white p-12 rounded-[2rem] border border-slate-200 text-center shadow-xl shadow-slate-100/50">
        <div className="bg-slate-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
        </div>
        <h3 className="text-xl font-bold text-slate-800">暂无学情数据</h3>
        <p className="text-slate-400 mt-2">上传错题并完成分析后，系统将在此为您绘制多维度学情画像。</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Trend Chart */}
        <div className="bg-white p-8 rounded-[2rem] border border-slate-200 shadow-xl shadow-slate-100/50">
          <div className="flex items-center justify-between mb-8">
            <h4 className="text-sm font-black text-slate-400 uppercase tracking-widest">近两周学习趋势</h4>
            <span className="text-[10px] bg-indigo-50 text-indigo-600 px-2 py-1 rounded font-bold">活跃度分析</span>
          </div>
          <div className="h-64 w-full">
            <AreaChart data={trendData} />
          </div>
        </div>

        {/* Error Type Donut Chart */}
        <div className="bg-white p-8 rounded-[2rem] border border-slate-200 shadow-xl shadow-slate-100/50">
          <div className="flex items-center justify-between mb-8">
            <h4 className="text-sm font-black text-slate-400 uppercase tracking-widest">错误成因分布</h4>
            <span className="text-[10px] bg-emerald-50 text-emerald-600 px-2 py-1 rounded font-bold">诊断比率</span>
          </div>
          <div className="h-64 w-full flex items-center justify-center">
            <DonutChart data={errorTypeData} />
          </div>
        </div>

        {/* Knowledge Points Bar Chart */}
        <div className="bg-white p-8 rounded-[2rem] border border-slate-200 shadow-xl shadow-slate-100/50 lg:col-span-2">
          <div className="flex items-center justify-between mb-8">
            <h4 className="text-sm font-black text-slate-400 uppercase tracking-widest">Top 5 知识薄弱点</h4>
            <span className="text-[10px] bg-rose-50 text-rose-600 px-2 py-1 rounded font-bold">重点复习建议</span>
          </div>
          <div className="space-y-4">
            {knowledgeData.map((d, i) => (
              <div key={i} className="group">
                <div className="flex justify-between text-sm font-bold text-slate-700 mb-1">
                  <span>{d.name}</span>
                  <span className="text-slate-400">{d.count} 次</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden">
                  <div 
                    className="h-full rounded-full transition-all duration-1000 ease-out"
                    style={{ 
                      width: `${d.percent}%`, 
                      backgroundColor: COLORS[(i + 2) % COLORS.length] 
                    }}
                  />
                </div>
              </div>
            ))}
            {knowledgeData.length === 0 && (
               <p className="text-center text-slate-400 py-10">数据不足，无法生成知识点画像</p>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};
