import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'chat',
    loadChildren: () => import('./chat.routes').then(m => m.CHAT_ROUTES),
  },
  {
    path: '',
    redirectTo: 'chat',
    pathMatch: 'full',
  },
];
