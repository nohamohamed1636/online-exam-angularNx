import { Component ,inject,signal,OnInit} from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { finalize } from 'rxjs';

import { DiplomaService } from '../../../core/services/diploma';
import { Diploma } from '../../../core/models/diploma.model';
import { DeplomaCard } from '../components/deploma-card';
import { Router } from '@angular/router';
import { PageHeader } from '../../../shared/components/page-header/page-header';

@Component({
  selector: 'app-diploma-test',
  imports: [DeplomaCard,PageHeader],
  templateUrl: './diploma-test.html',
  styleUrl: './diploma-test.css',
})
export class DiplomaTest implements OnInit{

  private readonly diplomaService = inject(DiplomaService);
 private readonly router = inject(Router);

  readonly diplomas = signal<Diploma[]>([]);
  readonly isLoading = signal(false);
  readonly errorMessage = signal<string | null>(null);

  readonly currentPage = signal(0);
  readonly totalPages = signal(1);

  private readonly pageSize = 6;

  ngOnInit(): void {
    this.loadDiplomas();
  }

  loadDiplomas(): void {

    if (
      this.isLoading() ||
      this.currentPage() >= this.totalPages()
    ) {
      return;
    }

    const nextPage = this.currentPage() + 1;

    this.isLoading.set(true);
    this.errorMessage.set(null);

    this.diplomaService
      .getDiplomas(nextPage, this.pageSize)
      .pipe(
        finalize(() => this.isLoading.set(false))
      )
      .subscribe({

        next: response => {

          this.diplomas.update(items => [
            ...items,
            ...response.payload.data
          ]);

          this.currentPage.set(
            response.payload.metadata.page
          );

          this.totalPages.set(
            response.payload.metadata.totalPages
          );
        },

        error: (error: HttpErrorResponse) => {

          this.errorMessage.set(
            error.status === 401
              ? 'Please sign in again.'
              : error.error?.message ||
                'Unable to load diplomas.'
          );

        }

      });
  }

  openDiploma(id: string): void {
  this.router.navigate(['/diplomas', id, 'exams']);
  }

}
