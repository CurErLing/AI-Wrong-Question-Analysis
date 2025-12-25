
import React from 'react';
import { AnalysisResult, ErrorType } from '../types';

interface Props {
  analysis: AnalysisResult;
  onGeneratePractice: () => void;
  onReUpload: () => void;
  isGenerating: boolean;
}

export const AnalysisDisplay: React.FC<Props> = ({ analysis, onGeneratePractice, onReUpload, isGenerating }) => {
  const getErrorTypeColor = (type: string) => {
    switch(type) {
      case ErrorType.KNOWLEDGE: return 'bg-red-100 text-red-700';
      case ErrorType.LOGIC: return 'bg-amber-100 text-amber-700';
      case ErrorType.CALCULATION: return 'bg-blue-100 text-blue-700';
      case ErrorType.COMPREHENSION: return 'bg-purple-100 text-purple-700';
      default: return 'bg-slate-100 text-slate-700';
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Basic Info */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <h4 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4">错题详情</h4>
          <div className="space-y-4">
            <div>
              <span className="text-xs font-semibold text-slate-500">原题内容：</span>
              <p className="mt-1 text-slate-800 leading-relaxed">{analysis.questionContent}</p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <span className="text-xs font-semibold text-slate-500">学生回答：</span>
                <p className="mt-1 text-red-600 font-medium">{analysis.studentAnswer}</p>
              </div>
              <div>
                <span className="text-xs font-semibold text-slate-500">正确答案：</span>
                <p className="mt-1 text-green-600 font-medium">{analysis.correctAnswer}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Diagnostic Results */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <h4 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4">诊断报告</h4>
          <div className="space-y-4">
            <div>
              <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold ${getErrorTypeColor(analysis.errorType)}`}>
                {analysis.errorType}
              </span>
            </div>
            <div>
              <span className="text-xs font-semibold text-slate-500">错误原因分析：</span>
              <p className="mt-1 text-slate-700 text-sm leading-relaxed">{analysis.errorReason}</p>
            </div>
            <div>
              <span className="text-xs font-semibold text-slate-500">薄弱知识点：</span>
              <div className="mt-2 flex flex-wrap gap-2">
                {analysis.weakKnowledgePoints.map((point, idx) => (
                  <span key={idx} className="bg-slate-100 text-slate-600 px-2 py-1 rounded text-xs border border-slate-200">
                    {point}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-indigo-50 p-6 rounded-2xl border border-indigo-100">
        <h4 className="text-sm font-bold text-indigo-400 uppercase tracking-wider mb-2">教学建议</h4>
        <p className="text-indigo-900 leading-relaxed italic">
          &ldquo;{analysis.suggestedFocus}&rdquo;
        </p>
      </div>

      <div className="flex flex-col md:flex-row justify-center items-center gap-4 mt-8">
        <button
          onClick={onReUpload}
          className="flex items-center gap-2 px-8 py-4 rounded-2xl font-bold bg-white text-slate-600 border border-slate-200 hover:bg-slate-50 hover:text-indigo-600 hover:border-indigo-200 transition-all shadow-sm active:scale-95"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v3.25a1 1 0 11-2 0V13.003a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z" clipRule="evenodd" />
          </svg>
          继续分析下一题
        </button>

        <button
          onClick={onGeneratePractice}
          disabled={isGenerating}
          className={`
            flex items-center gap-3 px-10 py-4 rounded-2xl font-bold transition-all
            ${isGenerating ? 'bg-slate-300 text-slate-500 cursor-not-allowed' : 'bg-slate-900 text-white hover:bg-black shadow-xl hover:shadow-2xl active:scale-95'}
          `}
        >
          {isGenerating ? (
            <>
              <svg className="animate-spin h-5 w-5 text-indigo-500" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              正在构建练习...
            </>
          ) : (
            <>
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11a1 1 0 10-2 0v2H7a1 1 0 100 2h2v2a1 1 0 102 0v-2h2a1 1 0 100-2h-2V7z" clipRule="evenodd" />
              </svg>
              生成针对性练习题
            </>
          )}
        </button>
      </div>
    </div>
  );
};
