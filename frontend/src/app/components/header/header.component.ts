import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss']
})
export class HeaderComponent {
  userIdentifier: string = '';

  constructor(private router: Router, private authService: AuthService) {
    this.userIdentifier = this.authService.getUserIdentifier();
  }

  navigateTo(target: string): void {
    switch (target) {
      case 'upload':
        this.router.navigate(['/upload']);
        break;
      case 'home':
        this.router.navigate(['/']);
        break;
    }
  }

  confirmLogout(): void {
    if (confirm('Logout?')) {
      this.router.navigate(['/logout']);
    }
  }
}
