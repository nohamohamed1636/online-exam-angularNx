import { Component,inject, signal, OnInit } from '@angular/core';
import {ActivatedRoute,RouterLink,Router} from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { finalize } from 'rxjs';
import { DiplomaService } from '../../../core/services/diploma';
import {DiplomaDetails} from '../../../core/models/diploma.model';
import {ExamCard} from '../../exams/components/exam-card';
import { PageHeader } from '../../../shared/components/page-header/page-header';

@Component({
  selector: 'app-exam-list',
  imports: [RouterLink, ExamCard, PageHeader],
  templateUrl: './exam-list.html',
  styleUrl: './exam-list.css',
})
export class ExamList {

    private readonly route = inject(ActivatedRoute);

  private readonly diplomaService = inject(DiplomaService);
  private readonly router = inject(Router);

  readonly diploma = signal<DiplomaDetails | null>(null);

  readonly isLoading = signal(false);

  readonly errorMessage = signal<string | null>(null);

  ngOnInit(): void {
    this.loadDiploma();
  }

  loadDiploma(): void {

    const id = this.route.snapshot.paramMap.get('id');

    if (!id) {
      this.errorMessage.set('Invalid diploma.');
      return;
    }

    this.isLoading.set(true);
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

  startExam(id: string): void {

    console.log('1. Selected Exam ID:', id);
  this.router.navigate([
    '/exams',
    id,
    'questions'
  ]);

}

}
