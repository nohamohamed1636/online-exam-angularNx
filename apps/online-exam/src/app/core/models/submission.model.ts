export interface SubmissionAnswer {
  questionId: string;
  answerId: string;
}

export interface SubmissionRequest {
  examId: string;
  answers: SubmissionAnswer[];
  startedAt: string;
}

export interface Submission {
  id: string;
  examId: string;
  examTitle: string;
  score: number;
  totalQuestions: number;
  correctAnswers: number;
  wrongAnswers: number;
  submittedAt: string;
}

export interface AnswerDetails {
  id: string;
  text: string;
}

export interface QuestionAnalytics {
  questionId: string;
  questionText: string;
  selectedAnswer: AnswerDetails | null;
  isCorrect: boolean;
  correctAnswer: AnswerDetails;
}

export interface SubmissionResult {
  submission: Submission;
  analytics: QuestionAnalytics[];
}

export interface SubmissionResponse {
  status: boolean;
  code: number;
  payload: SubmissionResult;
}
