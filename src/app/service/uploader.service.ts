import { Injectable } from '@angular/core';
import { v4 } from 'uuid';
import { UserState } from '../store/user/reducer/user.reducer';
import { UserstoreService } from '../store/user/userstore.service';
import { WebsocketService } from './websocket.service';
import { server } from '../config/config';
import { HttpClient } from '@angular/common/http';
@Injectable({
  providedIn: 'root',
})
export class UploaderService {
  file: any;
  stop: boolean;
  offset: number;
  chunkSize: number;
 userInfo!:UserState;
  constructor(
    private websoket: WebsocketService,
    private userStore: UserstoreService,private http: HttpClient
  ) {
    this.file = null;
    this.stop = true;
    this.offset = 0;
    this.chunkSize = 1024 * 1024 * 10;
    this.userStore.info$.subscribe((data: UserState) => {
      if (data?.email && data?.id && data?.username) {
        this.userInfo = data;
      }
    });
  }


  uploadBotItem(file: any,callback:any):void{
     const formData = new FormData();
    formData.append('file', file);

    this.http
          .post(`${server.server_api}/bot/add_bot`, formData)
          .subscribe(
            (response: any) => {
              if (callback) {
                callback(response);
              }
            },
            (err: any) => {
              if (callback) {
                callback(err);
              }
            }
          );


  }




  arrayBufferToBase64(buffer: ArrayBuffer): string {
    const binary = new Uint8Array(buffer).reduce(
      (acc, byte) => acc + String.fromCharCode(byte),
      ''
    );
    return btoa(binary);
  }
  async blockFor() {
    return new Promise((resolve: any) => {
      setInterval(() => {
        if (!this.stop) {
          resolve();
        }
      }, 10);
    });
  }
  async fileUpload(file: any, onProgress: any = null, path: any = null) {
    let fileName = file.name
    this.file = file;
    this.offset = 0;
    this.stop = true;
    const slice = file.slice(this.offset, this.offset + this.chunkSize);

    const reader = new FileReader();
    reader.onload = (e: any) => {
      const buffer = e.target.result as ArrayBuffer;

      let jsonPD: any = {
        uid: v4(),
        chunk: this.arrayBufferToBase64(buffer),
        path,
        user_username: this.userInfo.username,
        user_email: this.userInfo.email,
      };

      this.offset += this.chunkSize;
      if (this.offset < file.size) {
        jsonPD.type = 'init_upload';
        jsonPD.name = fileName;
        this.websoket.sendMessage(JSON.stringify(jsonPD));
        this.stop = true;

        if (onProgress) {
          onProgress({
            offset: this.offset,
            newOffset: this.offset + this.chunkSize,
            totalSize: file.size,
            name: fileName,
          });
        }
      } else {
        jsonPD.type = 'finish_upload';
        jsonPD.name = fileName;
        this.websoket.sendMessage(JSON.stringify(jsonPD));

        if (onProgress) {
          onProgress({
            offset: this.offset,
            newOffset: this.offset + this.chunkSize,
            totalSize: file.size,
            name: fileName,
            finish: true,
          });
        }
        this.stop = false;
      }
    };

    this.websoket.onFileTransfer = (data: any) => {
      if (data.fname) {
          fileName =  data.fname
      }
      const slice = file.slice(this.offset, this.offset + this.chunkSize);
      reader.readAsArrayBuffer(slice);
    };

    reader.readAsArrayBuffer(slice);

    await this.blockFor();
    this.websoket.onFileTransfer = null;
  }
}
