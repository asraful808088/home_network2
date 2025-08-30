import { createSelector, createFeatureSelector } from '@ngrx/store';
import { ActivityState } from '../reducer/activity.reducer';

export const selectActivityStateInfo = createFeatureSelector<ActivityState>('activity');

export const selectActivity = createSelector(
  selectActivityStateInfo,
  (state: ActivityState) => state
);