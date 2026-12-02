import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../enviroments/enviroments.ts';

import {
  SubmissionRequest,
  SubmissionResponse
} from '../models/submission.model';

@Injectable({
  providedIn: 'root'
})
export class SubmissionService {

  private http = inject(HttpClient);

  private apiUrl = environment.apiUrl;

  submitExam(
    body: SubmissionRequest
  ): Observable<SubmissionResponse> {

    return this.http.post<SubmissionResponse>(
      `${this.apiUrl}/submissions`,
      body
    );
  }
}
