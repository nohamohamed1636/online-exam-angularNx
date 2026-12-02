import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../enviroments/enviroments.ts';
import { DiplomasResponse, DiplomaDetailsResponse } from '../models/diploma.model';


@Injectable({
  providedIn: 'root'
})
export class DiplomaService {

  private readonly http = inject(HttpClient);
  private readonly apiUrl = environment.apiUrl;

  getDiplomas(
    page = 1,
    limit = 12
  ): Observable<DiplomasResponse> {

    return this.http.get<DiplomasResponse>(
      `${this.apiUrl}/diplomas`,
      {
        params: { page, limit }
      }
    );
  }

  getDiplomaById(
  id: string
): Observable<DiplomaDetailsResponse> {

  return this.http.get<DiplomaDetailsResponse>(
    `${this.apiUrl}/diplomas/${id}`
  );
}

}
