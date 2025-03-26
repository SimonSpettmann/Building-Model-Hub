import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { HeaderComponent } from '../../components/header/header.component';
import { BuildingService } from '../../services/building.service';
import { BuildingModel } from '../../models';

interface SearchResult extends BuildingModel {
  score: number;
}

@Component({
  selector: 'app-dashboard',
  imports: [CommonModule, FormsModule, HeaderComponent, RouterModule],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent {
  searchQuery: string = '';
  debounceTimer: any = null;
  searchResultsReady: boolean = false;
  buildings: SearchResult[] = [];

  constructor(
    private router: Router,
    private buildingService: BuildingService
  ) { }

  onInputChange(query: string): void {
    clearTimeout(this.debounceTimer);
    this.searchResultsReady = false;

    if (query.trim() === '') return;

    this.debounceTimer = setTimeout(() => {
      this.handleSearch(query);
    }, 300);
  }

  switchToBuildingSelf(buildingId: string): void {
    this.router.navigate(['/building', buildingId]);
  }

  switchToBuildingBlank(event: MouseEvent, buildingId: string): void {
    if (event.button === 1) {
      window.open(`/building/${buildingId}`, '_blank');
    }
  }

  private parseQuery(query: string): string {
    return query.trim();
  }

  private async searchBuildings(query: string): Promise<SearchResult[]> {
    // TODO: Implement search based on query and with accurate scores
    try {
      const allBuildings: BuildingModel[] = await this.buildingService.getAll();

      const allBuildingsWithScores = allBuildings.map(
        (b) => ({...b, score: Math.floor(Math.random() * 101)})
      );

      return allBuildingsWithScores;
    } catch (error) {
      console.error('Failed to search buildings:', error);
      return [];
    }
  }

  private sortBuildings(buildings: SearchResult[]): SearchResult[] {
    return buildings.sort((a, b) => b.score - a.score);
  }

  private async handleSearch(query: string): Promise<void> {
    const parsedQuery = this.parseQuery(query);
    const results = await this.searchBuildings(parsedQuery);
    this.buildings = this.sortBuildings(results);

    this.searchResultsReady = true;
  }
}
