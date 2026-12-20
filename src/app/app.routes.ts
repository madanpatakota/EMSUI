import { Routes } from '@angular/router';
import { MainLayout } from './layout/main-layout/main-layout';

export const routes: Routes = [
  {
    path: '',
    component: MainLayout, // navbar around every page
    children: [
      {
        path: '', // the home page: /
        title: 'Home | EMS',
        loadComponent: () => import('@features/home/home').then((m) => m.Home),
      },
      {
        path: 'employees',
        // Lazy loading: the employee code is downloaded only when this URL is opened.
        loadChildren: () =>
          import('@features/employees/employees.routes').then((m) => m.EMPLOYEES_ROUTES),
      },
    ],
  },
  {
    path: '**', // any unknown URL
    title: 'Not Found | EMS',
    loadComponent: () => import('@shared/components/not-found/not-found').then((m) => m.NotFound),
  },
];
