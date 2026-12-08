import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../enviroments/enviroments.ts';
import { QuestionsResponse } from '../models/question.model';

@Injectable({
  providedIn: 'root'
})
export class QuestionService {

  private http = inject(HttpClient);

  private apiUrl = environment.apiUrl;

  getQuestionsByExamId(
    examId: string
  ): Observable<QuestionsResponse> {

    return this.http.get<QuestionsResponse>(
      `${this.apiUrl}/questions/exam/${examId}`
    );

  }
}
