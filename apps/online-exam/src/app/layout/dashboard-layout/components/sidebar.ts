import { Component,signal,inject } from '@angular/core';
import { RouterLink, RouterLinkActive,Router } from '@angular/router';
import { TokenService } from '../../../../app/core/services/token';

@Component({
  imports: [RouterLink, RouterLinkActive],
  selector: 'app-sidebar',
  styleUrl: './sidebar.css',
  templateUrl: './sidebar.html',
})
export class Sidebar {

 private readonly tokenService = inject(TokenService);
  private readonly router = inject(Router);
  readonly menuOpen = signal(false);

  // readonly user = this.tokenService.getUser();
  readonly user = this.tokenService.currentUser;



  toggleMenu(): void {
    this.menuOpen.update(value => !value);
  }

  closeMenu(): void {
    this.menuOpen.set(false);
  }
  
  logout(): void {
  this.tokenService.clear();
  this.closeMenu();

  this.router.navigate(['/login'], {
    replaceUrl: true
  });
}

}
