import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { BuildingModel, BuildingModelDb, ElementId, FileModel, ProblemDescriptionModel } from '../models';
import { ConfigService } from './config.service';
import { FileService } from './file.service';
import { ProblemDescriptionService } from './problem-description.service';

@Injectable({ providedIn: 'root' })
export class BuildingService {
  constructor(
    private http: HttpClient,
    private config: ConfigService,
    private fileService: FileService,
    private problemDescriptionService: ProblemDescriptionService
  ) {}

  private get baseUrl(): string {
    return `${this.config.getApiBaseUrl()}/buildings`;
  }

  private get options() {
    return { withCredentials: true };
  }

  private toDbModel(building: BuildingModel): BuildingModelDb {
    return {
      id: building.id,
      name: building.name,
      location: building.location,
      problemDescription: building.problemDescription?.id ?? null,
      files: building.files.map((file: FileModel) => file.id)
    };
  }

  private async fromDbModel(db: BuildingModelDb): Promise<BuildingModel> {
    const [pd, files] = await Promise.all([
      db.problemDescription
      ? this.problemDescriptionService.getById(db.problemDescription)
      : Promise.resolve(null),
      Promise.all(
        db.files.map(id => this.fileService.getMetadata(id))
      )
    ]);

    return {
      id: db.id,
      name: db.name,
      location: db.location,
      problemDescription: pd,
      files
    };
  }

  async create(building: BuildingModel): Promise<BuildingModel> {
    const payload = this.toDbModel(building);

    const result = await firstValueFrom(
      this.http.post<BuildingModelDb>(this.baseUrl, payload, this.options)
    );
    if (!result) throw new Error('Failed to create building');
    return this.fromDbModel(result);
  }

  async getAll(): Promise<BuildingModel[]> {
    const result = await firstValueFrom(
      this.http.get<BuildingModelDb[]>(this.baseUrl, this.options)
    );
    return Promise.all((result ?? []).map(b => this.fromDbModel(b)));
  }

  async getById(id: ElementId): Promise<BuildingModel> {
    const result = await firstValueFrom(
      this.http.get<BuildingModelDb>(`${this.baseUrl}/${id}`, this.options)
    );
    if (!result) throw new Error('Building not found');
    return this.fromDbModel(result);
  }

  async update(building: BuildingModel): Promise<BuildingModel> {
    const payload = this.toDbModel(building);

    const result = await firstValueFrom(
      this.http.put<BuildingModelDb>(`${this.baseUrl}/${payload.id}`, payload, this.options)
    );
    if (!result) throw new Error('Failed to update building');
    return this.fromDbModel(result);
  }

  async delete(building: BuildingModel): Promise<void> {
    await firstValueFrom(
      this.http.delete(`${this.baseUrl}/${building.id}`, this.options)
    );
  }
}
