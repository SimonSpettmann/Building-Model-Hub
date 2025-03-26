import { Component, ElementRef, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { HeaderComponent } from '../../components/header/header.component';
import { FileService } from '../../services/file.service';
import { ProblemDescriptionService } from '../../services/problem-description.service';
import { BuildingService } from '../../services/building.service';
import { FileModel, ProblemDescriptionModel, BuildingModel } from '../../models';

@Component({
  selector: 'app-upload',
  imports: [HeaderComponent, FormsModule],
  templateUrl: './upload.component.html',
  styleUrls: ['./upload.component.scss']
})
export class UploadComponent {
  name: string = '';
  location: string = '';
  problemDescriptionRaw: string = '';

  @ViewChild('graphDumpInput') graphDumpRef!: ElementRef<HTMLInputElement>;
  @ViewChild('buildingModelInput') buildingModelRef!: ElementRef<HTMLInputElement>;
  @ViewChild('floorplanInput') floorplanRef!: ElementRef<HTMLInputElement>;

  constructor(
    private fileService: FileService,
    private pdService: ProblemDescriptionService,
    private buildingService: BuildingService,
    private router: Router
  ) { }

  async handleUpload(event: Event): Promise<void> {
    event.preventDefault();

    if (!this.validateFiles()) return;

    const graphDump = this.graphDumpRef.nativeElement.files?.[0] ?? null;
    const buildingModel = this.buildingModelRef.nativeElement.files?.[0] ?? null;
    const floorplans = Array.from(this.floorplanRef.nativeElement.files ?? []);

    try {
      const uploadedFiles: FileModel[] = [];

      if (graphDump) {
        const graphDumpFileModel = await this.fileService.upload(
          graphDump, 'graphDump');
        uploadedFiles.push(graphDumpFileModel);
      }

      if (buildingModel) {
        const buildingModelFileModel = await this.fileService.upload(
          buildingModel, 'buildingModel');
        uploadedFiles.push(buildingModelFileModel);
      }

      for (const file of floorplans) {
        const floorplanFileModel = await this.fileService.upload(
          file, 'floorplan');
        uploadedFiles.push(floorplanFileModel);
      }

      let pd: ProblemDescriptionModel | null = null;
      if (this.problemDescriptionRaw.trim()) {
        const parsed = JSON.parse(this.problemDescriptionRaw);
        pd = await this.pdService.create({ id: '', data: parsed });
      }

      const newBuilding: BuildingModel = {
        id: null,
        name: this.name,
        location: this.location,
        problemDescription: pd ?? null,
        files: uploadedFiles
      };

      await this.buildingService.create(newBuilding);
      console.log('Upload successful');
      await this.router.navigate(['/']);
    } catch (error) {
      console.error('Upload failed:', error);
    }
  }

  validateFiles(): boolean {
    const graphDump = this.graphDumpRef.nativeElement.files?.[0];
    const buildingModel = this.buildingModelRef.nativeElement.files?.[0];
    const floorplans = this.floorplanRef.nativeElement.files ?? [];

    if (graphDump && !graphDump.name.endsWith('.dump')) {
      console.error('Invalid Graph Dump file. Must be .dump');
      return false;
    }

    if (buildingModel && !buildingModel.name.endsWith('.ifc')) {
      console.error('Invalid 3D Model file. Must be .ifc');
      return false;
    }

    for (const file of floorplans) {
      if (!file.type.startsWith('image/')) {
        console.error('Invalid floor plan file. Must be an image.');
        return false;
      }
    }

    return true;
  }
}
