import {
  AfterViewInit,
  Component,
  CUSTOM_ELEMENTS_SCHEMA,
  ElementRef,
  ViewChild,
} from '@angular/core';
import ApexCharts from 'apexcharts';
import {
  ApexAxisChartSeries,
  ApexChart,
  ApexTitleSubtitle,
  ApexXAxis,
} from 'ng-apexcharts';
export type ChartOptions = {
  series: ApexAxisChartSeries;
  chart: ApexChart;
  xaxis: ApexXAxis;
  title: ApexTitleSubtitle;
};

@Component({
  selector: 'app-linechart',
  imports: [],
  templateUrl: './linechart.component.html',
  styleUrl: './linechart.component.scss',
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class LinechartComponent implements AfterViewInit {
  @ViewChild('chart', { static: true }) chartElement!: ElementRef;
  public chartOptions: Partial<ChartOptions>;

  constructor() {
    this.chartOptions = {
      chart: {
        type: 'line',
        background: '0000000000000',
        height: 400,
        foreColor: '#333',
        toolbar: {
          show: false,
        },
        zoom: {
          enabled: false,
        },
      },
      series: [
        {
          name: 'Sales',
          data: [10, 41, 35, 51, 49, 62, 69, 91, 148],
        },
      ],

      xaxis: {
        categories: [
          'Jan',
          'Feb',
          'Mar',
          'Apr',
          'May',
          'Jun',
          'Jul',
          'Aug',
          'Sep',
        ],
      },
    };
  }
  ngAfterViewInit() {
    const chart = new ApexCharts(
      this.chartElement.nativeElement,
      this.chartOptions
    );
    chart.render();
  }
}
