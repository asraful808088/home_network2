import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { UserState } from './reducer/user.reducer';
import { selectUser } from './selectors/user.selectors';
@Injectable({
  providedIn: 'root'
})
export class UserstoreService {
  info$: Observable<UserState>;
  constructor(private store: Store<{ user: UserState }>) { 
     this.info$ = store.select(selectUser);
  }
}
