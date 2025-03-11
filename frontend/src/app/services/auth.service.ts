import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})

export class AuthService {
  private tokenKey = 'auth_token';

  constructor() { }

  private setToken(tokenValue: object) {
    const tokenValueJSON = JSON.stringify(tokenValue);
    localStorage.setItem(this.tokenKey, tokenValueJSON);
  }

  private getToken(): object | null {
    const tokenValueJSON = localStorage.getItem(this.tokenKey);

    if (tokenValueJSON == null) return null;
    return JSON.parse(tokenValueJSON);
  }

  private removeToken() {
    localStorage.removeItem(this.tokenKey);
  }

  register(email: string) {
    console.log(`Registering user with email: ${email}`);
  }

  login(email: string) {
    this.setToken({
      userIdentifier: email,
      secret: 'secret'
    });
  }

  isAuthenticated(): boolean {
    // Returns true if token exists, otherwise false
    return !!this.getToken();
  }

  logout() {
    this.removeToken();
  }
}
