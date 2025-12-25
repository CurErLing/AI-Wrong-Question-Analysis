
import React from 'react';

interface Props {
  onImagesSelected: (base64Array: string[]) => void;
  isLoading: boolean;
}

export const FileUploader: React.FC<Props> = ({ onImagesSelected, isLoading }) => {
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    // Convert FileList to an array and explicitly type each element to 'File'
    // This prevents 'unknown' type errors when passing the file to reader.readAsDataURL
    const base64Promises = Array.from(files).map((file: File) => {
      return new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          const base64 = (reader.result as string).split(',')[1];
          resolve(base64);
        };
        // File inherits from Blob, which is required by readAsDataURL
        reader.readAsDataURL(file);
      });
    });

    const base64Array = await Promise.all(base64Promises);
    onImagesSelected(base64Array);
  };

  return (
    <div className="flex flex-col items-center justify-center p-12 border-2 border-dashed border-slate-300 rounded-3xl bg-white shadow-sm hover:border-indigo-400 transition-colors">
      <div className="mb-6 p-4 bg-indigo-50 rounded-full">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      </div>
      <h3 className="text-lg font-semibold text-slate-800 mb-2">上传学生错题</h3>
      <p className="text-slate-500 text-center max-w-sm mb-6">
        支持选择<b>单张或多张</b>错题图片，AI 将为您批量识别、诊断并归档。
      </p>
      <label className={`
        cursor-pointer px-10 py-4 rounded-2xl font-bold transition-all
        ${isLoading ? 'bg-slate-200 text-slate-400 cursor-not-allowed' : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-xl shadow-indigo-100'}
      `}>
        {isLoading ? '正在处理任务...' : '批量选择图片'}
        <input 
          type="file" 
          className="hidden" 
          accept="image/*" 
          onChange={handleFileChange} 
          disabled={isLoading}
          multiple
        />
      </label>
      <p className="mt-4 text-[10px] text-slate-400 font-bold uppercase tracking-widest">支持 JPG, PNG 格式</p>
    </div>
  );
};
