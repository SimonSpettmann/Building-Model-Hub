import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { inject } from '@angular/core';

import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
  providers: [AuthService]
})

export class LoginComponent {
  private authService = inject(AuthService);
  private router = inject(Router);

  email: string = '';

  async login() {
    const success = await this.authService.login(this.email);

    if (success) this.router.navigate(['/']);
    else console.error('Login failed');
  }

  navigateToRegister() {
    this.router.navigate(['/registration']);
  }
}
