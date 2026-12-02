import { Component, inject,signal,computed,OnInit, OnDestroy , } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { interval, Subscription } from 'rxjs';
import { Location } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { finalize } from 'rxjs';
import { QuestionService } from '../../../core/services/question';
import { Question } from '../../../core/models/question.model';
import { SubmissionService } from '../../../core/services/submission';
import {SubmissionRequest,SubmissionResult} from '../../../core/models/submission.model';
import { ExamDetails } from '../../../core/models/exam.model';
import { ExamService } from '../../../core/services/exam';
import { Router } from '@angular/router';

@Component({
  selector: 'app-exam-questions',
  imports: [],
  templateUrl: './exam-questions.html',
  styleUrl: './exam-questions.css',
})
export class ExamQuestions implements OnInit, OnDestroy{

  private readonly route = inject(ActivatedRoute);
  private questionService = inject(QuestionService);
  private submissionService = inject(SubmissionService);
 private location = inject(Location);
 private readonly examService = inject(ExamService);
 private readonly router = inject(Router);


  currentQuestionIndex = signal(0);
  selectedAnswers = signal<Record<string, string>>({});
  questions = signal<Question[]>([]);
totalDuration = signal(0);

remainingTime = signal(0);

isLoading = signal(false);

errorMessage = signal<string | null>(null);
isSubmitting = signal(false);

submissionError = signal('');

examResult = signal<SubmissionResult | null>(null);

startedAt = '';

private timerSubscription?: Subscription;

private endTime = 0;


readonly radius = 32;

readonly circumference = 2 * Math.PI * this.radius;
 examId =
    this.route.snapshot.paramMap.get('id');


timerOffset = computed(() => {

  const total = this.totalDuration();

  if (total <= 0) {
    return this.circumference;
  }

  const progress = this.remainingTime() / total;

  return this.circumference * (1 - progress);

});
readonly exam = signal<ExamDetails | null>(null);

readonly examTitle = computed(() =>
  this.exam()?.title ?? ''
);

readonly diplomaTitle = computed(() =>
  this.exam()?.diploma.title ?? ''
);

startTimer(): void {

  this.stopTimer();

  this.remainingTime.set(this.totalDuration());

  if (this.remainingTime() <= 0) {
    return;
  }

  this.endTime = Date.now() + this.totalDuration() * 1000;

  this.timerSubscription = interval(1000)
    .subscribe(() => {

      const remaining = Math.max(
        0,
        Math.ceil((this.endTime - Date.now()) / 1000)
      );

      this.remainingTime.set(remaining);

      if (remaining === 0) {

        this.stopTimer();

      }

    });

}

stopTimer(): void {

  this.timerSubscription?.unsubscribe();

  this.timerSubscription = undefined;

}
  
currentQuestion = computed(() =>
  this.questions()[this.currentQuestionIndex()]
); 

totalQuestions = computed(() =>
  this.questions().length
);

isFirstQuestion = computed(() =>
  this.currentQuestionIndex() === 0
);

isLastQuestion = computed(() =>
  // this.currentQuestionIndex() >=
  // this.totalQuestions() - 1

   this.questions().length > 0 &&
  this.currentQuestionIndex() === this.questions().length - 1
);

progress = computed(() => {
  const total = this.totalQuestions();

  if (total === 0) {
    return 0;
  }

  return (
    (this.currentQuestionIndex() + 1) / total
  ) * 100;
});

nextQuestion(): void {
  if (!this.isLastQuestion()) {
    this.currentQuestionIndex.update(
      index => index + 1
    );
  }
}

previousQuestion(): void {
  if (!this.isFirstQuestion()) {
    this.currentQuestionIndex.update(
      index => index - 1
    );
  }
}
handleNext(): void {
  if (this.isLastQuestion()) {
    this.submitExam();
  } else {
    this.nextQuestion();
  }
}

selectAnswer(questionId: string, answer: string): void {

  if (this.isTimeUp()) {
  return;
   }
  this.selectedAnswers.update(answers => ({
    ...answers,
    [questionId]: answer
  }));

}

formattedTime = computed(() => {

  const minutes = Math.floor(this.remainingTime() / 60);

  const seconds = this.remainingTime() % 60;

  return `${minutes.toString().padStart(2, '0')}:${
    seconds.toString().padStart(2, '0')
  }`;

});

ngOnInit(): void {

   this.examId =
    this.route.snapshot.paramMap.get('id') ?? '';
 this.loadExamDetails();
  

}

loadExamDetails(): void {

  if (!this.examId) {
    return;
  }

  this.isLoading.set(true);

  this.examService.getExamById(this.examId)
    .subscribe({

      next: (response) => {

        if (!response.status) {
          this.errorMessage.set(
            'Failed to load exam details.'
          );

          this.isLoading.set(false);
          return;
        }

        const exam = response.payload.exam;

        this.exam.set(exam);

        // Convert minutes to seconds
        const duration = exam.duration * 60;

        this.totalDuration.set(duration);
        this.remainingTime.set(duration);

        this.loadQuestions();

      },

      error: (error: HttpErrorResponse) => {

        this.errorMessage.set(
          error.error?.message ||
          'Failed to load exam details.'
        );

        this.isLoading.set(false);

      }

    });
}

ngOnDestroy(): void {

  this.stopTimer();

}

loadQuestions(): void {

  if (!this.examId) {
    this.errorMessage.set('Exam ID is missing.');
    this.isLoading.set(false);
    return;
  }

  this.isLoading.set(true);
  this.errorMessage.set(null);

  this.questionService
    .getQuestionsByExamId(this.examId)
    .pipe(
      finalize(() => this.isLoading.set(false))
    )
    .subscribe({

      next: (response) => {

        if (response.status) {

          this.questions.set(
            response.payload.questions
          );

          this.currentQuestionIndex.set(0);

          if (this.questions().length === 0) {
            this.errorMessage.set(
              'No questions available.'
            );
            return;
          }

          this.startedAt = new Date().toISOString();

          this.startTimer();

        } else {

          this.errorMessage.set(
            'Failed to load questions.'
          );

        }

      },

      error: (error: HttpErrorResponse) => {

        this.errorMessage.set(
          error.error?.message ||
          'Failed to load questions.'
        );

      }

    });
}

isSelected(
  questionId: string,
  answerId: string
): boolean {

  return this.selectedAnswers()[questionId] === answerId;

}

submitExam(): void {

  if (
    this.isSubmitting() ||
    this.examResult() ||
    !this.examId ||
    !this.startedAt
  ) {
    return;
  }

  this.isSubmitting.set(true);
  this.submissionError.set('');

  const answers = Object.entries(
    this.selectedAnswers()
  ).map(([questionId, answerId]) => ({
    questionId,
    answerId
  }));

  const body: SubmissionRequest = {
    examId: this.examId,
    answers: answers,
    startedAt: this.startedAt
  };

  this.submissionService.submitExam(body)
    .pipe(
      finalize(() => this.isSubmitting.set(false))
    )
    .subscribe({

      next: (response) => {

        if (response.status) {

          this.examResult.set(response.payload);

          this.stopTimer();

        } else {
          this.submissionError.set(
            'Unable to submit exam.'
          );
        }

      },

      error: (error) => {

        this.submissionError.set(
          error.error?.message ||
          'Failed to submit exam. Please try again.'
        );

      }

    });
}

readonly correctPercentage = computed(() => {
  const result = this.examResult()?.submission;

  if (!result || !result.totalQuestions) {
    return 0;
  }

  return (result.correctAnswers / result.totalQuestions) * 100;
});

goBack(): void {

   const diplomaId = this.exam()?.diplomaId;

  if (!diplomaId) {
    return;
  }

  this.router.navigate(['/diplomas', diplomaId,'exams']);
}
readonly incorrectPercentage = computed(() => {
  const result = this.examResult()?.submission;

  if (!result || !result.totalQuestions) {
    return 0;
  }

  return (result.wrongAnswers / result.totalQuestions) * 100;
});

readonly chartBackground = computed(() =>
  `conic-gradient(
    #00BC7D 0% ${this.correctPercentage()}%,
    #EF4444 ${this.correctPercentage()}% 100%
  )`
);

isTimeUp = computed(() =>
   this.totalDuration() > 0 &&
  this.remainingTime() === 0
);

restartExam(): void {

  this.stopTimer();

  this.examResult.set(null);

  this.selectedAnswers.set({});

  this.currentQuestionIndex.set(0);

  this.submissionError.set('');

  this.errorMessage.set(null);

  this.questions.set([]);

  this.startedAt = '';

  this.remainingTime.set(this.totalDuration());

  this.loadQuestions();

}

exploreExams(): void {

  this.stopTimer();

  this.router.navigate(['/diplomas']);

}


}
