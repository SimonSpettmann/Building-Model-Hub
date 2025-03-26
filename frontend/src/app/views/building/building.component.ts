import { ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { HeaderComponent } from '../../components/header/header.component';
import { XeokitSdkComponent } from '../../components/xeokit-sdk/xeokit-sdk.component';
import { ImageCarouselComponent } from '../../components/image-carousel/image-carousel.component';
import { VisNetworkComponent } from '../../components/vis-network/vis-network.component';
import { BuildingService } from '../../services/building.service';
import { FileService } from '../../services/file.service';
import { BuildingModel, FileModel, ProblemDescriptionModel } from '../../models';

type ViewMode = 'buildingModel' | 'floorplans' | 'graphDump';

@Component({
  selector: 'app-building',
  standalone: true,
  imports: [CommonModule, HeaderComponent, VisNetworkComponent, XeokitSdkComponent, ImageCarouselComponent],
  templateUrl: './building.component.html',
  styleUrls: ['./building.component.scss']
})
export class BuildingComponent {
  selectedView: ViewMode = 'buildingModel';

  buildingId: string | null = null;
  building: BuildingModel | null = null;

  graphDump: string = '';
  buildingModel: string = '';
  floorplans: string[] = [];
  problemDescription: any = {};

  constructor(
    private route: ActivatedRoute,
    private buildingService: BuildingService,
    private fileService: FileService
  ) {
    this.route.paramMap.subscribe(params => {
      this.buildingId = params.get('id');
      if (this.buildingId) {
        this.loadBuildingData(this.buildingId);
      }
    });
  }

  private loadProblemDescription(problemDescription: ProblemDescriptionModel | null) {
    this.problemDescription = problemDescription?.data ?? null;
  }

  private loadFiles(files: FileModel[]) {
    const graphDump = files.find(f => f.type === 'graphDump');
    const buildingModel = files.find(f => f.type === 'buildingModel');
    const floorplans = files.filter(f => f.type === 'floorplan');

    const getUrl = (file: FileModel | undefined) =>
      file ? this.fileService.getDownloadUrl(file) : '';

    const getUrls = (files: FileModel[]) => files.map(
      file => this.fileService.getDownloadUrl(file)
    );

    this.graphDump = getUrl(graphDump);
    this.buildingModel = getUrl(buildingModel);
    this.floorplans = getUrls(floorplans);
  }

  async loadBuildingData(id: string): Promise<void> {
    try {
      const building = await this.buildingService.getById(id);
      if (!building) throw new Error('Building not found');

      this.building = building;
      this.loadProblemDescription(building.problemDescription);
      this.loadFiles(building.files);
    } catch (error) {
      console.error('Error loading building data:', error);
    }
  }

  async download(): Promise<void> {
    if (this.building) {
      await this.fileService.downloadBuilding(this.building);
    }
  }

  toggleView(view: ViewMode): void {
    this.selectedView = view;
  }

  get formattedJson(): string {
    return JSON.stringify(this.problemDescription, null, 2)
      .replace(/&/g, '&amp;')
      .replace(/\"/g, '&quot;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/\n/g, '<br>')
      .replace(/\s/g, '&nbsp;');
  }
}
