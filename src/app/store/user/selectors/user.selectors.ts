import { createSelector, createFeatureSelector } from '@ngrx/store';
import { UserState } from '../reducer/user.reducer';

export const selectUserStateInfo = createFeatureSelector<UserState>('user');

export const selectUser = createSelector(
  selectUserStateInfo,
  (state: UserState) => state
);