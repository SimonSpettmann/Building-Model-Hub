import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import JSZip from 'jszip';
import { saveAs } from 'file-saver';

import { ElementId, FileModel, FileModelType, BuildingModel } from '../models';
import { ConfigService } from './config.service';

@Injectable({ providedIn: 'root' })
export class FileService {
  constructor(
    private http: HttpClient,
    private config: ConfigService
  ) { }

  private get baseUrl(): string {
    return `${this.config.getApiBaseUrl()}/files`;
  }

  private get options() {
    return { withCredentials: true };
  }

  private triggerDownload(blob: Blob, filename: string) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  async upload(file: File, type: FileModelType): Promise<FileModel> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('type', type);

    const result = await firstValueFrom(
      this.http.post<FileModel>(this.baseUrl, formData, this.options)
    );

    if (!result) throw new Error('File upload failed');
    return result;
  }

  async getMetadata(id: ElementId): Promise<FileModel> {
    const result = await firstValueFrom(
      this.http.get<FileModel>(`${this.baseUrl}/${id}`, this.options)
    );
    if (!result) throw new Error('File not found');
    return result;
  }

  getDownloadUrl(file: FileModel): string {
    return `${this.baseUrl}/download/${file.id}`;
  }

  async downloadToDevice(file: FileModel): Promise<void> {
    const blob = await firstValueFrom(
      this.http.get(`${this.baseUrl}/download/${file.id}`, {
        ...this.options,
        responseType: 'blob' as const
      })
    );
    this.triggerDownload(blob, file.name);
  }

  async downloadBuilding(building: BuildingModel): Promise<void> {
    const zip = new JSZip();

    const buildingJson = JSON.stringify(
      { name: building.name, location: building.location }, null, 4
    );

    zip.file('building.json', buildingJson + '\n');

    if (building.problemDescription) {
      const problemDescriptionJson = JSON.stringify(
        building.problemDescription.data, null, 4
      );

      zip.file(
        'problem-description/problem-description.json',
        problemDescriptionJson + '\n'
      );
    }

    for (const file of building.files) {
      const url = this.getDownloadUrl(file);
      const response = await fetch(url, { credentials: 'include' });

      if (!response.ok) {
        console.warn(`Skipping file ${file.name} due to failed fetch.`);
        continue;
      }

      const blob = await response.blob();

      switch (file.type) {
        case 'buildingModel': {
          zip.file(`files/${file.name}`, blob);
          break;
        }
        case 'graphDump': {
          zip.file(`files/${file.name}`, blob);
          break;
        }
        case 'floorplan': {
          zip.file(`files/floorplans/${file.name}`, blob);
          break;
        }
      }
    }

    const content = await zip.generateAsync({ type: 'blob' });
    const zipName = `${building.name}.zip`;
    saveAs(content, zipName);
  }

  async delete(file: FileModel): Promise<void> {
    await firstValueFrom(
      this.http.delete(`${this.baseUrl}/${file.id}`, this.options)
    );
  }
}
