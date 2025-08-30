import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { v4 as uuid } from 'uuid';
import { server } from '../config/config';
import { WebsocketService } from '../service/websocket.service';
@Injectable({
  providedIn: 'root',
})
export class ChatService {
  constructor(private http: HttpClient, private websocket: WebsocketService) {}

  getChatItems(user_id: any, callback: any): void {
    const formData = new FormData();
    formData.append('id', user_id);
    this.http
      .post(`${server.server_api}/chat/get_inbox_items`, formData)
      .subscribe((response: any) => {
        if (callback) {
          callback(response);
        }
      });
  }
  getUserChats(info: any, callback: any): void {
    this.http
      .get(
        `${server.server_api}/chat/get_conv?target=${info.target}&from_t=${info.from_t}`
      )
      .subscribe((response: any) => {
        if (callback) {
          callback(response);
        }
      });
  }

  // sendChat(msg:any, callback:any):void{
  //       this.websocket.sendMessage(JSON.stringify({
  //         type: 'msg',
  //       }))
  // }

  sendChat(buffer: any, info = {}, ref: any = [], callback: any = null): void {
    this.websocket.sendMessage(
      JSON.stringify({
        type: 'msg',
      })
    );
    const total = buffer.length;
    const uid = uuid();
    const chunkSize = 64 * 1024;
    for (let i = 0; i < total; i += chunkSize) {
      const chunk = buffer.slice(i, i + chunkSize);
      const isLast = i + chunkSize >= total;
      const wrapper = {
        type: isLast ? 'msg-e' : 'msg-s',
        uid,
        index: i,
        total,
        chunk: Array.from(chunk),
        ref: isLast ? ref : null,
        ...info,
      };
      this.websocket.sendMessage(JSON.stringify(wrapper));
    }
  }
}
