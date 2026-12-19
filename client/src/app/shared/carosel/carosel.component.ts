
import { Component, Input, OnChanges } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-carousel',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './carosel.component.html',
  styleUrls: ['./carosel.component.css']
})
export class CarouselComponent implements OnChanges {

  @Input() images: string[] = [];

  selectedImage = '';

  ngOnChanges(): void {
    this.selectedImage = this.images?.[0] || '';
  }

  selectImage(image: string): void {
    this.selectedImage = image;
  }
}
