import { createReducer, on } from '@ngrx/store';
import { setUser,setUserStage } from '../actions/user.actions';

export interface UserState {
  email: string | null;
  id: string | null;
  username: string | null;
  role: string | null;
  stage: string | null;
}

const initialState: UserState = {
  username: null,
  id: null,
  email: null,
  role:null,
  stage:"panding"
};

export const userReducer = createReducer(
  initialState,
  on(setUser, (state, { email, id, username,role }) => ({
    ...state,
    email,
    id,
    username,
    role
  })),
  on(setUserStage, (state, { stage }) => ({
    ...state,
    stage
  }))
);
