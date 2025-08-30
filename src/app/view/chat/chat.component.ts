import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { v4 as uuidv4 } from 'uuid';
import { CheckAuthComponent } from '../../components/check-auth/check-auth.component';
import { MessageItemBoxComponent } from '../../components/message-item-box/message-item-box.component';
import { ChatService } from '../../network/chat.service';
import { UserService } from '../../network/user.service';
import { WebsocketService } from '../../service/websocket.service';
import { ActivityInfoService } from '../../store/activity/activity-info.service';
import { UserState } from '../../store/user/reducer/user.reducer';
import { UserstoreService } from '../../store/user/userstore.service';
import { LoadingBannerComponent } from "../../components/loading-banner/loading-banner.component";
@Component({
  selector: 'app-chat',
  imports: [
    CommonModule,
    CheckAuthComponent,
    FormsModule,
    MessageItemBoxComponent,
    LoadingBannerComponent
],
  templateUrl: './chat.component.html',
  styleUrl: './chat.component.scss',
})
export class ChatComponent implements OnInit {
  userInfo!: UserState;
  loadingStage: string | null;
  list_of_active_users: { name: string; email: string }[] | null;
  current_index: number;
  list_of_users: { username: string; email: string; id: string }[] | null;
  conv_list!: any;
  msg: string;
  tempTextObj!: any;
  tempText: string;
  tempFile!: any;
  showMsgBox: boolean;
  active_options!: any;
  active_options_list: boolean;
  list_of_inbox_items: any;
  loadingBanner:number;
  constructor(
    private store: Store,
    private userStore: UserstoreService,
    private router: Router,
    private storeSev: UserService,
    private activity: ActivityInfoService,
    private chatService: ChatService,
    private route: ActivatedRoute,
    private websocket: WebsocketService
  ) {
    this.loadingBanner = 1
    this.showMsgBox = false;
    this.tempText = '';
    this.msg = '';
    this.list_of_active_users = [];
    this.list_of_users = [];
    this.list_of_inbox_items = [];
    this.current_index = 1;
    this.loadingStage = 'panding';
    this.active_options_list = false;
    this.userStore.info$.subscribe((data: UserState) => {
      this.loadingStage = data.stage;
      if (data.email && data.username && data.id) {
        this.userInfo = data;
      } else {
        this.router.navigate(['/auth']);
      }
    });

    this.activity.info$.subscribe((data: any) => {
      if (data.id && data.username) {
        this.list_of_active_users = data.list_of_user.filter((element: any) => {
          return element.username != data.id;
        });
      }
    });
  }
  sortByPressTime(data: any) {
    return data.sort((a: any, b: any) => b.press_time - a.press_time);
  }

  ngOnInit(): void {
    this.chatService.getChatItems(this.userInfo.id, (res: any) => {
      if (res.item) {
         this.loadingBanner = 3
        this.list_of_inbox_items = this.sortByPressTime(
          res.item.list_of_chat_users
        );
      }
    });
    this.websocket.onDeleteMessage = (msg: any) => {
      // console.log(msg);
    };
    this.websocket.onMessage = (msg: any) => {
      if (msg?.msg?.chat_list?.list_of_chat_users) {
        this.list_of_inbox_items = this.sortByPressTime(
          msg?.msg?.chat_list?.list_of_chat_users
        );
      }
      if (msg.self) {
        this.conv_list = {
          ...this.conv_list,
          chats: [msg.msg, ...this.conv_list.chats],
        };
        this.onSend();
        return;
      }
      if (this.conv_list) {
        if (this.conv_list.info.username == msg.msg.username) {
          this.conv_list = {
            ...this.conv_list,
            chats: [msg.msg, ...this.conv_list.chats],
          };
        }
      }
    };
    this.route.queryParams.subscribe((params: any) => {
      const id = params['id'];
    });
  }
  onTabChange(i: number): void {
    this.current_index = i;
    if (this.current_index == 1) {
      this.chatService.getChatItems(this.userInfo.id, (res: any) => {
        if (res.item) {
          this.list_of_inbox_items = this.sortByPressTime(
            res.item.list_of_chat_users
          );
        }
      });
    }
    if (i == 3) {
      this.storeSev.getData((data: any) => {
        if (data.items) {
          this.list_of_users = data.items;
          // console.log(this.list_of_users)
        }
      });
    } else {
      this.list_of_users = [];
    }
  }

