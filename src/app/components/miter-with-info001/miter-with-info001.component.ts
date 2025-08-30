import { Component, Input } from '@angular/core';
import { MiterComponent } from '../miter/miter.component';
@Component({
  selector: 'app-miter-with-info001',
  imports: [MiterComponent],
  templateUrl: './miter-with-info001.component.html',
  styleUrl: './miter-with-info001.component.scss'
})
export class MiterWithInfo001Component {
  @Input() icon!:String
  

}
