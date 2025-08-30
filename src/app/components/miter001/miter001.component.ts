import {
  AfterViewInit,
  Component,
  ElementRef,
  Input,
  OnChanges,
  Renderer2,
  SimpleChanges,
  ViewChild,
  
} from '@angular/core';
import { CommonModule } from '@angular/common';
@Component({
  selector: 'app-miter001',
  imports: [CommonModule],
  templateUrl: './miter001.component.html',
  styleUrl: './miter001.component.scss'
})
export class Miter001Component implements AfterViewInit, OnChanges{
  @ViewChild('pathElement') pathElement!: ElementRef<SVGPathElement>;
  @ViewChild('pathElement2') pathElement2!: ElementRef<SVGPathElement>;
  @ViewChild('rotateArrow') rotateArrow!: ElementRef<SVGPathElement>;

  @Input() mainRate: number;
  @Input() avgRate: number;
  @Input() icon!: String;
  @Input() fitContainer!: Boolean;


  private updateInterval: any;

  constructor(private renderer: Renderer2) {
    this.mainRate = 0
    this.avgRate = 0
  }

  ngAfterViewInit(): void {
    this.applyStyles();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['mainRate'] || changes['avgRate']) {
      if (this.pathElement && this.pathElement.nativeElement) {
        this.applyStyles();
      } else {
        setTimeout(() => this.applyStyles()); 
      }
      
    }
  }

  ngOnDestroy(): void {
    if (this.updateInterval) {
      clearInterval(this.updateInterval);
    }
  }

  applyStyles(): void {
    const totalLength = 670;
    const finishLine = 200;

    if (this.pathElement.nativeElement) {
      this.renderer.setStyle(
        this.pathElement.nativeElement,
        'transition',
        'stroke-dashoffset .2s ease-in-out'
      );
      this.renderer.setStyle(
        this.pathElement.nativeElement,
        'strokeDasharray',
        `${totalLength} ${totalLength}`
      );
      this.renderer.setStyle(
        this.pathElement.nativeElement,
        'strokeDashoffset',
        `${this.getPosition(100 - this.mainRate)}`
      );

    }
  }

  getPosition(percent: number): number {
    const finishLine = 200;
    const startLine = 670;

    if (percent < 0) percent = 0;
    if (percent > 100) percent = 100;

    return finishLine + (percent / 100) * (startLine - finishLine);
  }

  getRotation(percent: number): number {
    const startAngle = -135;
    const endAngle = 135;

    if (percent < 0) percent = 0;
    if (percent > 100) percent = 100;

    return startAngle + (percent / 100) * (endAngle - startAngle);
  }
}
