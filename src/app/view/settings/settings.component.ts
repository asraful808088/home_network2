import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { CheckAuthComponent } from '../../components/check-auth/check-auth.component';
import { DialogBoxComponent } from '../../components/dialog-box/dialog-box.component';
import { LoadingBannerComponent } from '../../components/loading-banner/loading-banner.component';
import { AdminInfoService } from '../../network/admin-info.service';
import { BotService } from '../../network/bot.service';
import { OtherService } from '../../network/other.service';
import { UploaderService } from '../../service/uploader.service';
import { UserState } from '../../store/user/reducer/user.reducer';
import { UserstoreService } from '../../store/user/userstore.service';
@Component({
  selector: 'app-settings',
  imports: [
    CheckAuthComponent,
    CommonModule,
    DialogBoxComponent,
    FormsModule,
    LoadingBannerComponent,
  ],
  templateUrl: './settings.component.html',
  styleUrl: './settings.component.scss',
})
export class SettingsComponent implements OnInit {
  userInfo!: UserState;
  loadingStage: string | null;
  request_item: any = [];
  path_doc: any = [];
  path_name: string;
  access_user_info: any;
  selectPathVar: any;
  all_bot_list_items: any = [];
  store_user_info: any;
  store_user_access_info: any;
  botpermission: any;
  loadPageStatus1: number;
  loadPageStatus2: number;
  loadPageStatus3: number;
  constructor(
    private store: Store,
    private userStore: UserstoreService,
    private router: Router,
    private adminInfoService: AdminInfoService,
    private uploaderService: UploaderService,
    private botService: BotService,
    private otherService: OtherService
  ) {
    this.loadPageStatus1 = 1;
    this.loadPageStatus2 = 1;
    this.loadPageStatus3 = 1;
    this.path_name = '';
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
  onGetChatBot(): void {
    this.botService.getBotItems((cb: any) => {
      if (cb.items) {
        this.all_bot_list_items = cb.items;
         if (cb.items == 0) {
            this.loadPageStatus3 = 2;
          } else {
            this.loadPageStatus3 = 3;
          }
      }
    });
  }
  ngOnInit(): void {
    this.adminInfoService.getAdminInfo(
      { email: 'asdasd2@gmail.com', id: 'a123' },
      (res: any) => {
        if (res.request_item) {
          this.path_doc = res.path_items;
          this.request_item = res.request_item;
           if (res.request_item.length == 0) {
            this.loadPageStatus2 = 2;
          } else {
            this.loadPageStatus2 = 3;
          }
          if (res.path_items.length == 0) {
            this.loadPageStatus1 = 2;
          } else {
            this.loadPageStatus1 = 3;
          }
        }
      }
    );
    this.onGetChatBot();
  }
  convertTimestampToDate(timestamp: any) {
    const date = new Date(timestamp);

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
  }

  resonseOfReq(info: any, accept: boolean = true): void {
    this.adminInfoService.resposeOfReq(
      {
        username: 'a123',
        email: 'asdasd2@gmail.com',
        t_email: info.email,
        t_username: info.username,
        accept,
      },
      (res: any) => {
        if (res.request_item) {
          this.path_doc = res.path_items;
          this.request_item = res.request_item;
        }
      }
    );
  }

  onChangeAccessElement(info: any, index: any = 0, id: any = null): void {
    // if (!this.selectPathVar) {
    //   return;
    // }
    let data: any = {};
    if (index == 0) {
      data.index = index;
    } else if (index == 1) {
      data.index = index;
    } else if (index == 2) {
      data.index = index;
    } else if (index == 3) {
      data.index = index;
    }
    this.adminInfoService.changeElementStatus(
      {
        username: 'a123',
        email: 'asdasd2@gmail.com',
        t_email: info.email,
        t_username: info.username,
        value: data.index,
        id: id,
      },
      (res: any) => {
        if (res.path_items) {
          if (this.selectPathVar) {
            const singleItem = res.path_items.find(
              (element: any) => element?.email == this.selectPathVar?.email
            );
            const item = singleItem?.path_items.find(
              (element: any) => element.id == this.selectPathVar.id
            );
            this.selectPathVar = {
              ...this.selectPathVar,
              access: item.access,
              delete_access: item.delete_access,
              upload_access: item.upload_access,
            };
          }

          this.path_doc = res.path_items;
          // this.selectPathVar = {...this.selectPathVar,}  access,delete_access,upload_access

          this.access_user_info = null;
        }
      }
    );
  }
  isWindowsPath(text: string) {
    const regex = /^[A-Z]:\\(?:[^\\/:*?"<>|\r\n]+\\)*[^\\/:*?"<>|\r\n]*$/i;
    return regex.test(text);
  }
  addAccessPath(): void {
    if (!this.path_name) {
      return;
    }
    if (this.isWindowsPath(this.path_name)) {
      this.adminInfoService.addPath(
        {
          username: 'a123',
          email: 'asdasd2@gmail.com',
          t_email: this.access_user_info.email,
          t_username: this.access_user_info.username,
          value: this.path_name,
        },
        (res: any) => {
          if (res.path_items) {
            this.path_doc = res.path_items;
            this.access_user_info = null;
          }
        }
      );
    }
  }

  addAccessInfo(info: any): void {
    this.access_user_info = info;
  }

  closeDiglog(): void {
    this.access_user_info = null;
  }
  deleteAccessPath(info: any, id: any): void {
    this.adminInfoService.deleteAccessPath(
      {
        username: 'a123',
        email: 'asdasd2@gmail.com',
        t_email: info.email,
        t_username: info.username,
        value: id,
      },
      (res: any) => {
        if (res.path_items) {
          this.path_doc = res.path_items;
          this.access_user_info = null;
        }
      }
    );
  }

  selectPath(info: any, info2: any): void {
    this.selectPathVar = {
      email: info.email,
      username: info.username,
      id: info2.id,
      access: info2.access,
      delete_access: info2.delete_access,
      upload_access: info2.upload_access,
    };
  }

  onFileCatch(file: any): void {
    if (file?.target?.files) {
      this.uploaderService.uploadBotItem(file?.target?.files[0], (res: any) => {
        if (res.items) {
          this.all_bot_list_items = res.items;
        }
      });
    }
  }

  onDelete(name: any): void {
    this.botService.deleteBotItems(name, (cb: any) => {
      if (cb.items) {
        this.all_bot_list_items = cb.items;
      }
    });
  }

  onUpdate(name: any, key: any): void {
    if (key == 'active') {
      this.botpermission = {
        type: 'update',
        name: name,
        key: key,
      };
      return;
    }
    this.botService.updateBotItems(name, key, (cb: any) => {
      if (cb.items) {
        this.all_bot_list_items = cb.items;
      }
    });
  }
  onRestart(): void {
    this.otherService.restart();
  }
  shutdownM(): void {
    this.otherService.shutdown();
  }

  changeExpend_user_access_info(i: any): void {
    if (!i) {
      this.store_user_access_info = null;
      return;
    }
    this.store_user_access_info = i;
  }
  changeExpend_user_info(i: any): void {
    if (!i) {
      this.store_user_info = null;
      return;
    }
    this.store_user_info = i;
  }

  botStatusChangePermission(yes: any): void {
    if (yes) {
      this.botService.updateBotItems(
        this.botpermission.name,
        this.botpermission.key,
        (cb: any) => {
          if (cb.items) {
            this.all_bot_list_items = cb.items;
            this.clearbotPermission();
            this.onRestart();
          }
        }
      );
    } else {
      this.clearbotPermission();
    }
  }
  clearbotPermission(): void {
    this.botpermission = null;
  }
}
