import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { server } from './../config/config';

@Injectable({
  providedIn: 'root',
})
export class OtherService {
  constructor(private http: HttpClient) {}
  shutdown(): void {
    this.http.get(`${server.server_api}/shutdown`).subscribe((response) => {});
  }
  restart(): void {
    this.http.get(`${server.server_api}/restart`).subscribe((response) => {});
  }
}
