import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { ProblemDescriptionModel } from '../models';
import { ConfigService } from './config.service';

@Injectable({ providedIn: 'root' })
export class ProblemDescriptionService {
  constructor(
    private http: HttpClient,
    private config: ConfigService
  ) { }

  private get baseUrl(): string {
    return `${this.config.getApiBaseUrl()}/pds`;
  }

  private get options() {
    return { withCredentials: true };
  }

  async create(pd: ProblemDescriptionModel): Promise<ProblemDescriptionModel> {
    const result = await firstValueFrom(
      this.http.post<ProblemDescriptionModel>(this.baseUrl, pd, this.options)
    );
    if (!result) throw new Error('Failed to create problem description');
    return result;
  }

  async getAll(): Promise<ProblemDescriptionModel[]> {
    const result = await firstValueFrom(
      this.http.get<ProblemDescriptionModel[]>(this.baseUrl, this.options)
    );
    return result ?? [];
  }

  async getById(id: string): Promise<ProblemDescriptionModel> {
    const result = await firstValueFrom(
      this.http.get<ProblemDescriptionModel>(`${this.baseUrl}/${id}`, this.options)
    );
    if (!result) throw new Error('Problem description not found');
    return result;
  }

  async update(pd: ProblemDescriptionModel): Promise<ProblemDescriptionModel> {
    const result = await firstValueFrom(
      this.http.put<ProblemDescriptionModel>(`${this.baseUrl}/${pd.id}`, pd, this.options)
    );
    if (!result) throw new Error('Failed to update problem description');
    return result;
  }

  async delete(pd: ProblemDescriptionModel): Promise<void> {
    await firstValueFrom(
      this.http.delete(`${this.baseUrl}/${pd.id}`, this.options)
    );
  }
}
