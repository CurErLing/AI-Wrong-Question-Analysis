
import React, { useState } from 'react';
import { PracticeProblem, Difficulty, Student, AnalysisResult } from '../types';

interface Props {
  problems: PracticeProblem[];
  student?: Student;
  analysis?: AnalysisResult;
  onReset: () => void;
}

export const PracticeDisplay: React.FC<Props> = ({ problems, student, analysis, onReset }) => {
  const [revealedIds, setRevealedIds] = useState<Set<string>>(new Set());
  const [includeAnswers, setIncludeAnswers] = useState(true);

  const toggleReveal = (id: string) => {
    const newRevealed = new Set(revealedIds);
    if (newRevealed.has(id)) {
      newRevealed.delete(id);
    } else {
      newRevealed.add(id);
    }
    setRevealedIds(newRevealed);
  };

  const getDifficultyBadge = (diff: string) => {
    switch(diff) {
      case Difficulty.EASY: return 'bg-emerald-100 text-emerald-700';
      case Difficulty.MEDIUM: return 'bg-sky-100 text-sky-700';
      case Difficulty.HARD: return 'bg-orange-100 text-orange-700';
      default: return 'bg-slate-100 text-slate-700';
    }
  };

  const handleExportMarkdown = () => {
    const dateStr = new Date().toLocaleDateString('zh-CN');
    let md = `# 【学情分析与强化训练单】\n\n`;
    md += `**学生姓名**：${student?.name || '未知'}  |  **年级**：${student?.grade || '未知'}  |  **日期**：${dateStr}\n\n`;
    
    if (analysis) {
      md += `## 一、诊断总结\n`;
      md += `- **错误类型**：${analysis.errorType}\n`;
      md += `- **薄弱知识点**：${analysis.weakKnowledgePoints.join('、')}\n`;
      md += `- **教学建议**：${analysis.suggestedFocus}\n\n`;
    }

    md += `## 二、强化训练\n\n`;
    problems.forEach((p, i) => {
      md += `### 第 ${i + 1} 题：${p.title} (${p.difficulty})\n`;
      md += `${p.content}\n\n`;
      if (includeAnswers) {
        md += `> **提示**：${p.hint}\n`;
        md += `> **解析**：${p.solution}\n\n`;
      }
      md += `---\n\n`;
    });

    const blob = new Blob([md], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${student?.name || '学生'}_错题强化训练_${dateStr}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Print-only Header */}
      <div className="hidden print:block mb-8 text-center border-b-2 border-slate-900 pb-4">
        <h1 className="text-2xl font-bold">【学情分析与强化训练单】</h1>
        <div className="flex justify-center gap-8 mt-4 text-sm">
          <span>学生：{student?.name}</span>
          <span>年级：{student?.grade}</span>
          <span>日期：{new Date().toLocaleDateString()}</span>
        </div>
      </div>

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-200 pb-6 print:hidden">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">个性化强化训练</h2>
          <p className="text-slate-500 text-sm mt-1">基于上次错题生成的 3 道针对性梯度练习</p>
        </div>
        
        <div className="flex flex-wrap gap-2">
          <div className="flex items-center gap-2 mr-4 bg-white px-3 py-2 rounded-xl border border-slate-200 shadow-sm">
            <input 
              type="checkbox" 
              id="include-answers" 
              checked={includeAnswers}
              onChange={(e) => setIncludeAnswers(e.target.checked)}
              className="w-4 h-4 text-indigo-600 rounded"
            />
            <label htmlFor="include-answers" className="text-xs font-semibold text-slate-600 cursor-pointer">含解析导出</label>
          </div>

          <button 
            onClick={handleExportMarkdown}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl text-slate-700 hover:bg-slate-50 hover:text-indigo-600 transition-all shadow-sm font-semibold text-sm"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            导出 Markdown
          </button>

          <button 
            onClick={handlePrint}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-all shadow-md shadow-indigo-100 font-semibold text-sm"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
            </svg>
            打印训练单
          </button>
        </div>
      </div>

      <div className="space-y-6">
        {problems.map((problem, index) => (
          <div key={problem.id} className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm relative overflow-hidden print:border-none print:shadow-none print:p-0 print:mb-12">
            <div className="absolute top-0 left-0 w-1.5 h-full bg-indigo-500 print:hidden"></div>
            
            <div className="flex justify-between items-start mb-4">
              <span className="text-slate-400 font-mono text-sm print:text-black print:font-bold">题目 #{index + 1}</span>
              <span className={`px-3 py-1 rounded-full text-[10px] font-bold print:border print:border-slate-300 ${getDifficultyBadge(problem.difficulty)}`}>
                {problem.difficulty}
              </span>
            </div>

            <h3 className="text-xl font-semibold text-slate-900 mb-4 print:text-lg">{problem.title}</h3>
            <div className="bg-slate-50 p-6 rounded-2xl text-slate-800 leading-relaxed mb-6 font-medium border border-slate-100 print:bg-white print:p-0 print:border-none">
              {problem.content}
            </div>

            <div className="flex flex-wrap gap-4 print:hidden">
              <button
                onClick={() => toggleReveal(problem.id)}
                className="px-4 py-2 bg-indigo-50 text-indigo-700 rounded-xl text-sm font-semibold hover:bg-indigo-100 transition-colors"
              >
                {revealedIds.has(problem.id) ? '隐藏解析' : '显示思路 & 答案'}
              </button>
            </div>

            {/* Answer Display Section */}
            {(revealedIds.has(problem.id) || (includeAnswers && typeof window !== 'undefined' && window.matchMedia('print').matches)) && (
              <div className={`mt-6 pt-6 border-t border-slate-100 space-y-4 animate-in slide-in-from-top-2 duration-300 print:block`}>
                <div className="flex gap-2">
                  <span className="text-indigo-500 font-bold shrink-0 print:text-black">思路提示:</span>
                  <p className="text-slate-600 text-sm italic print:text-black">{problem.hint}</p>
                </div>
                <div className="bg-emerald-50 p-4 rounded-xl border border-emerald-100 print:bg-white print:border-slate-200">
                  <span className="block text-emerald-800 font-bold text-xs uppercase mb-1 print:text-black">参考答案</span>
                  <p className="text-emerald-900 font-medium print:text-black">{problem.solution}</p>
                </div>
              </div>
            )}
            
            {/* Print-only placeholder for student to write */}
            <div className="hidden print:block mt-8 h-32 border-2 border-dashed border-slate-200 rounded-xl">
              <div className="p-2 text-[10px] text-slate-300 font-bold uppercase tracking-widest">答题区</div>
            </div>
          </div>
        ))}
      </div>

      <div className="flex justify-center pt-8 print:hidden">
        <button 
          onClick={onReset}
          className="px-8 py-3 bg-slate-900 text-white rounded-2xl font-bold hover:bg-black transition-all shadow-xl shadow-slate-200"
        >
          分析新题目
        </button>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        @media print {
          body { background: white !important; padding: 0 !important; }
          #root > div > aside, 
          #root > div > div > header,
          #root > div > div > main > div:not(.space-y-8),
          footer,
          .print\\:hidden { 
            display: none !important; 
          }
          #root > div > div {
            max-width: 100% !important;
            padding: 0 !important;
            margin: 0 !important;
          }
          .max-w-4xl { max-width: 100% !important; }
          .shadow-sm, .shadow-md, .shadow-xl { box-shadow: none !important; }
          .rounded-3xl, .rounded-2xl { border-radius: 0 !important; }
        }
      `}} />
    </div>
  );
};
