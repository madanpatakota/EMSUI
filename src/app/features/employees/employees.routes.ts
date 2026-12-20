import { Routes } from '@angular/router';

/**
 * Pages of the Employees feature. All URLs start with /employees.
 * Loaded only when the user opens /employees (lazy loading).
 *
 *   /employees            -> list of all employees (default page)
 *   /employees/new        -> add form
 *   /employees/search     -> try the GET endpoints of the API
 *   /employees/5          -> details of employee 5
 *   /employees/5/edit     -> edit form for employee 5
 *
 * Fixed words like "new" and "search" come before ":id",
 * otherwise Angular would treat "new" as an id.
 */
export const EMPLOYEES_ROUTES: Routes = [
  {
    path: '',
    title: 'Employees | EMS',
    loadComponent: () => import('./pages/employee-list/employee-list').then((m) => m.EmployeeList),
  },
  {
    path: 'new',
    title: 'Add Employee | EMS',
    loadComponent: () => import('./pages/employee-form/employee-form').then((m) => m.EmployeeForm),
  },
  {
    path: 'search',
    title: 'Search Employees | EMS',
    loadComponent: () =>
      import('./pages/employee-search/employee-search').then((m) => m.EmployeeSearch),
  },
  {
    path: ':id',
    title: 'Employee Details | EMS',
    loadComponent: () =>
      import('./pages/employee-detail/employee-detail').then((m) => m.EmployeeDetail),
  },
  {
    path: ':id/edit',
    title: 'Edit Employee | EMS',
    loadComponent: () => import('./pages/employee-form/employee-form').then((m) => m.EmployeeForm),
  },
];
