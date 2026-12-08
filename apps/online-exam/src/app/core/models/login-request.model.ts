export interface LoginRequest {
   username: string;
  password: string;
}

export interface User {
  id: string;
  username: string;
  email: string;
  phone: string | null;
  firstName: string;
  lastName: string;
  emailVerified: boolean;
  phoneVerified: boolean;
  role: string;
}

export interface LoginResponse {
  status: boolean;
  code: number;
  payload: {
    user: User;
    token: string;
  };
}
