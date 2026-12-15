import { Component, inject, computed, signal, OnInit,effect  } from '@angular/core';
import { Router, NavigationEnd, RouterLink ,ActivatedRoute} from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { filter, map ,finalize} from 'rxjs';
import { DiplomaService } from '../../../core/services/diploma';
import {DiplomaDetails} from '../../../core/models/diploma.model';
import { HttpErrorResponse } from '@angular/common/http';

interface BreadcrumbItem {
  label: string;
  url?: string;
}

@Component({
  imports: [RouterLink],
  selector: 'app-breadcrumb',
  styleUrl: './breadcrumb.css',
  templateUrl: './breadcrumb.html',
})
export class Breadcrumb  { 

  
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly diplomaService = inject(DiplomaService);
  readonly diploma = signal<DiplomaDetails | null>(null);
  readonly errorMessage = signal<string | null>(null);
  readonly isLoading = signal(false);

readonly currentUrl = toSignal(
  this.router.events.pipe(
    filter(event => event instanceof NavigationEnd),
    map(() => this.router.url)
  ),
  {
    initialValue: this.router.url
  }
);
constructor() {
  effect(() => {
    const url = this.currentUrl();

    if (url.startsWith('/diplomas/')) {
      this.loadDiploma();
    }
  });
}

  loadDiploma(): void {

    // const id = this.route.snapshot.paramMap.get('id');
    const url = this.currentUrl();
    console.log('Diploma url:', url);

 const id = this.currentUrl().split('/')[2];

console.log('Diploma ID:', id);

    if (!id) {
      this.errorMessage.set('Invalid diploma.');
      return;
    }

    
    this.errorMessage.set(null);

    this.diplomaService
      .getDiplomaById(id)
      .pipe(
        finalize(() => this.isLoading.set(false))
      )
      .subscribe({

        next: response => {

          if (response.status) {
            this.diploma.set(response.payload.diploma);
          } else {
            this.errorMessage.set(
              'Unable to load exams.'
            );
          }

        },

        error: (error: HttpErrorResponse) => {

          this.errorMessage.set(
            error.status === 401
              ? 'Please sign in again.'
              : error.error?.message ||
                'Unable to load exams.'
          );

        }

      });
  }

readonly breadcrumbs = computed<BreadcrumbItem[]>(() => {

  const url = this.currentUrl();

  if (url === '/diplomas') {
    return [
      { label: 'Diplomas' }
    ];
  }

  if (url.startsWith('/diplomas/')) {
    
    return [

      { label: 'Diplomas', url: '/diplomas' },
      { label: this.diploma()?.title || 'Diplomas' }
    ];
  }

  if (url.startsWith('/exams/')) {
    return [
      { label: 'Diplomas', url: '/diplomas' },
      { label: this.diploma()?.title || 'Diploma' },
      { label: 'Exam Questions' }
    ];
  }
  if (url.startsWith('/account-settings/change-password')) {
  return [
    {
      label: 'Account',
      url: '/account-settings/profile'
    },
    {
      label: 'Change Password'
    }
  ];
}

if (url.startsWith('/account-settings')) {
  return [
    { label: 'Account' }
  ];
}

  return [];
});

}
