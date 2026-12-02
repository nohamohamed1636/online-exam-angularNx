export interface Answer {
  id: string;
  text: string;
}

export interface Question {
  id: string;
  text: string;
  examId: string;
  immutable: boolean;
  createdAt: string;
  updatedAt: string;
  answers: Answer[];
}

export interface QuestionsResponse {
  status: boolean;
  code: number;
  payload: {
    questions: Question[];
  };
}
