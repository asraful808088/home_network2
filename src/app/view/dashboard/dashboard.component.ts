import { CommonModule } from '@angular/common';
import { Component, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { CheckAuthComponent } from '../../components/check-auth/check-auth.component';
import { LinechartComponent } from '../../components/linechart/linechart.component';
import { MiterWithInfo001Component } from '../../components/miter-with-info001/miter-with-info001.component';
import { MiterComponent } from '../../components/miter/miter.component';
import { Miter001Component } from '../../components/miter001/miter001.component';
import { WebsocketService } from '../../service/websocket.service';
import { UserState } from '../../store/user/reducer/user.reducer';
import { UserstoreService } from '../../store/user/userstore.service';
@Component({
  selector: 'app-dashboard',
  imports: [
    MiterWithInfo001Component,
    CommonModule,
    Miter001Component,
    LinechartComponent,
    CheckAuthComponent,
    MiterComponent,
  ],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
})
export class DashboardComponent implements OnDestroy {
  userInfo!: UserState;
  loadingStage: string | null;
  systemInfo: any;
  storeTrackter: any;

  startinterval(): void {
    this.storeTrackter = setInterval(() => {
      this.websocketService.sendMessage(
        JSON.stringify({
          type: 'get_system_info_loop',
        })
      );
    }, 4000);
  }
  constructor(
    private store: Store,
    private userStore: UserstoreService,
    private router: Router,
    private websocketService: WebsocketService
  ) {
    this.websocketService.onSystemAllInfo = (info: any) => {
      this.systemInfo = info;
    };
    this.websocketService.onInitFinish = () => {
      this.websocketService.sendMessage(
        JSON.stringify({
          type: 'get_all_info',
        })
      );
      this.startinterval();
    };
    this.websocketService.onSystemAllInfoLoop = (info: any) => {
      // console.log(info)
      this.systemInfo = {
        ...this.systemInfo,
        ...info,
      };
    };

    this.loadingStage = 'panding';
    this.userStore.info$.subscribe((data: UserState) => {
      this.loadingStage = data.stage;
      if (data.email && data.username && data.id) {
        this.userInfo = data;
      } else {
        this.router.navigate(['/auth']);
      }
    });
  }

  checkRate(v: any, v2: any): any {
    return (100 - (v / v2) * 100).toFixed(2);
  }
  ngOnDestroy(): void {
    try {
      clearInterval(this.storeTrackter);
    } catch (error) {}
  }
}
