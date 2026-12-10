import { Component } from '@angular/core';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { LucideUserRound, LucideChevronLeft } from '@lucide/angular';
import { PageHeader } from '../../../shared/components/page-header/page-header';
import { AccountSidebar } from './../account-sidebar/account-sidebar';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-account-settings-home',
  imports: [LucideUserRound,
  LucideChevronLeft,PageHeader,AccountSidebar,RouterOutlet],
  templateUrl: './account-settings-home.html',
  styleUrl: './account-settings-home.css',
})
export class AccountSettingsHome {

  private readonly router = inject(Router);

goBack(): void {
  this.router.navigate(['/diplomas']);
}

}
