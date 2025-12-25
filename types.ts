
export enum ErrorType {
  KNOWLEDGE = '知识性错误',
  LOGIC = '思维性错误',
  CALCULATION = '计算错误',
  COMPREHENSION = '审题/理解错误'
}

export enum Difficulty {
  EASY = '基础巩固',
  MEDIUM = '进阶提升',
  HARD = '综合挑战'
}

export interface Student {
  id: string;
  name: string;
  grade: string;
  avatarColor: string;
}

export interface Attachment {
  name: string;
  mimeType: string;
  data: string; // Base64 string
  size: number;
}

export interface KnowledgePoint {
  id: string;
  title: string;
  description: string;
  tag: string;
  attachments?: Attachment[];
}

export interface AnalysisResult {
  questionContent: string;
  studentAnswer: string;
  correctAnswer: string;
  errorType: ErrorType;
  errorReason: string;
  weakKnowledgePoints: string[];
  suggestedFocus: string;
}

export interface PracticeProblem {
  id: string;
  title: string;
  difficulty: Difficulty;
  content: string;
  hint: string;
  solution: string;
}

export interface HistoryItem {
  id: string;
  studentId: string;
  timestamp: number;
  analysis: AnalysisResult;
  problems?: PracticeProblem[];
}

export interface WorkflowState {
  step: 'upload' | 'analyzing' | 'result' | 'practice' | 'no-student';
  selectedStudentId?: string;
  analysis?: AnalysisResult;
  problems?: PracticeProblem[];
  error?: string;
  activeHistoryId?: string;
  batchInfo?: {
    current: number;
    total: number;
  };
}
