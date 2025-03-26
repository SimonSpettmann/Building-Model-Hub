import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { fido2Get, fido2Create } from '@ownid/webauthn';

import { ConfigService } from './config.service';

interface AuthToken {
  userIdentifier: string;
}

interface LoginResponse {
  success: boolean;
  data: {
    userIdentifier: string;
  };
}

@Injectable({
  providedIn: 'root'
})

export class AuthService {
  private api: string;

  private tokenKey = 'AuthService';

  constructor(private http: HttpClient, private configService: ConfigService) {
    this.api = this.configService.getApiBaseUrl();
  }

  private setToken(token: AuthToken) {
    const tokenValueJSON = JSON.stringify(token);
    localStorage.setItem(this.tokenKey, tokenValueJSON);
  }

  private getToken(): AuthToken | null {
    const tokenValueJSON = localStorage.getItem(this.tokenKey);
    if (tokenValueJSON == null) return null;
    return JSON.parse(tokenValueJSON) as AuthToken;
  }

  private removeToken() {
    localStorage.removeItem(this.tokenKey);
  }

  async register(email: string): Promise<boolean> {
    const username: string = email;

    try {
      const api_endpoint_register_start: string = `${this.api}/users/register/start`;
      const api_endpoint_register_finish: string = `${this.api}/users/register/finish`;

      const response_start = await this.http.post(api_endpoint_register_start, { username }).toPromise();
      const publicKeyCredentialCreationOptions = response_start as PublicKeyCredentialCreationOptions;

      const fidoData = await fido2Create(publicKeyCredentialCreationOptions, username);

      const response_finish = await this.http.post<boolean>(api_endpoint_register_finish, fidoData).toPromise();

      if (response_finish !== true) {
        throw new Error(`Unexpected backend response - ${JSON.stringify(response_finish)}`);
      }
      return true;
    } catch (error) {
      console.error("Error during registration:", error);
      return false;
    }
  }

  async login(email: string): Promise<boolean> {
    try {
      const username: string = email;

      const api_endpoint_login_start: string = `${this.api}/users/login/start`;
      const api_endpoint_login_finish: string = `${this.api}/users/login/finish`;

      const response_start = await this.http.post(api_endpoint_login_start, { username }).toPromise();
      const publicKeyCredentialRequestOptions = response_start as PublicKeyCredentialRequestOptions;

      const assertion = await fido2Get(publicKeyCredentialRequestOptions, username);

      const response_finish = await this.http.post<LoginResponse>(
        api_endpoint_login_finish, assertion, { withCredentials: true }
      ).toPromise();

      if (!response_finish || !response_finish.data || !response_finish.data.userIdentifier) {
        throw new Error("The response did not contain the user identifier");
      }

      const userIdentifier = response_finish.data.userIdentifier;

      this.setToken({
        userIdentifier: userIdentifier,
      });

      return true;
    } catch (error) {
      console.error("Error during login:", error);
      return false;
    }
  }

  async logout() {
    const api_endpoint_logout: string = `${this.api}/users/logout`;

    try {
      await this.http.post(api_endpoint_logout, {}, { withCredentials: true }).toPromise();
    } catch (error) {
      console.error("Error during logout:", error);
    } finally {
      this.removeToken();
    }
  }

  async isAuthenticated(): Promise<boolean> {
    // Check if the token exists
    if (!this.getToken()) return false;

    // Check if the server validates login
    try {
      await this.http.get(
        `${this.api}/users/validate`,
        { withCredentials: true }
      ).toPromise();

      // If the request succeeds (status 200), return true
      return true;
    } catch (error: any) {
      if (error.status >= 400 && error.status < 500) {
        // If the request fails with a 4xx error, return false
        return false;
      } else {
        // If the request fails with any other error, throw it
        throw error;
      }
    }
  }

  getUserIdentifier(): string {
    const authToken: AuthToken | null = this.getToken();
    if (!authToken) throw new Error("No auth token found");

    return authToken.userIdentifier;
  }  
}
