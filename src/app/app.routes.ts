import { Routes } from '@angular/router';
import { AuthComponent } from './view/auth/auth.component';
import { ChatComponent } from './view/chat/chat.component';
import { DashboardComponent } from './view/dashboard/dashboard.component';
import { DisklistComponent } from './view/disklist/disklist.component';
import { SettingsComponent } from './view/settings/settings.component';

export const routes: Routes = [
  { path: 'chat', component: ChatComponent },
  { path: '', component: DashboardComponent },
  { path: 'disklist', component: DisklistComponent }, 
  { path: 'settings', component: SettingsComponent },
  { path: 'auth', component: AuthComponent },
];