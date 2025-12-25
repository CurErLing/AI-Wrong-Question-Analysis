
import React, { useState, useRef } from 'react';
import { KnowledgePoint, Attachment } from '../types';

interface Props {
  knowledgePoints: KnowledgePoint[];
  onAddKnowledge: (title: string, desc: string, tag: string, attachments: Attachment[]) => void;
  onDeleteKnowledge: (id: string) => void;
}

export const RightSidebar: React.FC<Props> = ({ 
  knowledgePoints,
  onAddKnowledge,
  onDeleteKnowledge
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Form states
  const [kTitle, setKTitle] = useState('');
  const [kDesc, setKDesc] = useState('');
  const [kTag, setKTag] = useState('核心考点');
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const newAttachments: Attachment[] = [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      // 限制文件大小为 2MB 以防止 LocalStorage 溢出 (Demo环境限制)
      if (file.size > 2 * 1024 * 1024) {
        alert(`文件 ${file.name} 过大，请上传 2MB 以内的文档。`);
        continue;
      }

      const base64 = await new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          const res = reader.result as string;
          // 提取 base64 部分
          resolve(res.split(',')[1]); 
        };
        reader.readAsDataURL(file);
      });

      newAttachments.push({
        name: file.name,
        mimeType: file.type,
        data: base64,
        size: file.size
      });
    }
    setAttachments(prev => [...prev, ...newAttachments]);
    // 重置 input 以允许重复选择同一文件
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const removeAttachment = (index: number) => {
    setAttachments(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAddKnowledge(kTitle, kDesc, kTag, attachments);
    // Reset and Close
    setKTitle('');
    setKDesc('');
    setAttachments([]);
    setIsModalOpen(false);
  };

  return (
    <>
      <aside className="w-80 bg-white h-screen flex flex-col border-l border-slate-200 shrink-0 sticky top-0 overflow-hidden shadow-xl z-30">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-emerald-100 p-1.5 rounded-lg">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5s3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
            </div>
            <h2 className="text-slate-900 font-bold text-sm uppercase tracking-widest">教研知识库</h2>
          </div>
          <button 
            onClick={() => setIsModalOpen(true)} 
            className="flex items-center gap-1 px-2 py-1 bg-emerald-600 text-white rounded-lg text-xs font-bold hover:bg-emerald-700 transition-colors shadow-md shadow-emerald-100"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
            </svg>
            添加
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 custom-scrollbar bg-slate-50/30">
          <div className="space-y-3">
            {knowledgePoints.length === 0 ? (
              <div className="text-center py-20 flex flex-col items-center">
                <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center mb-3 text-slate-300">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 19a2 2 0 01-2-2V7a2 2 0 012-2h4l2 2h4a2 2 0 012 2v1M5 19h14a2 2 0 002-2v-5a2 2 0 00-2-2H9l-2-2H5a2 2 0 01-2 2v10a2 2 0 012 2z" />
                  </svg>
                </div>
                <p className="text-slate-400 text-xs font-medium">知识库为空<br/>录入要点或上传教案</p>
              </div>
            ) : (
              knowledgePoints.map(kp => (
                <div key={kp.id} className="group bg-white p-4 rounded-xl border border-slate-100 hover:border-emerald-300 transition-all hover:shadow-md shadow-sm relative">
                  <div className="flex justify-between items-start mb-2">
                    <h4 className="font-bold text-slate-800 text-sm leading-tight pr-6">{kp.title}</h4>
                    <button onClick={() => onDeleteKnowledge(kp.id)} className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 text-slate-300 hover:text-red-500 transition-all">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                      </svg>
                    </button>
                  </div>
                  <p className="text-[11px] text-slate-500 leading-relaxed line-clamp-3 mb-3">{kp.description}</p>
                  
                  {/* Attachments Indicator */}
                  {kp.attachments && kp.attachments.length > 0 && (
                    <div className="mb-3 flex flex-wrap gap-1">
                      {kp.attachments.map((file, idx) => (
                        <div key={idx} className="flex items-center gap-1 bg-slate-50 border border-slate-200 rounded px-1.5 py-0.5 max-w-full">
                           <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 text-slate-400 shrink-0" viewBox="0 0 20 20" fill="currentColor">
                              <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z" clipRule="evenodd" />
                           </svg>
                           <span className="text-[9px] text-slate-500 truncate max-w-[120px]">{file.name}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="flex items-center gap-2">
                    <span className="text-[9px] font-black uppercase tracking-widest text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md">
                      {kp.tag}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </aside>

      {/* Add Knowledge Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <h3 className="text-lg font-bold text-slate-800">添加教研知识</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1 uppercase">标题</label>
                <input 
                  autoFocus 
                  className="w-full text-sm p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-shadow" 
                  placeholder="如: 勾股定理、牛顿第一定律" 
                  value={kTitle} 
                  onChange={e => setKTitle(e.target.value)} 
                  required 
                />
              </div>
              
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1 uppercase">标签</label>
                <select 
                  className="w-full text-sm p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
                  value={kTag}
                  onChange={e => setKTag(e.target.value)}
                >
                  <option>核心考点</option>
                  <option>易错陷阱</option>
                  <option>解题技巧</option>
                  <option>教学大纲</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1 uppercase">知识详情 / 备注</label>
                <textarea 
                  className="w-full text-sm p-3 rounded-xl border border-slate-200 h-24 focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none transition-shadow" 
                  placeholder="在此简述知识点核心逻辑，AI 将以此为分析依据..." 
                  value={kDesc} 
                  onChange={e => setKDesc(e.target.value)} 
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 mb-2 uppercase">附件 (PDF/Word/图片)</label>
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-slate-200 rounded-xl p-4 flex flex-col items-center justify-center cursor-pointer hover:border-emerald-400 hover:bg-emerald-50/50 transition-colors group"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-slate-300 group-hover:text-emerald-500 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                  </svg>
                  <span className="text-xs text-slate-500 font-medium group-hover:text-emerald-600">点击上传参考资料</span>
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    className="hidden" 
                    onChange={handleFileChange} 
                    accept=".pdf,.doc,.docx,.txt,image/*" 
                    multiple 
                  />
                </div>

                {/* File List */}
                {attachments.length > 0 && (
                  <div className="mt-3 space-y-2">
                    {attachments.map((file, idx) => (
                      <div key={idx} className="flex items-center justify-between bg-slate-50 p-2 rounded-lg border border-slate-100 text-xs">
                        <div className="flex items-center gap-2 overflow-hidden">
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-emerald-500 shrink-0" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z" clipRule="evenodd" />
                          </svg>
                          <span className="truncate text-slate-600">{file.name}</span>
                        </div>
                        <button 
                          type="button" 
                          onClick={() => removeAttachment(idx)}
                          className="text-slate-400 hover:text-red-500 p-1"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                          </svg>
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="pt-2">
                <button type="submit" className="w-full bg-slate-900 text-white py-3 rounded-xl font-bold text-sm shadow-xl shadow-slate-200 hover:bg-black transition-all">
                  确认添加
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};
