export type Subject = "국어" | "영어" | "수학" | "과학" | "역사";

export interface GeneratedProblem {
  number: number;
  question: string;
  answer: string;
  explanation?: string;
}

export interface BlankProblem {
  number: number;
  sentence: string;
  blank: string;
}

export interface AnalysisResult {
  subject: Subject;
  topic: string;
  conceptSummary: string;
  keyPoints: string[];
  similarProblems: GeneratedProblem[];
  blankProblems: BlankProblem[];
}

export interface AnalyzeRequest {
  imageBase64: string;
  subject: Subject;
  problemCount: number;
}
