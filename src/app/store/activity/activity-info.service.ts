import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { ActivityState } from './reducer/activity.reducer';
import { selectActivity } from './selectors/activity.selectors';
import { Observable } from 'rxjs';
@Injectable({
  providedIn: 'root',
})
export class ActivityInfoService {
  info$: Observable<ActivityState>;
  
  constructor(private store: Store<{ activity: ActivityState }>) {
    this.info$ = store.select(selectActivity);
  }
}
