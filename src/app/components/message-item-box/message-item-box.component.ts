import { CommonModule } from '@angular/common';
import {
  Component,
  EventEmitter,
  Input,
  OnChanges,
  Output,
  SimpleChanges,
} from '@angular/core';
import { Router } from '@angular/router';
import { server } from '../../config/config';
import { ChatService } from '../../network/chat.service';
import { WebsocketService } from '../../service/websocket.service';
import { UserState } from '../../store/user/reducer/user.reducer';
import { UserstoreService } from '../../store/user/userstore.service';

@Component({
  selector: 'app-message-item-box',
  imports: [CommonModule],
  templateUrl: './message-item-box.component.html',
  styleUrl: './message-item-box.component.scss',
})
export class MessageItemBoxComponent implements OnChanges {
  @Output() onSelect!: EventEmitter<any>;
  @Output() onOption!: EventEmitter<any>;
  @Output() onClose!: EventEmitter<any>;
  @Output() onNewmsg!: EventEmitter<any>;
  @Output() onSend!: EventEmitter<any>;
  @Input() messageList: any[];
  @Input() fileList!: any[];
  @Input() refList: any[] = [];
  @Input() editMode: boolean;
  @Input() tempTxt: string;
  @Input() timenumber!: any;
  @Input() conv_list!: any;
  @Input() me_c: any;
  @Input() show_options!: any;

  server_api: string;
  server_static: string;
  userInfo!: UserState;

  activelayer!: number | null;

