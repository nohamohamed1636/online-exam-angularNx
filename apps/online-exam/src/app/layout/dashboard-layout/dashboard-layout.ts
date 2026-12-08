import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import {Sidebar} from '../../layout/dashboard-layout/components/sidebar';
import {Breadcrumb} from '../../shared/components/breadcrumb/breadcrumb';

@Component({
  imports: [Sidebar, Breadcrumb, RouterOutlet],
  selector: 'app-dashboard-layout',
  styleUrl: './dashboard-layout.css',
  templateUrl: './dashboard-layout.html',
})
export class DashboardLayout {
}
