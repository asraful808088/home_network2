import { Component, EventEmitter, Output } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { HeadbarComponent } from "../headbar/headbar.component";

@Component({
  selector: 'app-dynamicbody',
  imports: [RouterOutlet, HeadbarComponent],
  templateUrl: './dynamicbody.component.html',
  styleUrl: './dynamicbody.component.scss'
})
export class DynamicbodyComponent {
  @Output() onMenuFile:EventEmitter<void>
  constructor(){
    this.onMenuFile = new EventEmitter()
  }
  onMenu():void{
    this.onMenuFile.emit()
  }
}