  constructor(
    private chatService: ChatService,
    private router: Router,
    private userStore: UserstoreService,
    private ws: WebsocketService
  ) {
    this.server_api = server.server_api;
    this.server_static = server.static_file;
    this.me_c = false;
    this.userStore.info$.subscribe((data: UserState) => {
      // this.loadingStage = data.stage;
      if (data.email && data.username && data.id) {
        this.userInfo = data;
      } else {
        this.router.navigate(['/auth']);
      }
    });

    this.onSelect = new EventEmitter();
    this.onClose = new EventEmitter();
    this.onNewmsg = new EventEmitter();
    this.onSend = new EventEmitter();
    this.onOption = new EventEmitter();
    this.tempTxt = '';
    this.editMode = true;
    if (this.editMode) {
      ws.onMessageReflict = (data: any) => {
        if (this.onNewmsg) {
          this.onNewmsg.emit(data);
        }
      };
    }

    this.messageList = [];
  }
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['timenumber'] != null) {
      this.timenumber = changes['timenumber'].currentValue;
    }

    if (changes['tempTxt'] != null) {
      if (this.activelayer != null) {
        if (this.messageList[this.activelayer].type == 'text') {
          this.messageList[this.activelayer].content =
            changes['tempTxt'].currentValue;
          if (this.onClose) {
            if (this.empty_check_box()) {
              this.onClose.emit();
            }
          }
        } else {
          this.messageList.push({
            index: this.messageList.length,
            type: 'text',
            content: changes['tempTxt'].currentValue,
          });
          this.activelayer = this.messageList.length - 1;
          if (this.empty_check_box()) {
            this.onClose.emit();
          }
        }
      } else {
        this.messageList.push({
          index: this.messageList.length,
          type: 'text',
          content: changes['tempTxt'].currentValue,
        });
        this.activelayer = this.messageList.length - 1;
        // console.log(changes)
        // if (this.empty_check_box()) {
        //   this.onClose.emit();
        // }
      }
    } else if (changes['fileList']) {
      if (this.activelayer != null) {
        if (this.messageList[this.activelayer].type == 'photo') {
          this.messageList[this.activelayer].images = [
            ...this.messageList[this.activelayer].images,
            ...changes['fileList'].currentValue,
          ];
          if (this.empty_check_box()) {
            this.onClose.emit();
          }
        } else {
          this.messageList.push({
            index: this.messageList.length,
            type: 'photo',
            images: changes['fileList'].currentValue,
          });
          this.activelayer = this.messageList.length - 1;
          if (this.empty_check_box()) {
            this.onClose.emit();
          }
        }
      } else {
        this.messageList.push({
          index: this.messageList.length,
          type: 'photo',
          images: changes['fileList'].currentValue,
        });
        this.activelayer = this.messageList.length - 1;
        if (this.empty_check_box()) {
          this.onClose.emit();
        }
      }
    }
  }
  onSelectMessageItem(index: any) {
    if (this.activelayer == index) {
      this.activelayer = null;
    } else {
      this.activelayer = index;
    }
    if (this.onSelect) {
      const obj = this.messageList.find((item) => item.index == index);
      if (obj) {
        this.onSelect.emit({ index: index, type: 'text', txt: obj.content });
      }
    }
  }
  changePosition(index: number, isTop = true) {
    const list = this.messageList;
    const targetIndex = isTop ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= list.length) return;
    const temp = list[index];

    list[index] = list[targetIndex];
    list[targetIndex] = temp;
    list[index].index = index;
    list[targetIndex].index = targetIndex;
    this.messageList = [...list];
  }
  getPhotoUrl(file: any): any {
    return URL.createObjectURL(file);
  }
  deletePhoto(id: string, index: number) {
    const list = this.messageList;
    if (list[index].type == 'photo') {
      list[index].images = list[index].images.filter(
        (item: any) => item.id != id
      );
      this.messageList = [...list];
      if (list[index].images.length == 0) {
        this.deleteItem(index);
      }
    }
    if (this.empty_check_box()) {
      this.onClose.emit();
    }
  }

  deleteItem(i: number): void {
    const list = this.messageList.filter((item: any) => item.index != i);
    this.messageList = list.map((element, index) => {
      return {
        ...element,
        index: index,
      };
    });
    this.activelayer = null;
    if (this.empty_check_box()) {
      this.onClose.emit();
    }
  }
  createBlock(index: number, isTop = true): void {
    if (index == 0 && isTop) {
      const list = [
        {
          index: index,
          type: 'text',
          content: '',
        },
        ...this.messageList,
      ];
      this.messageList = list.map((element, index) => {
        return {
          ...element,
          index: index,
        };
      });
      return;
    } else if (index == this.messageList.length - 1 && !isTop) {
      this.messageList = [
        ...this.messageList,
        {
          index: index + 1,
          type: 'text',
          content: '',
        },
      ];
      return;
    } else if (!isTop) {
      const list = [...this.messageList];
      list.splice(index, 0, {
        index: index + 1,
        type: 'text',
        content: '',
      });
      this.messageList = list.map((element, index) => {
        return {
          ...element,
          index: index,
        };
      });
      return;
    } else {
      const list = [...this.messageList];
      list.splice(index - 1, 0, {
        index: index - 1,
        type: 'text',
        content: '',
      });
      this.messageList = list.map((element, index) => {
        return {
          ...element,
          index: index,
        };
      });
      return;
    }

    // const list = this.messageList;
    // // const targetIndex = isTop ? index - 1 : index + 1;
    // // let list = [10, 20, 30, 40, 50];

    // this.messageList.splice(2, 0, {
    //    index: index+1,
    //       type: 'text',
    // });
    // console.log(list);
  }
  empty_check_box(): boolean {
    if (this.messageList.length == 0) {
      return true;
    }
    for (const element of this.messageList) {
      if (element.type == 'text' && element.content.trim() != '') {
        return false;
      }
      if (element.type == 'photo' && element.images.length > 0) {
        return false;
      }
    }
    return true;
  }

  encodePart(meta: any, content: any) {
    const metaStr = JSON.stringify(meta);
    const metaBytes = new TextEncoder().encode(metaStr);
    const contentBytes =
      typeof content === 'string' ? new TextEncoder().encode(content) : content;
    const metaLen = metaBytes.length;
    const header = new Uint8Array(4);
    const view = new DataView(header.buffer);
    view.setUint32(0, metaLen);
    const buffer = new Uint8Array(4 + metaLen + contentBytes.length);
    buffer.set(header, 0);
    buffer.set(metaBytes, 4);

    buffer.set(contentBytes, 4 + metaLen);

    return buffer;
  }

  async serializeDataToBuffer(dataArray: any) {
    const parts = [];

    for (const item of dataArray) {
      if (item.type === 'text') {
        const content = new TextEncoder().encode(item.content);
        const meta = JSON.stringify({
          index: item.index,
          type: 'text',
          length: content.length,
        });
        parts.push(this.encodePart(meta, content));
      }

      if (item.type === 'photo' && Array.isArray(item.images)) {
        for (const img of item.images) {
          const buffer = new Uint8Array(await img.file.arrayBuffer());

          const meta = JSON.stringify({
            index: item.index,
            type: 'photo',
            id: img.id,
            filename: img.file.name,
            length: buffer.length,
          });

          parts.push(this.encodePart(meta, buffer));
        }
      }
    }

    const totalLength = parts.reduce((sum, p) => sum + p.length, 0);
    const finalBuffer = new Uint8Array(totalLength);
    let offset = 0;

    for (const part of parts) {
      finalBuffer.set(part, offset);
      offset += part.length;
    }

    return finalBuffer;
  }

  async sendMsg() {
    if (this.onSend) {
      this.onSend.emit();
    }
    this.messageList = this.messageList.filter((element, index) => {
      if (element.type == 'text' && element.content.trim().length != 0) {
        return true;
      }
      if (element.type == 'photo' && element.images.length != 0) {
        return true;
      }
      return false;
    });
    if (this.conv_list) {
      const buffer = await this.serializeDataToBuffer(this.messageList);
      this.chatService.sendChat(
        buffer,
        {
          target: {
            id: this.conv_list.id,
            img: '',
            username: this.conv_list.info.username,
            email: this.conv_list.info.email
          },
          from: {
            id: this.userInfo.id,
            img: '',
            username: this.userInfo.username,
          },
          time: Date.now(),
          is_forward: false,
          select: [],
          role: 'user',
          username: this.userInfo.username,
        },
        [],
        (cb: any) => {
          if (cb) {
          }
        }
      );
    }
  }
  getFormattedDateTime(timestamp: number): string {
    if (!timestamp) {
      return '';
    }
    const now = new Date(timestamp);

    const day = now.getDate();
    const month = now.getMonth() + 1;
    const year = now.getFullYear() % 100;

    let hours = now.getHours();
    const minutes = now.getMinutes();
    const seconds = now.getSeconds();
    const ampm = hours >= 12 ? 'pm' : 'am';

    hours = hours % 12;
    hours = hours ? hours : 12;

    const pad = (n: number) => n.toString().padStart(2, '0');

    return `${day}.${month}.${year} - ${pad(hours)}:${pad(minutes)}:${pad(
      seconds
    )}${ampm}`;
  }
  onActive():void{
      this.onOption.emit()
  }

  onDeleteMsg():void{
    this.ws.sendMessage(JSON.stringify({
      type:"msg-delete",
      single:false,
      id:"",
      users:[this.conv_list.info.username,this.userInfo.username]
    }))
  }
  onDeleteMsgOneUser():void{
   this.ws.sendMessage(JSON.stringify({
      type:"msg-delete",
      single:true,
      id:"",
      users:[this.conv_list.info.id,this.userInfo.id]


    }))
    
  }
}
