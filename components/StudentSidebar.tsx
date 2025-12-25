
import React, { useState } from 'react';
import { Student } from '../types';

interface Props {
  students: Student[];
  selectedStudentId?: string;
  onSelectStudent: (id: string) => void;
  onAddStudent: (name: string, grade: string) => void;
}

export const StudentSidebar: React.FC<Props> = ({ 
  students, 
  selectedStudentId, 
  onSelectStudent, 
  onAddStudent
}) => {
  const [isAdding, setIsAdding] = useState(false);
  const [newName, setNewName] = useState('');
  const [newGrade, setNewGrade] = useState('三年级');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newName.trim()) {
      onAddStudent(newName.trim(), newGrade);
      setNewName('');
      setIsAdding(false);
    }
  };

  return (
    <aside className="w-64 bg-slate-900 h-screen flex flex-col border-r border-slate-800 shrink-0 sticky top-0 overflow-y-auto z-20">
      <div className="p-6">
        <div className="flex items-center gap-3 mb-8">
          <div className="bg-indigo-500 p-2 rounded-lg">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
            </svg>
          </div>
          <h2 className="text-white font-bold text-lg">学生档案</h2>
        </div>

        <div className="space-y-2 mb-6">
          {students.map(student => (
            <div 
              key={student.id}
              onClick={() => onSelectStudent(student.id)}
              className={`group flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all ${
                selectedStudentId === student.id 
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-900/20' 
                  : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
              }`}
            >
              <div 
                className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm shrink-0 ${student.avatarColor}`}
                style={{ backgroundColor: selectedStudentId === student.id ? 'white' : undefined, color: selectedStudentId === student.id ? '#4f46e5' : 'white' }}
              >
                {student.name.charAt(0)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold truncate text-sm">{student.name}</p>
                <p className={`text-[10px] uppercase tracking-wider ${selectedStudentId === student.id ? 'text-indigo-200' : 'text-slate-500'}`}>
                  {student.grade}
                </p>
              </div>
            </div>
          ))}
        </div>

        {!isAdding ? (
          <button 
            onClick={() => setIsAdding(true)}
            className="w-full py-3 px-4 flex items-center justify-center gap-2 border border-dashed border-slate-700 rounded-xl text-slate-500 hover:border-indigo-500 hover:text-indigo-400 transition-all text-sm font-medium"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            添加新学生
          </button>
        ) : (
          <form onSubmit={handleSubmit} className="bg-slate-800 p-4 rounded-xl space-y-3 animate-in fade-in slide-in-from-top-2 duration-200">
            <input 
              autoFocus
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500"
              placeholder="姓名"
              value={newName}
              onChange={e => setNewName(e.target.value)}
              required
            />
            <select 
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500"
              value={newGrade}
              onChange={e => setNewGrade(e.target.value)}
            >
              <option>一年级</option>
              <option>二年级</option>
              <option>三年级</option>
              <option>四年级</option>
              <option>五年级</option>
              <option>六年级</option>
              <option>初中</option>
              <option>高中</option>
            </select>
            <div className="flex gap-2">
              <button 
                type="submit"
                className="flex-1 bg-indigo-600 text-white text-xs py-2 rounded-lg font-bold hover:bg-indigo-700 transition-colors"
              >
                保存
              </button>
              <button 
                type="button"
                onClick={() => setIsAdding(false)}
                className="flex-1 bg-slate-700 text-slate-300 text-xs py-2 rounded-lg font-bold hover:bg-slate-600 transition-colors"
              >
                取消
              </button>
            </div>
          </form>
        )}
      </div>
    </aside>
  );
};
