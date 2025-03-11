import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})

export class ConfigService {
  private apiBaseUrl: string;

  constructor() {
    const frontendUrl = window.location.hostname;

    // Construct the backend URL, replacing 'app' with 'api'
    this.apiBaseUrl = frontendUrl.replace(/^(app)\./, 'api.');
  }

  getApiBaseUrl(): string {
    return `https://${this.apiBaseUrl}`;
  }
}
