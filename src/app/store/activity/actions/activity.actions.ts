import { createAction, props } from '@ngrx/store';

export const setActivityItems = createAction(
  'set_activity_items',
  props<{ list_of_user: [] | null }>()
);

export const setActivityStage = createAction(
  'change_activity_stage',
  props<{ stage:string | null }>()
);

export const setActivityInfo = createAction(
  'set_activity_info',
  props<{ id:string | null, username:string | null }>()
);