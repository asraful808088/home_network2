import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { server } from '../config/config';

@Injectable({
  providedIn: 'root',
})
export class AdminInfoService {
  constructor(private http: HttpClient) {}
  getAdminInfo(info: any, callback: any): void {
    const formData = new FormData();
    formData.append('id', info.id);
    formData.append('email', info.email);
    this.http
      .post(`${server.server_api}/admin_setting/get_info`, formData)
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

  resposeOfReq(info: any, callback: any): void {
    const formData = new FormData();
    formData.append('username', info.username);
    formData.append('email', info.email);
    formData.append('t_email', info.t_email);
    formData.append('t_username', info.t_username);
    formData.append('accept', info.accept);
    this.http
      .post(`${server.server_api}/admin_setting/responseOfReq`, formData)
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
  changeAccessElement(info: any, callback: any): void {
    const formData = new FormData();
    formData.append('username', info.username);
    formData.append('email', info.email);
    formData.append('t_email', info.t_email);
    formData.append('t_username', info.t_username);
    formData.append('index', info.index);
    formData.append('value', info.value);
    this.http
      .post(`${server.server_api}/admin_setting/responseOfReq`, formData)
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

  addPath(info: any, callback: any): void {
    const formData = new FormData();
    formData.append('username', info.username);
    formData.append('email', info.email);
    formData.append('t_email', info.t_email);
    formData.append('t_username', info.t_username);
    formData.append('value', info.value);

    this.http
      .post(`${server.server_api}/admin_setting/add_access_path`, formData)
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

  deleteAccessPath(info: any, callback: any): void {
    const formData = new FormData();
    formData.append('username', info.username);
    formData.append('email', info.email);
    formData.append('t_email', info.t_email);
    formData.append('t_username', info.t_username);
    formData.append('value', info.value);

    this.http
      .post(`${server.server_api}/admin_setting/delete_access_path`, formData)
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

  changeElementStatus(info: any, callback: any): void {
    const formData = new FormData();
    formData.append('username', info.username);
    formData.append('email', info.email);
    formData.append('t_email', info.t_email);
    formData.append('t_username', info.t_username);
    formData.append('value', info.value);
    formData.append('id', info.id);

    this.http
      .post(`${server.server_api}/admin_setting/chagestatus`, formData)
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
}
