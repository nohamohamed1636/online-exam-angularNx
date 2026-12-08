export interface Exam {
  id: string;
  title: string;
  description: string;
  image: string;
  duration: number;
  createdAt: string;
  questionsCount: number;
}

export interface ExamDetails {
  id: string;
  title: string;
  description: string;
  image: string;
  duration: number;
  diplomaId: string;
  immutable: boolean;
  createdAt: string;
  updatedAt: string;
  questionsCount: number;

  diploma: {
    id: string;
    title: string;
    description: string;
    image: string;
  };
}

export interface ExamDetailsResponse {
  status: boolean;
  code: number;
  payload: {
    exam: ExamDetails;
  };
}
