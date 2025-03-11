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

  register() {
    this.authService.register(this.email);

    // Redirect user to home after login
    this.router.navigate(['/']);
  }
}