  onActiveTab(id: any): void {
    this.router.navigate(['/chat'], { queryParams: { id: id } });
  }
  onUserTab(id: any): void {
    this.router.navigate(['/chat'], { queryParams: { id: id } });
    this.chatService.getUserChats(
      { target: id, from_t: this.userInfo.id },
      (res: any) => {
        if (res.chats) {
          this.conv_list = {
            chats: res.chats,
            id: id,
            info: res.info,
          };
          this.active_options_list = true;
        }
      }
    );
  }
  dateConverter(num: number): string {
    return new Date(num).toLocaleString();
  }
  // send_msg(msg: string): void {
  //   if (!this.conv_list.id) {
  //     return;
  //   }
  //   if (this.msg) {
  //     this.chatService.sendChat(
  //       {
  //         type: 'msg-s',
  //         msg: msg,
  //         target: {
  //           id: this.conv_list.id,
  //           img: '',
  //           username: this.conv_list.info.username,
  //           email: this.conv_list.info.email,
  //         },
  //         from: {
  //           id: this.userInfo.id,
  //           img: '',
  //           username: this.userInfo.username,
  //         },
  //         time: Date.now(),
  //         is_forward: false,
  //         select: [],
  //         role: 'user',
  //         username: this.userInfo.username,
  //       },
  //       (fb: any) => {
  //         console.log(fb);
  //       }
  //     );
  //     this.msg = '';
  //   }
  // }
  onTyping(change: any): void {
    // if (!this.tempTextObj) {
    //   this.tempTextObj = {
    //     cindex :0,
    //     msg_items:[{
    //       index:0,
    //       type:'text',
    //       content: change.target.value,
    //     }]
    //   }
    // }else{

    // }
    this.tempText = change.target.value;
    if (this.tempText) {
      this.showMsgBox = true;
    }
    // console.log(change.target.value);
  }
  getPhotoUrl(file: any): any {
    return URL.createObjectURL(file);
  }
  onMsgSelectBox(val: any): void {
    if (val.txt) {
      this.tempText = val.txt;
    } else {
      this.tempText = '';
    }
  }
  onFile(e: any): void {
    // this.tempFile = e.target.files;
    this.showMsgBox = true;
    // this.tempText = 'Files';
    setTimeout(() => {
      const files: FileList = e.target.files;
      const imageItems: any = [];

      for (let i = 0; i < files.length; i++) {
        const file = files[i];

        imageItems.push({
          id: uuidv4(),
          file,
          img: this.getPhotoUrl(file),
        });
      }

      this.tempFile = imageItems;
    }, 1);
  }
  onNewMsgBox(e: any): void {
    const newCov = {
      ...this.conv_list,
    };
    newCov.chats = [e.msg, ...newCov.chats];
    this.conv_list = newCov;
    this.onSend();
  }
  onCloseBlox(e: any): void {
    setTimeout(() => {
      this.showMsgBox = false;
      this.tempText = '';
    }, 1);
  }
  onSend(): void {
    this.tempFile = null;
    this.tempText = '';
    this.showMsgBox = false;
  }
  onOption(item: any): void {
    if (this.active_options) {
      if (this.active_options.id == item.id) {
        this.active_options = null;
      } else {
        this.active_options = {
          id: item.id,
        };
      }
    } else {
      this.active_options = {
        id: item.id,
      };
    }
  }
  openOptionsBox(): void {
    this.active_options_list = !this.active_options_list;
  }
}
