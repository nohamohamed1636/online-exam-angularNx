import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { ProfileResponse } from '../models/profile.model';
import { environment } from '../../../enviroments/enviroments.ts';
import {
  ChangeEmailRequest,
  ChangeEmailResponse
} from '../models/profile.model';
import {
  UpdateProfileRequest,
  UpdateProfileResponse
} from '../models/profile.model';

import {
  ConfirmEmailRequest,
  ConfirmEmailResponse
} from '../models/profile.model';
import { DeleteAccountResponse } from '../models/profile.model';

import {
  ChangePasswordRequest,
  ChangePasswordResponse
} from '../models/profile.model';

@Injectable({
  providedIn: 'root'
})
export class ProfileService {

  private readonly http = inject(HttpClient);

  private readonly apiUrl = environment.apiUrl;

  getProfile(): Observable<ProfileResponse> {

    return this.http.get<ProfileResponse>(
      `${this.apiUrl}/users/profile`
    );

  }

  requestChangeEmail(
  body: ChangeEmailRequest
): Observable<ChangeEmailResponse> {

  return this.http.post<ChangeEmailResponse>(
    `${this.apiUrl}/users/email/request`,
    body
  );

}

confirmChangeEmail(
  body: ConfirmEmailRequest
): Observable<ConfirmEmailResponse> {

  return this.http.post<ConfirmEmailResponse>(
    `${this.apiUrl}/users/email/confirm`,
    body
  );

}

updateProfile(
  body: UpdateProfileRequest
): Observable<UpdateProfileResponse> {

  return this.http.patch<UpdateProfileResponse>(
    `${this.apiUrl}/users/profile`,
    body
  );

}

deleteAccount(): Observable<DeleteAccountResponse> {

  return this.http.delete<DeleteAccountResponse>(
    `${this.apiUrl}/users/account`
  );

}

changePassword(
  body: ChangePasswordRequest
): Observable<ChangePasswordResponse> {

  return this.http.post<ChangePasswordResponse>(
    `${this.apiUrl}/users/change-password`,
    body
  );

}

}