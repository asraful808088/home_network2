import { createAction, props } from '@ngrx/store';

export const setUser = createAction(
  'set_user_info',
  props<{
    email: string | null;
    id: string | null;
    username: string | null;
    role: string | null;
  }>()
);

export const setUserStage = createAction(
  'change_user_stage',
  props<{ stage: string | null }>()
);
