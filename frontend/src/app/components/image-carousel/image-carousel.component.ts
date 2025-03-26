import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-image-carousel',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './image-carousel.component.html',
  styleUrls: ['./image-carousel.component.scss']
})
export class ImageCarouselComponent {
  @Input() images: string[] = [];
  @Input() alt: string = '';

  currentIndex: number = 0;

  get canGoPrev(): boolean {
    return this.currentIndex > 0;
  }

  get canGoNext(): boolean {
    return this.currentIndex < this.images.length - 1;
  }

  prevImage(): void {
    if (this.canGoPrev) this.currentIndex--;
  }

  nextImage(): void {
    if (this.canGoNext) this.currentIndex++;
  }
}
