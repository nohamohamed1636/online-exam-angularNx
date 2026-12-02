import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../enviroments/enviroments.ts';
import { ExamDetailsResponse } from '../models/exam.model';
import { Observable } from 'rxjs';


@Injectable({
  providedIn: 'root'
})
export class ExamService {

  private readonly http = inject(HttpClient);

  private readonly apiUrl = environment.apiUrl;

  getExamById(id: string): Observable<ExamDetailsResponse> {
  return this.http.get<ExamDetailsResponse>(
    `${this.apiUrl}/exams/${id}`
  );
}

}


