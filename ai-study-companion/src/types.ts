export interface DocumentChunk {
  id: string;
  index: number;
  text: string;
  startChar: number;
  endChar: number;
}

export interface StudyDocument {
  id: string;
  title: string;
  content: string;
  chunks: DocumentChunk[];
  fileSize?: string;
  sourceType: 'uploaded_pdf' | 'pasted_text' | 'sample_note';
  createdAt: string;
}

export interface QuizQuestion {
  id: number;
  question: string;
  options: {
    key: 'A' | 'B' | 'C' | 'D';
    text: string;
  }[];
  correctAnswer: 'A' | 'B' | 'C' | 'D';
  explanation: string;
}

export interface QuizResult {
  topic: string;
  questions: QuizQuestion[];
  generatedAt: string;
}

export interface DailyPlan {
  day: number;
  title: string;
  topics: string[];
  revision: string[];
  practiceQuestions: string[];
  completed?: boolean;
}

export interface StudyPlanResult {
  title: string;
  durationDays: number;
  overview: string;
  days: DailyPlan[];
  generatedAt: string;
}

export interface ProjectStep {
  stepNumber: number;
  title: string;
  description: string;
  codeSnippet?: string;
}

export interface ProjectIdeaResult {
  title: string;
  objective: string;
  techStackOrTools: string[];
  prerequisites: string[];
  steps: ProjectStep[];
  deliverables: string[];
  generatedAt: string;
}

export interface CareerGuidanceResult {
  query: string;
  targetJobRoles: {
    roleTitle: string;
    description: string;
    demandLevel: 'High' | 'Very High' | 'Moderate';
  }[];
  keyIndustrySkills: string[];
  resumeBulletPoints: string[];
  recommendedNextSteps: string[];
  generatedAt: string;
}

export type AgentRoute = 'CHAT' | 'QUIZ' | 'PLANNER' | 'PROJECT' | 'CAREER' | 'PDF';

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  route?: AgentRoute;
  timestamp: string;
  sources?: string[];
  quizData?: QuizResult;
  planData?: StudyPlanResult;
  projectData?: ProjectIdeaResult;
  careerData?: CareerGuidanceResult;
  isThinking?: boolean;
}
