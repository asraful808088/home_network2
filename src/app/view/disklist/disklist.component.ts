import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { CheckAuthComponent } from '../../components/check-auth/check-auth.component';
import { DiskinfoboxComponent } from '../../components/diskinfobox/diskinfobox.component';
import { LocaldiskboxComponent } from '../../components/localdiskbox/localdiskbox.component';
import { UserState } from '../../store/user/reducer/user.reducer';
import { UserstoreService } from '../../store/user/userstore.service';
@Component({
  selector: 'app-disklist',
  imports: [
    DiskinfoboxComponent,
    LocaldiskboxComponent,
    CheckAuthComponent,
    CommonModule,
  ],
  templateUrl: './disklist.component.html',
  styleUrl: './disklist.component.scss',
})
export class DisklistComponent {
  userInfo!: UserState;
  loadingStage: string | null;
  diskInfo: any;
  constructor(
    private store: Store,
    private userStore: UserstoreService,
    private router: Router
  ) {
    this.loadingStage = 'panding';
    this.userStore.info$.subscribe((data: UserState) => {
      this.loadingStage = data.stage;
      if (data.email && data.username && data.id) {
        this.userInfo = data;
      } else {
        this.router.navigate(['/auth']);
      }
    });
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
  onInfoChange(event: any) {
    this.diskInfo = event;
  }
  onCloseSide():void{
      this.diskInfo = null
  }
}
