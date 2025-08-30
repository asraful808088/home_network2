import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { server } from './../config/config';

@Injectable({
  providedIn: 'root',
})
export class UserService {
  constructor(private http: HttpClient) {}

  getData(callback: any) {
    this.http.get(`${server.server_api}/user/getusers`).subscribe((response) => {
      if (callback) {
        callback(response)
      }
    });
  }
  check_auth(callback: any): void {
    if (
      localStorage.getItem('USER_ID') != null &&
      localStorage.getItem('USER_EMAIL') != null &&
      localStorage.getItem('USER_USERNAME') != null
    ) {
      const maltipartForm = new FormData();
      maltipartForm.append('id', localStorage.getItem('USER_ID') || '');
      maltipartForm.append(
        'username',
        localStorage.getItem('USER_USERNAME') || ''
      );
      maltipartForm.append('email', localStorage.getItem('USER_EMAIL') || '');

      this.http
        .post(`${server.server_api}/user/check_token`, maltipartForm)
        .subscribe(
          (response) => {
            if (callback) {
              callback(response);
            }
          },
          (err) => {
            if (callback) {
              callback(null, err);
            }
          }
        );
    } else {
      if (callback) {
        callback(null, null);
      }
    }
  }

  login(object: any, callback: any): void {
    const maltipartForm = new FormData();
    maltipartForm.append('password', object.password);
    if (object.username) {
      maltipartForm.append('username', object.username);
    }
    if (object.email) {
      maltipartForm.append('email', object.email);
    }

    this.http.post(`${server.server_api}/user/login`, maltipartForm).subscribe(
      (response) => {
        if (callback) {
          callback(response);
        }
      },
      (err) => {
        if (callback) {
          callback(null, err);
        }
      }
    );
  }

  userCreate(object: any, callback: any) {
    const maltipartForm = new FormData();
    for (const key in object) {
      if (Object.prototype.hasOwnProperty.call(object, key)) {
        const element = object[key];
        maltipartForm.append(key, element.value);
      }
    }
    this.http
      .post(`${server.server_api}/user/add_user`, maltipartForm)
      .subscribe(
        (response) => {
          if (callback) {
            callback(response);
          }
        },
        (err) => {
          if (callback) {
            callback(null, err);
          }
        }
      );
  }
}
