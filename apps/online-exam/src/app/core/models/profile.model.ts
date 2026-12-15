import { User } from './login-request.model';

export interface UserProfile extends User {
  profilePhoto: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ProfileResponse {
  status: boolean;
  code: number;
  payload: {
    user: UserProfile;
  };
}

export interface ChangeEmailRequest {
  newEmail: string;
}

export interface ChangeEmailResponse {
  status: boolean;
  code: number;
  message: string;
}

export interface ConfirmEmailRequest {
  code: string;
}

export interface ConfirmEmailResponse {
  message: string;
  user: UserProfile;
}

export interface UpdateProfileRequest {
  firstName: string;
  lastName: string;
  phone?: string;
  profilePhoto?: string;
}

export interface UpdateProfileResponse {
  user: UserProfile;
}

export interface ProfileValidationError {
  path: string;
  message: string;
}
export interface ProfileErrorResponse {
  status: boolean;
  code: number;
  message: string;
  errors?: ProfileValidationError[];
}

export interface DeleteAccountResponse {
  message: string;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export interface ChangePasswordResponse {
  message: string;
}

export interface ChangePasswordErrorResponse {
  status: boolean;
  code: number;
  message: string;
  errors?: ChangePasswordValidationError[];
}

export interface ChangePasswordValidationError {
  path: string;
  messages: string[];
}