import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { server } from './../config/config';

@Injectable({
  providedIn: 'root',
})
export class BotService {
  constructor(private http: HttpClient) {}

  getBotItems(callback:any): void {
     this.http.get(`${server.server_api}/bot/get_c_bots`).subscribe((response) => {
      if (callback) {
        callback(response)
      }
    });
  }
  updateBotItems(name: string, key: string,callback:any): void {
    const maltipartForm = new FormData();
    maltipartForm.append('name',name)
    maltipartForm.append('key',key)
    this.http.put(`${server.server_api}/bot/update`,maltipartForm).subscribe((response) => {
      if (callback) {
        callback(response)
      }
    });




  }
  deleteBotItems(name: string,callback:any): void {
    const maltipartForm = new FormData();
    maltipartForm.append('name',name)
    this.http.post(`${server.server_api}/bot/delete_bot`,maltipartForm).subscribe((response) => {
      if (callback) {
        callback(response)
      }
    });
  }
}
