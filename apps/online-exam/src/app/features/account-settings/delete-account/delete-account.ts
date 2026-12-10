import { Component,output,inject, signal } from '@angular/core';
import {
  LucideTriangleAlert,
  LucideX
} from '@lucide/angular';
import { HttpErrorResponse } from '@angular/common/http';
import { finalize } from 'rxjs';
import { ProfileService } from '../../../core/services/profile.service';
import { Router } from '@angular/router';
import { TokenService } from '../../../core/services/token';
import { AuthStateService } from '../../../core/services/auth-state';

@Component({
  selector: 'app-delete-account',
  imports: [LucideTriangleAlert,
  LucideX],
  templateUrl: './delete-account.html',
  styleUrl: './delete-account.css',
})
export class DeleteAccount {

  private readonly router = inject(Router);

private readonly tokenService = inject(TokenService);

private readonly authState = inject(AuthStateService);

  readonly closed = output<void>();
  private readonly profileService = inject(ProfileService);

readonly isDeleting = signal(false);

readonly errorMessage = signal<string | null>(null);


closeModal(): void {

  if (this.isDeleting()) return;

  this.closed.emit();

}

deleteAccount(): void {

  if (this.isDeleting()) return;

  this.errorMessage.set(null);
  this.isDeleting.set(true);

  this.profileService.deleteAccount()
    .pipe(
      finalize(() => this.isDeleting.set(false))
    )
    .subscribe({

     next: () => {

  this.tokenService.clear();

  this.authState.logout();

  this.closed.emit();

  this.router.navigate(['/login'], {
    replaceUrl: true
  });

},

      error: (error: HttpErrorResponse) => {

        this.errorMessage.set(
          error.error?.message ||
          'Failed to delete account'
        );

      }

    });

}

}
