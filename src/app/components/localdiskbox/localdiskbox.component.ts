import { CommonModule } from '@angular/common';
import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { UploaderService } from '../../service/uploader.service';
import { WebsocketService } from '../../service/websocket.service';
import { UserState } from '../../store/user/reducer/user.reducer';
import { UserstoreService } from '../../store/user/userstore.service';
import { DialogBoxComponent } from '../dialog-box/dialog-box.component';
import { FileWithExtComponent } from '../file-with-ext/file-with-ext.component';
import { MiterWithInfo001Component } from '../miter-with-info001/miter-with-info001.component';
import { Miter001Component } from '../miter001/miter001.component';
import { LoadingBannerComponent } from "../loading-banner/loading-banner.component";
@Component({
  selector: 'app-localdiskbox',
  standalone: true,
  imports: [
    CommonModule,
    FileWithExtComponent,
    MiterWithInfo001Component,
    Miter001Component,
    DialogBoxComponent,
    FormsModule,
    LoadingBannerComponent
],
  templateUrl: './localdiskbox.component.html',
  styleUrls: ['./localdiskbox.component.scss'],
})
export class LocaldiskboxComponent implements OnInit {
  currentUrl: string = '';
  fileInfo!: any;
  currentIndex: number = 0;
  storeLink: any = [];
  chunkSize: number;
  offset: number;
  userInfo!: UserState;
  @Output() onDiskInfo: EventEmitter<any> = new EventEmitter<any>();
  pathOptionActive: boolean = false;
  showOptionDialogBox: any;
  new_folder_label: string = '';
  viframe_active: boolean;
  loadingBanner:number
  constructor(
    private router: Router,
    private websocketService: WebsocketService,
    private uploader: UploaderService,
    private userStore: UserstoreService
  ) {
    this.loadingBanner = 1
    this.viframe_active = false;
    this.currentUrl = this.router.url;
    // console.log(this.currentUrl);
    this.chunkSize = 1024 * 1024 * 10;
    this.offset = 0;
    websocketService.onFileInfo = (data: any) => {
      if (data.access_d) {
        this.showOptionDialogBox = {
          type: 'access_d',
        };
        return;
      }

      this.fileInfo = data;
      this.loadingBanner = 3

      if (data.create_f) {
        return;
      }

      if (this.fileInfo.pass && !this.fileInfo.back) {
        this.storeLink.push(this.fileInfo.pass);
      }
      if (!this.fileInfo.pass && this.fileInfo.back) {
        this.storeLink.pop();
      } else {
      }
    };
    this.userStore.info$.subscribe((data: UserState) => {
      if (data?.email && data?.id && data?.username) {
        this.userInfo = data;
      }
    });
  }
  ngOnInit(): void {
    setTimeout(() => {
      this.websocketService.sendMessage(
        JSON.stringify({
          type: 'file_hit',
          urlpath: this.router.url,
          user_username: this.userInfo.username,
          user_email: this.userInfo.email,
        })
      );
    }, 1000);
  }
  // onFileSelected(event: any): void {
  //   // this.pathOptionActive = false;
  //   for (const element of event.target.files) {
  //     const reader = new FileReader();

  //     reader.onload = (e: any) => {
  //       const buffer = e.target.result as ArrayBuffer;
  //       console.log(buffer);
  //     };
  //        reader.readAsArrayBuffer(element);
  //   }
  // }

  roundFig(val: any) {
    const rate = Math.round(val);
    if (rate < 100) {
      return rate;
    } else {
      return 100;
    }
  }


  videoClose():void{
       this.viframe_active = false;
  }
  async onFileSelected(event: any) {
    this.pathOptionActive = false;

    const files = event.target.files;
    for (const file of files) {
      await this.uploader.fileUpload(
        file,
        (res: any) => {
          if (res.finish) {
            if (
              this.showOptionDialogBox?.currentitemCount + 1 ==
              files.length
            ) {
              setTimeout(() => {
                this.showOptionDialogBox = null;
              }, 2000);
            }
            this.showOptionDialogBox = {
              ...this.showOptionDialogBox,
              process:
                this.showOptionDialogBox?.currentitemCount + 1 == files.length
                  ? `${this.roundFig((res.offset / res.totalSize) * 100)}%`
                  : '0%',
              name: res.name,
              currentitemCount: this.showOptionDialogBox?.currentitemCount + 1,
              totalitemCount: files.length,
            };
          } else {
            this.showOptionDialogBox = {
              ...this.showOptionDialogBox,
              process: `${this.roundFig((res.offset / res.totalSize) * 100)}%`,
              name: res.name,
              totalitemCount: files.length,
            };
          }
        },
        this.storeLink
          .map((element: any) => element.replace('\\', ''))
          .join('\\')
      );
    }
  }

  onTriming(name: string) {
    return name.replace(':\\', '');
  }

