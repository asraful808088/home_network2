import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-file-with-ext',
  imports: [],
  templateUrl: './file-with-ext.component.html',
  styleUrl: './file-with-ext.component.scss',
})
export class FileWithExtComponent {
  @Input() lable!: String;
  constructor() {
    this.lable = 'txt';
  }
}
