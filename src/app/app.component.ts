import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import { Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { Store } from '@ngrx/store';
import { NgApexchartsModule } from 'ng-apexcharts';
import { DynamicbodyComponent } from './components/dynamicbody/dynamicbody.component';
import { NavbarComponent } from './components/navbar/navbar.component';
import { server } from './config/config';
import { UserService } from './network/user.service';
import { WebsocketService } from './service/websocket.service';
import {
  setActivityInfo,
  setActivityItems,
  setActivityStage,
} from './store/activity/actions/activity.actions';
import { ActivityInfoService } from './store/activity/activity-info.service';
import { setUser, setUserStage } from './store/user/actions/user.actions';
import { UserState } from './store/user/reducer/user.reducer';
import { UserstoreService } from './store/user/userstore.service';

@Component({
  selector: 'app-root',
  imports: [
    NavbarComponent,
    DynamicbodyComponent,
    CommonModule,
    NgApexchartsModule,
    HttpClientModule,
  ],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class AppComponent {
  title = 'home_client';
  userInfo!: UserState;
  openMenu:boolean
  
  constructor(
    private userStore: UserstoreService,
    private userservice: UserService,
    private store: Store,
    private websocketService: WebsocketService,
    private activityStore: ActivityInfoService
  ) {
    this.openMenu = false
    this.websocketService.onInit = (msg: any) => {
      store.dispatch(setActivityItems({ list_of_user: msg.list_of_users }));
      store.dispatch(
        setActivityInfo({
          username: this.userInfo.username,
          id: this.userInfo.id,
        })
      );
      store.dispatch(setActivityStage({ stage: 'done' }));
    };
    this.userStore.info$.subscribe((data: UserState) => {
      if (data?.email && data?.id && data?.username) {
        this.userInfo = data;
      }
    });
    // this.store.dispatch(
    //   setUser({
    //     email: data?.token?.email,
    //     username: data?.token?.username,
    //     id: data?.token?._id,
    //   })
    // );
    // this.store.dispatch(
    //   setUserStage({
    //     stage: 'done',
    //   })
    // );
    userservice.check_auth((data: any) => {
      if (data?.token) {
        this.store.dispatch(
          setUser({
            email: data?.token?.email,
            username: data?.token?.username,
            id: data?.token?._id,
             role:data?.token.role
          })
        );
        this.store.dispatch(
          setUserStage({
            stage: 'done',
          })
        );
        this.websocketService.connect(
          `${server.ws_server_api}/ws/${data?.token?._id}`
        );
      } else {
        this.store.dispatch(
          setUserStage({
            stage: 'done',
          })
        );
      }
    });
  }
  onCloseMenu():void{
    this.openMenu = !this.openMenu 
  }
}
