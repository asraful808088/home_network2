import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
@Component({
  selector: 'app-loading-banner',
  imports: [CommonModule],
  templateUrl: './loading-banner.component.html',
  styleUrl: './loading-banner.component.scss',
})
export class LoadingBannerComponent {
  @Input() state: number;
  constructor(){
    this.state = 1
  }
}
