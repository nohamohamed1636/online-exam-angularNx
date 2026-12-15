import { Injectable ,signal} from '@angular/core';
import { User } from '../models/login-request.model';

@Injectable({
  providedIn: 'root'
})
export class TokenService {

  private readonly tokenKey = 'access_token';
  private readonly userKey = 'current_user';
   private readonly userSignal = signal<User | null>(
  this.getUser()
);
readonly currentUser = this.userSignal.asReadonly();

  setToken(token: string): void {

  sessionStorage.setItem(this.tokenKey, token);

  console.log('Storage key:', this.tokenKey);

  console.log(
    'Saved inside setToken:',
    !!sessionStorage.getItem(this.tokenKey)
  );
}

getToken(): string | null {

  const token = sessionStorage.getItem(this.tokenKey);

  console.log('Reading key:', this.tokenKey);

  console.log('Token exists:', !!token);

  return token;
}
  setUser(user: User): void {
    sessionStorage.setItem(
      this.userKey,
      JSON.stringify(user)
    );
    this.userSignal.set(user);
  }

  getUser(): User | null {
    const user = sessionStorage.getItem(this.userKey);

    return user ? JSON.parse(user) : null;
  }

  clear(): void {

  console.trace('TokenService.clear() called');

  sessionStorage.removeItem(this.tokenKey);
  sessionStorage.removeItem(this.userKey);
  this.userSignal.set(null);

}
}
