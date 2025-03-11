import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { inject } from '@angular/core';

import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-registration',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './registration.component.html',
  styleUrl: './registration.component.scss',
  providers: [AuthService]
})

export class RegistrationComponent {
  private authService = inject(AuthService);
  private router = inject(Router);

  email: string = '';

  async register() {
    const success = await this.authService.register(this.email);

    if (success) this.router.navigate(['/']);
    else console.error('Registration failed');
  }

  navigateToLogin() {
    this.router.navigate(['/login']);
  }
}
