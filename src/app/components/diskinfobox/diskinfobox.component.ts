import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { MiterComponent } from '../miter/miter.component';
import { LoadingBannerComponent } from "../loading-banner/loading-banner.component";
@Component({
  selector: 'app-diskinfobox',
  imports: [MiterComponent, CommonModule, LoadingBannerComponent],
  templateUrl: './diskinfobox.component.html',
  styleUrl: './diskinfobox.component.scss',
})
export class DiskinfoboxComponent implements OnInit {
  @Input() diskInfo: any;
  @Output() onClose:EventEmitter<void>
  loadingBanner:number
  constructor() {
    this.onClose = new EventEmitter()
    this.loadingBanner = 1
  }
  ngOnInit(): void {
  }
  onTriming(name: string) {
    return name.replace(':\\', '');
  }

  formatSize(sizeInBytes: any, precision = 2) {
    if (sizeInBytes >= 1024 ** 3) {
      return (sizeInBytes / 1024 ** 3).toFixed(precision) + ' GB';
    } else if (sizeInBytes >= 1024 ** 2) {
      return (sizeInBytes / 1024 ** 2).toFixed(precision) + ' MB';
    } else if (sizeInBytes >= 1024) {
      return (sizeInBytes / 1024).toFixed(precision) + ' KB';
    } else {
      return sizeInBytes + ' B';
    }
  }
  closeSide():void{
    this.onClose.emit()
  }
}
