import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CheckAuthComponent } from '../../components/check-auth/check-auth.component';
import { UserService } from '../../network/user.service';
import { UserState } from '../../store/user/reducer/user.reducer';
import { UserstoreService } from '../../store/user/userstore.service';
import { setUser } from '../../store/user/actions/user.actions';
import { Store } from '@ngrx/store';
@Component({
  standalone: true,
  selector: 'app-auth',
  imports: [CommonModule, FormsModule, HttpClientModule, CheckAuthComponent],
  templateUrl: './auth.component.html',
  styleUrl: './auth.component.scss',
})
export class AuthComponent {
  isLoginPage!: Boolean;
  loginInfo: any;
  signinInfo: any;
  loginStage: string | null;
  constructor(
    private userS: UserService,
    private userStore: UserstoreService,
    private route: Router,private store:Store
  ) {
    this.loginStage = 'panding';
    this.userStore.info$.subscribe((data: UserState) => {
      if (data.email && data.id && data.username) {
        this.route.navigate(['/']);
      } else {
        this.loginStage = data.stage;
      }
    });
    // this.userS.check_auth((res: any, err: any) => {
    //   console.log(res);
    // });
    this.isLoginPage = true;
    this.loginInfo = {
      username: {
        value: '',
        error: '',
      },
      email: {
        value: '',
        error: '',
      },
      password: {
        value: '',
        error: '',
      },
      commonError: {
        value: '',
        error: '',
      },
    };
    this.signinInfo = {
      username: {
        value: '',
        error: '',
      },
      email: {
        value: '',
        error: '',
      },
      password: {
        value: '',
        error: '',
      },
      co_password: {
        value: '',
        error: '',
      },
    };
  }
  changeAuthpage(): void {
    this.isLoginPage = !this.isLoginPage;
    for (const iterator of Object.keys(this.signinInfo)) {
      this.signinInfo[iterator].error = '';
    }
  }
  loginApply(): void {
    this.loginInfo.commonError.error = '';
    this.userS.login(
      {
        username: this.loginInfo.username.value,
        email: this.loginInfo.email.value,
        password: this.loginInfo.password.value,
      },
      (res: any, err: any) => {
        if (res.success == false) {
          this.loginInfo.commonError.error = res.msg;
          return;
        }
        if (res?.token) {
          localStorage.setItem('USER_ID', res?.token._id);
          localStorage.setItem('USER_EMAIL', res?.token.email);
          localStorage.setItem('USER_USERNAME', res?.token.username);
           
           this.store.dispatch(setUser({
            email:res?.token.email,
            username:res?.token.username,
            id:res?.token._id,
            role:res?.token.role
           }))
                  this.route.navigate(['/']);
                 
        }
      }
    );
  }

  createApply(): void {
    for (const iterator of Object.keys(this.signinInfo)) {
      this.signinInfo[iterator].error = '';
    }

    this.userS.userCreate(
      {
        ...this.signinInfo,
      },
      (res: any, err: any) => {
        if (err) {
          for (const iterator of Object.keys(err.error?.errors)) {
            this.signinInfo[iterator].error = err.error?.errors[iterator];
          }
        } else {
          this.isLoginPage = true;
        }
      }
    );
  }
}
