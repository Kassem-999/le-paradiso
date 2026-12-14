import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./features/public/public-shell.component').then(m => m.PublicShellComponent),
    children: [
      { path: '', loadComponent: () => import('./features/public/home/home.component').then(m => m.HomeComponent) },
      { path: 'menu', loadComponent: () => import('./features/public/menu/menu.component').then(m => m.MenuComponent) },
      { path: 'reservations', loadComponent: () => import('./features/public/reservations/reservations.component').then(m => m.ReservationsComponent) },
      { path: 'contact', loadComponent: () => import('./features/public/contact/contact.component').then(m => m.ContactComponent) }
    ]
  },
  { path: 'admin-paradiso', loadComponent: () => import('./features/admin/admin.component').then(m => m.AdminComponent), canActivate: [authGuard] },
  { path: '**', redirectTo: '' }
];
