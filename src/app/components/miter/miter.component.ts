import { CommonModule } from '@angular/common';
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
@Component({
  imports: [CommonModule],
  standalone: true,
  selector: 'app-miter',
  templateUrl: './miter.component.html',
  styleUrls: ['./miter.component.scss'],
})
export class MiterComponent implements AfterViewInit, OnChanges {
  @ViewChild('pathElement') pathElement!: ElementRef<SVGPathElement>;
  @ViewChild('pathElement2') pathElement2!: ElementRef<SVGPathElement>;
  @ViewChild('rotateArrow') rotateArrow!: ElementRef<SVGPathElement>;

  @Input() mainRate: number;
  @Input() avgRate: number;
  @Input() icon!: String;
  @Input() hide2ndline!: Boolean;
  @Input() fitContainer!: Boolean;

  private updateInterval: any;

  constructor(private renderer: Renderer2) {
    this.mainRate = 0;
    this.avgRate = 0;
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
      if (!this.hide2ndline) {
        this.renderer.setStyle(
          this.pathElement2.nativeElement,
          'transition',
          'stroke-dashoffset .2s ease-in-out'
        );
        this.renderer.setStyle(
          this.pathElement2.nativeElement,
          'strokeDasharray',
          `${totalLength} ${totalLength}`
        );
        this.renderer.setStyle(
          this.pathElement2.nativeElement,
          'strokeDashoffset',
          `${this.getPosition(100 - this.avgRate)}`
        );
      }

      this.renderer.setStyle(
        this.rotateArrow.nativeElement,
        'transition',
        `.2s`
      );
      this.renderer.setStyle(
        this.rotateArrow.nativeElement,
        'transform',
        `rotate(${this.getRotation(this.mainRate)}deg)`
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
