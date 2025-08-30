import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { server } from '../config/config';
import { UserState } from '../store/user/reducer/user.reducer';
import { UserstoreService } from '../store/user/userstore.service';

@Injectable({
  providedIn: 'root',
})
export class WebsocketService {
  socket!: WebSocket | null;
  private userinfo!: null | UserState;
  onInit!: Function | null;
  onInit_b!: Function | null;
  onMessage!: Function | null;
  onMessageReflict!: Function | null;
  onDeleteMessage!: Function | null;
  onFileInfo!: Function | null;
  onFileTransfer!: Function | null;
  onABotResponse!: Function | null;
  onSystemAllInfo!: Function | null;
  onSystemAllInfoLoop!: Function | null;
  onInitFinish!:Function | null;
  constructor(private userStore: UserstoreService, private http: HttpClient) {
    userStore.info$.subscribe((data: UserState) => {
      if (data.email && data.username && data.id) {
        this.userinfo = data;
      }
    });
  }
  videoStream(
    filename: string,
    path: string,
    callback: (url: string) => void
  ): void {
    this.http
      .post(
        `${server.server_api}/media`,
        { filename, path },
        { responseType: 'blob' }
      )
      .subscribe({
        next: (blob: Blob) => {
          const videoURL = URL.createObjectURL(blob);
          callback(videoURL);
        },
        error: (err) => {
          console.error('Error streaming video:', err);
        },
      });
  }

  connect(url: string) {
    this.socket = new WebSocket(url);

    this.socket.onopen = () => {
      const data = {
        id: this.userinfo?.id,
        email: this.userinfo?.email,
        username: this.userinfo?.username,
        type: 'init',
      };
      this.sendMessage(JSON.stringify(data));
    };

    this.socket.onmessage = ({ data }) => {
      const obj = JSON.parse(data);
      if (this.onInit && obj['type'] == 'init') {
        this.onInit(obj);
        if (this.onInitFinish) {
          this.onInitFinish()  
        }
        
        return;
      }
      if (this.onInit_b && obj['type'] == 'init-b') {
        this.onInit_b(obj);
        return;
      }
      if (this.onMessage && obj['type'] == 'msg') {
        this.onMessage(obj);
        return;
      }
      if (this.onMessageReflict && obj['type'] == 'reflict') {
        this.onMessageReflict(obj);
        return;
      }
      if (this.onDeleteMessage && obj['type'] == 'deletemsg') {
        this.onDeleteMessage(obj);
        return;
      }

      if (this.onFileInfo && obj['type'] == 'diskfileinfo') {
        this.onFileInfo(obj);
        return;
      }

      if (this.onFileTransfer && obj['type'] == 'fileuploadinginfo') {
        this.onFileTransfer(obj);
        return;
      }
      if (this.onABotResponse && obj['type'] == 'abotres') {
        this.onABotResponse(obj);
        return;
      }

      

      if (this.onSystemAllInfo && obj['type'] == 'pass_all_info') {
        this.onSystemAllInfo(obj);
        return;
      }

      if (this.onSystemAllInfoLoop && obj['type'] == 'pass_all_info_loop') {
        this.onSystemAllInfoLoop(obj);
        return;
      }
    };

    this.socket.onclose = () => {
      console.log('WebSocket closed');
    };

    this.socket.onerror = (error) => {
      console.error('WebSocket error:', error);
    };
  }

  sendMessage(message: string) {
    

    if (
      this.socket &&
      this.socket.readyState === WebSocket.OPEN &&
      this.userinfo
    ) {
      this.socket.send(message);
    }
  }
  getSocket(): WebSocket | null {
    return this.socket;
  }
  close() {
    this.socket?.close();
  }
}
