import { createReducer, on } from '@ngrx/store';
import {
  setActivityInfo,
  setActivityItems,
  setActivityStage,
} from '../actions/activity.actions';

export interface ActivityState {
  list_of_user: [] | null;
  id: string | null;
  username: string | null;
  stage: string | null;
}

const initialState: ActivityState = {
  list_of_user: [],
  id: null,
  username: null,
  stage: 'panding',
};

export const activityReducer = createReducer(
  initialState,
  on(setActivityItems, (state, { list_of_user }) => ({
    ...state,
    list_of_user,
  })),
  on(setActivityStage, (state, { stage }) => ({
    ...state,
    stage,
  })),
  on(setActivityInfo, (state, { id, username }) => ({
    ...state,
    id,
    username,
  }))
);
