import { CommonModule } from '@angular/common';
import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { WebsocketService } from '../../service/websocket.service';
@Component({
  selector: 'app-headbar',
  imports: [CommonModule, FormsModule],
  templateUrl: './headbar.component.html',
  styleUrl: './headbar.component.scss',
})
export class HeadbarComponent implements OnInit {
  currentPath: String;
  list_of_chat_item: any;
  promtInput: String;
  active_r_aside: boolean;
  chat_memo: any;
  @Output() fireOnMenu: EventEmitter<void>;
  constructor(
    private router: Router,
    private websocketService: WebsocketService
  ) {
    this.chat_memo = null;
    this.active_r_aside = false;
    this.promtInput = '';
    this.currentPath = '';
    this.router.events.subscribe(() => {
      this.currentPath =
        this.router.url == '/'
          ? 'Dashboard'
          : this.router.url == '/disklist'
          ? 'File-System'
          : this.router.url == '/chat'
          ? 'Chat'
          : this.router.url == '/settings'
          ? 'Settings'
          : '';
    });
    this.fireOnMenu = new EventEmitter();
    this.list_of_chat_item = [];
  }
  onMenuTab(): void {
    this.fireOnMenu.emit();
  }
  onSendProps(): void {
    if (!this.promtInput) {
      return;
    }
    this.websocketService.sendMessage(
      JSON.stringify({
        type: 'hit_prop',
        txt: this.promtInput,
        memo: this.chat_memo,
      })
    );
    this.list_of_chat_item = [
      { role: 'user', txt: this.promtInput },
      ...this.list_of_chat_item,
    ];
    this.chatSave(this.list_of_chat_item);

    this.promtInput = '';
  }
  ngOnInit(): void {
    this.initChatMemo();
    this.chatInit();
    this.websocketService.onABotResponse = (res: any) => {
      if (res.result) {
        if (res.result.stage) {
          if (res.result.stage == '') {
          } else if (res.result.stage == '') {
          }
        } else {
          if (res.result.sent) {
            this.list_of_chat_item = [
              { role: 'bot', txt: res.result.sent },
              ...this.list_of_chat_item,
            ];
            this.chatSave(this.list_of_chat_item);
          } else {
            if (res.result) {
              this.injectChatMemo(res.result);
            }
          }
        }
      }
    };
  }

  changeAsideBar(): void {
    this.active_r_aside = !this.active_r_aside;
  }

  splitLatestItems(n: any, items: any) {
    const count = Math.max(1, Math.floor(n));
    const reversed = [...items];

    return reversed.slice(0, count);
  }
  chatInit(): void {
    try {
      // throw "asdasd"
      const Schat_memo: any = localStorage.getItem('chat_s');
      const parseData = JSON.parse(Schat_memo);

      this.list_of_chat_item = parseData.value;
    } catch (error) {
      localStorage.setItem(
        'chat_s',
        JSON.stringify({
          value: [],
        })
      );
    }
  }
  chatSave(list: any): void {
    localStorage.setItem(
      'chat_s',
      JSON.stringify({ value: this.splitLatestItems(20, list) })
    );
  }

  initChatMemo(): void {
    try {
      const schat_memo: any = localStorage.getItem('chat_memo');
      const parseData = JSON.parse(schat_memo);
      this.chat_memo = parseData.value;
    } catch (error) {
      localStorage.setItem('chat_memo', '');
    }
  }

  injectChatMemo(value: any): void {
    this.chat_memo = value;
    localStorage.setItem(
      'chat_memo',
      JSON.stringify({ value: value })
    );
  }
  resetChatMemo(): void {
    this.chat_memo = null;
    localStorage.setItem('chat_memo', '');
    const schat_memo: any = localStorage.getItem('chat_memo');
  }
}
