
import React, { useState, useEffect } from 'react';
import { Layout } from './components/Layout';
import { FileUploader } from './components/FileUploader';
import { AnalysisDisplay } from './components/AnalysisDisplay';
import { PracticeDisplay } from './components/PracticeDisplay';
import { HistorySidebar } from './components/HistorySidebar';
import { StudentSidebar } from './components/StudentSidebar';
import { RightSidebar } from './components/RightSidebar';
import { ProgressDashboard } from './components/ProgressDashboard';
import { WorkflowState, AnalysisResult, PracticeProblem, HistoryItem, Student, KnowledgePoint, Attachment } from './types';
import { analyzeMistakeImage, generatePracticeProblems } from './services/geminiService';

const HISTORY_KEY = 'ai_teaching_assistant_history';
const STUDENTS_KEY = 'ai_teaching_assistant_students';
const KNOWLEDGE_KEY = 'ai_teaching_assistant_knowledge';
const STATE_KEY = 'ai_teaching_assistant_workflow_state';

const AVATAR_COLORS = [
  'bg-blue-500', 'bg-purple-500', 'bg-emerald-500', 'bg-rose-500', 'bg-amber-500', 'bg-cyan-500'
];

const App: React.FC = () => {
  const [students, setStudents] = useState<Student[]>(() => {
    const saved = localStorage.getItem(STUDENTS_KEY);
    return saved ? JSON.parse(saved) : [];
  });

  const [knowledgePoints, setKnowledgePoints] = useState<KnowledgePoint[]>(() => {
    const saved = localStorage.getItem(KNOWLEDGE_KEY);
    return saved ? JSON.parse(saved) : [];
  });

  const [history, setHistory] = useState<HistoryItem[]>(() => {
    const saved = localStorage.getItem(HISTORY_KEY);
    return saved ? JSON.parse(saved) : [];
  });

  const [state, setState] = useState<WorkflowState>(() => {
    const saved = localStorage.getItem(STATE_KEY);
    if (saved) return JSON.parse(saved);
    return { step: 'no-student' };
  });

  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'upload' | 'dashboard'>('upload');
  const [isGeneratingPractice, setIsGeneratingPractice] = useState(false);

  useEffect(() => { localStorage.setItem(STUDENTS_KEY, JSON.stringify(students)); }, [students]);
  // 注意：如果附件很大，localStorage 可能会溢出。实际生产环境应使用 IndexedDB 或后端存储。
  useEffect(() => { 
    try {
      localStorage.setItem(KNOWLEDGE_KEY, JSON.stringify(knowledgePoints)); 
    } catch (e) {
      console.error("Local storage quota exceeded for knowledge points", e);
      alert("知识库容量已达上限，新添加的附件可能无法持久保存。");
    }
  }, [knowledgePoints]);
  useEffect(() => { localStorage.setItem(HISTORY_KEY, JSON.stringify(history)); }, [history]);
  useEffect(() => { localStorage.setItem(STATE_KEY, JSON.stringify(state)); }, [state]);

  useEffect(() => {
    if (students.length > 0 && state.step === 'no-student') {
      setState({ step: 'upload', selectedStudentId: students[0].id });
    }
  }, [students.length, state.step]);

  const handleAddStudent = (name: string, grade: string) => {
    const newStudent: Student = {
      id: crypto.randomUUID(),
      name,
      grade,
      avatarColor: AVATAR_COLORS[students.length % AVATAR_COLORS.length]
    };
    setStudents(prev => [...prev, newStudent]);
    if (state.step === 'no-student') setState({ step: 'upload', selectedStudentId: newStudent.id });
  };

  const handleAddKnowledge = (title: string, description: string, tag: string, attachments: Attachment[]) => {
    const newKP: KnowledgePoint = { 
      id: crypto.randomUUID(), 
      title, 
      description, 
      tag, 
      attachments 
    };
    setKnowledgePoints(prev => [...prev, newKP]);
  };

  const handleDeleteKnowledge = (id: string) => {
    setKnowledgePoints(prev => prev.filter(k => k.id !== id));
  };

  const handleSelectStudent = (id: string) => {
    setState({ step: 'upload', selectedStudentId: id, activeHistoryId: undefined, analysis: undefined, problems: undefined });
    setActiveTab('upload');
  };

  const handleImagesSelected = async (base64Array: string[]) => {
    if (!state.selectedStudentId || base64Array.length === 0) return;
    
    const total = base64Array.length;
    setState(prev => ({ 
      ...prev, 
      step: 'analyzing', 
      error: undefined,
      batchInfo: { current: 1, total }
    }));

    let lastAnalysis: AnalysisResult | undefined;
    let lastId: string | undefined;

    try {
      const student = students.find(s => s.id === state.selectedStudentId);
      
      const newHistoryItems: HistoryItem[] = [];

      for (let i = 0; i < base64Array.length; i++) {
        setState(prev => ({ ...prev, batchInfo: { current: i + 1, total } }));
        
        // 传递完整的 knowledgePoints 对象（包含附件）给 service
        const result = await analyzeMistakeImage(base64Array[i], student?.name, knowledgePoints);
        const newItem: HistoryItem = {
          id: crypto.randomUUID(),
          studentId: state.selectedStudentId,
          timestamp: Date.now() + i, // 微小差异防止排序抖动
          analysis: result
        };
        
        newHistoryItems.push(newItem);
        lastAnalysis = result;
        lastId = newItem.id;
      }
      
      setHistory(prev => [...newHistoryItems, ...prev]);
      setState(prev => ({ 
        ...prev, 
        step: 'result', 
        analysis: lastAnalysis, 
        activeHistoryId: lastId,
        batchInfo: undefined 
      }));

      if (total > 1) {
        alert(`成功分析 ${total} 张错题图片！已自动定位到最后一张。您可以在“历史记录”中查看全部结果。`);
      }
    } catch (err: any) {
      console.error('分析错题出错:', err);
      setState(prev => ({ ...prev, step: 'upload', error: 'AI 批量分析中断，部分图片可能未处理。请检查网络或附件大小。' }));
    }
  };

  const handleGeneratePractice = async () => {
    if (!state.analysis || !state.activeHistoryId) return;
    setIsGeneratingPractice(true);
    try {
      const problems = await generatePracticeProblems(state.analysis);
      setHistory(prev => prev.map(item => item.id === state.activeHistoryId ? { ...item, problems } : item));
      setState(prev => ({ ...prev, step: 'practice', problems }));
    } catch (err) {
      console.error('生成练习题失败:', err);
      alert('练习题生成失败，请重试。');
    } finally {
      setIsGeneratingPractice(false);
    }
  };

  const handleSelectHistoryItem = (item: HistoryItem) => {
    setState({
      step: item.problems ? 'practice' : 'result',
      selectedStudentId: item.studentId,
      analysis: item.analysis,
      problems: item.problems,
      activeHistoryId: item.id
    });
    setActiveTab('upload');
    setIsHistoryOpen(false);
  };

  const filteredHistory = history.filter(h => h.studentId === state.selectedStudentId);
  const activeStudent = students.find(s => s.id === state.selectedStudentId);

  return (
    <div className="flex bg-slate-50 min-h-screen">
      <StudentSidebar 
        students={students}
        selectedStudentId={state.selectedStudentId}
        onSelectStudent={handleSelectStudent}
        onAddStudent={handleAddStudent}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <Layout onOpenHistory={() => setIsHistoryOpen(true)}>
          <HistorySidebar 
            isOpen={isHistoryOpen}
            onClose={() => setIsHistoryOpen(false)}
            history={filteredHistory}
            onSelectItem={handleSelectHistoryItem}
            onDeleteItem={(id) => setHistory(h => h.filter(x => x.id !== id))}
            onClearHistory={() => {
              if (confirm('确定清空该学生的所有错题记录吗？')) {
                setHistory(h => h.filter(x => x.studentId !== state.selectedStudentId));
              }
            }}
          />

          {state.step === 'no-student' ? (
            <div className="flex flex-col items-center justify-center py-20 text-center animate-in fade-in">
              <div className="bg-indigo-100 p-8 rounded-3xl mb-6 shadow-inner">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-20 w-20 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
              </div>
              <h2 className="text-3xl font-black text-slate-900 mb-3">开启教研之旅</h2>
              <p className="text-slate-500 max-w-sm mx-auto leading-relaxed">
                点击左侧面板的“添加新学生”，录入档案后即可开始智能错题分析。
              </p>
            </div>
          ) : (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="mb-10 flex flex-col md:flex-row items-stretch md:items-center justify-between bg-white p-6 rounded-[2rem] border border-slate-200 shadow-xl shadow-slate-100/50 print:hidden transition-all hover:shadow-2xl gap-6">
                <div className="flex items-center gap-5">
                  <div className={`w-16 h-16 rounded-[1.25rem] flex items-center justify-center font-black text-2xl text-white ${activeStudent?.avatarColor} shadow-xl shadow-slate-200 ring-4 ring-white`}>
                    {activeStudent?.name.charAt(0)}
                  </div>
                  <div>
                    <h3 className="font-black text-slate-900 text-2xl">{activeStudent?.name}</h3>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-[10px] text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full font-black uppercase tracking-widest">{activeStudent?.grade}</span>
                      <span className="text-slate-300">&bull;</span>
                      <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">学籍状态: 活跃</span>
                    </div>
                  </div>
                </div>

                <div className="flex bg-slate-100 p-1.5 rounded-2xl">
                  <button onClick={() => setActiveTab('upload')} className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold text-sm transition-all ${activeTab === 'upload' ? 'bg-white text-indigo-600 shadow-md shadow-slate-200' : 'text-slate-500 hover:text-slate-700'}`}>错题解析</button>
                  <button onClick={() => setActiveTab('dashboard')} className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold text-sm transition-all ${activeTab === 'dashboard' ? 'bg-white text-indigo-600 shadow-md shadow-slate-200' : 'text-slate-500 hover:text-slate-700'}`}>学情洞察</button>
                </div>
              </div>

              {state.error && <div className="mb-6 p-4 bg-red-50 text-red-600 rounded-2xl border border-red-100 flex items-center gap-3 font-medium">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 shrink-0" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
                {state.error}
              </div>}
              
              {activeTab === 'dashboard' ? (
                <ProgressDashboard history={filteredHistory} />
              ) : (
                <>
                  {state.step === 'upload' && <FileUploader onImagesSelected={handleImagesSelected} isLoading={false} />}
                  
                  {state.step === 'analyzing' && (
                    <div className="flex flex-col items-center justify-center py-24 text-center animate-pulse">
                      <div className="relative mb-10">
                        <div className="w-32 h-32 border-[8px] border-indigo-50 border-t-indigo-600 rounded-full animate-spin"></div>
                        <div className="absolute inset-0 flex items-center justify-center font-black text-indigo-600 text-xl">
                          {state.batchInfo ? `${state.batchInfo.current}/${state.batchInfo.total}` : '...'}
                        </div>
                      </div>
                      <h2 className="text-3xl font-black text-slate-900 tracking-tight">
                        {state.batchInfo ? `正在分析第 ${state.batchInfo.current} 张图片` : '正在深度研读错题...'}
                      </h2>
                      <p className="text-slate-500 mt-4 max-w-sm mx-auto leading-relaxed font-medium">
                        批量解析模式已启动。AI 正在处理每一页作业，识别题干并定位知识薄弱环节。
                      </p>
                    </div>
                  )}
                  
                  {state.step === 'result' && state.analysis && (
                    <AnalysisDisplay 
                      analysis={state.analysis} 
                      onGeneratePractice={handleGeneratePractice}
                      onReUpload={() => setState(prev => ({ ...prev, step: 'upload', activeHistoryId: undefined, analysis: undefined, problems: undefined }))}
                      isGenerating={isGeneratingPractice} 
                    />
                  )}
                  
                  {state.step === 'practice' && state.problems && (
                    <PracticeDisplay problems={state.problems} student={activeStudent} analysis={state.analysis} onReset={() => setState(prev => ({ ...prev, step: 'upload', activeHistoryId: undefined, analysis: undefined, problems: undefined }))} />
                  )}
                </>
              )}
            </div>
          )}
        </Layout>
      </div>

      <RightSidebar 
        knowledgePoints={knowledgePoints}
        onAddKnowledge={handleAddKnowledge}
        onDeleteKnowledge={handleDeleteKnowledge}
      />
    </div>
  );
};

export default App;
