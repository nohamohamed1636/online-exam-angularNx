import { Component } from '@angular/core';
import {LucideUserRound,LucideLock,LucideLogOut} from '@lucide/angular';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-account-sidebar',
  imports: [ LucideUserRound,
  LucideLock,
  LucideLogOut, RouterLink,
  RouterLinkActive],
  templateUrl: './account-sidebar.html',
  styleUrl: './account-sidebar.css',
})
export class AccountSidebar {}