  onClosePathOption() {
    this.pathOptionActive = false;
  }
  onActivePathOption() {
    this.pathOptionActive = !this.pathOptionActive;
  }

  formatSize(sizeInBytes: any, precision = 2) {
    if (sizeInBytes >= 1024 ** 3) {
      return (sizeInBytes / 1024 ** 3).toFixed(precision) + ' GB';
    } else if (sizeInBytes >= 1024 ** 2) {
      return (sizeInBytes / 1024 ** 2).toFixed(precision) + ' MB';
    } else if (sizeInBytes >= 1024) {
      return (sizeInBytes / 1024).toFixed(precision) + ' KB';
    } else {
      return sizeInBytes + ' B';
    }
  }

  activeIndex(num: number, info: any): void {
    this.currentIndex = num;

    if (this.fileInfo && this.fileInfo.data) {
      this.websocketService.sendMessage(
        JSON.stringify({
          type: 'file_hit',
          urlpath: 'null',
          path: this.fileInfo.data[this.currentIndex].diskname,
          s_path: this.fileInfo.data[this.currentIndex].diskname,
          user_username: this.userInfo.username,
          user_email: this.userInfo.email,
        })
      );
    } else {
      // this.storeLink.push(info.diskname)
    }

    // // console.log(info)
  }

  getVideoStream(videoInfo: any, path: any): void {
    this.websocketService.videoStream(videoInfo.name, path, (videoURL: any) => {
      console.log(videoURL)
      setTimeout(() => {
        const videoElement = document.querySelector(
          'video'
        ) as HTMLVideoElement;
        videoElement.src = videoURL;
      }, 1000);
    });
  }

 canPlayVideoExtension(ext:any) {
    const extension = ext.replace(/^\./, '').toLowerCase();

    const mimeMap:any = {
        mp4: 'video/mp4',
        webm: 'video/webm',
        ogv: 'video/ogg',
        mov: 'video/quicktime',
        avi: 'video/x-msvideo',
        mkv: 'video/x-matroska',
        flv: 'video/x-flv',
        ts: 'video/mp2t',
    };

    return !!mimeMap[extension];
}

  checkVideoFile(name: any, info: any): void {
    
    if (this.canPlayVideoExtension(info.ext)) {
      this.viframe_active = true;
      this.getVideoStream(
        info,
        this.storeLink.join('\\').replaceAll('\\\\', '\\')
      );
    }
  }
  trableByFolder(name: any, info: any): void {
    if (!name || info.type != 'FOLDER') {
      this.checkVideoFile(name, info);
      return;
    }
    //  this.onDiskInfo.emit(null);
    let temp = [...this.storeLink];
    temp.push(name);
    // console.log(temp)
    this.websocketService.sendMessage(
      JSON.stringify({
        type: 'file_hit',
        urlpath: 'null',
        path: temp.join('\\'),
        s_path: name,
        user_username: this.userInfo.username,
        user_email: this.userInfo.email,
      })
    );
  }
  showInfo(info: any): void {
    this.onDiskInfo.emit(info);
  }
  backwardPath(): void {
    if (this.storeLink.length == 0) return;
    if (this.storeLink.length == 1) {
      this.websocketService.sendMessage(
        JSON.stringify({
          type: 'file_hit',
          urlpath: this.router.url,
          back0: true,
          user_username: this.userInfo.username,
          user_email: this.userInfo.email,
        })
      );
    } else {
      let temp = [...this.storeLink];
      // temp.push(name);
      // let lastP = temp[temp.length - 1];
      temp.pop();
      this.websocketService.sendMessage(
        JSON.stringify({
          type: 'file_hit',
          urlpath: 'null',
          path: temp.join('\\'),
          s_path: null,
          user_username: this.userInfo.username,
          user_email: this.userInfo.email,
        })
      );
    }
  }
  forwardPath(): void {}
  showOptions(info: any): void {
    if (info['type'] == 'C_folder') {
      this.showOptionDialogBox = info;
    } else if (info['type'] == 'upload') {
      this.showOptionDialogBox = {
        ...info,
        process: '0%',
        name: 'loading...',
        totalitemCount: 'loading...',
        currentitemCount: 0,
      };
    } else if (info['type'] == 'PC') {
      this.showOptionDialogBox = info;
    } else if (info['type'] == 'PP') {
      this.showOptionDialogBox = info;
    }
    // this.pathOptionActive = false;
  }

  onClose(): void {
    this.showOptionDialogBox = null;
  }
  newFolder(): void {
    let temp = [...this.storeLink];
    if (this.fileInfo && this.fileInfo.data) {
      this.websocketService.sendMessage(
        JSON.stringify({
          type: 'file_ops',
          urlpath: 'null',
          path: temp.join('\\'),
          // s_path: this.fileInfo.data[this.currentIndex].diskname,
          operation: 'create_folder',
          folder_name: this.new_folder_label,
          user_username: this.userInfo.username,
          user_email: this.userInfo.email,
        })
      );
    }
  }
}
