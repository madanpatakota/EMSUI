import { Injectable, inject, signal } from '@angular/core';
import { Observable, of, tap } from 'rxjs';
import { Employee } from '../models/employee.model';
import { EmployeeService } from './employee.service';

/**
 * Keeps the list of employees in Angular (the "state").
 *
 * Why do we need this?
 *   The API does not save changes yet. It builds a fresh list for every request,
 *   so an employee you add is gone on the next request.
 *   So Angular keeps its own copy of the list:
 *     - The list is loaded from the API once.
 *     - Add / Edit / Delete change this copy, and every page reads from it.
 *     - The API is still called each time, so you can watch the requests
 *       in the browser's Network tab (F12).
 *
 * The copy lives in memory, so refreshing the browser (F5) starts over from the API list.
 */
@Injectable({ providedIn: 'root' }) // one shared store for the whole app
export class EmployeeStore {
  private api = inject(EmployeeService);

  /** The list every page shows. It is a signal, so the screen updates when it changes. */
  employees = signal<Employee[]>([]);

  private isLoaded = false;

  /**
   * First time: gets the list from the API.
   * After that: returns the list we already have, including your changes.
   */
  loadEmployees(): Observable<Employee[]> {
    if (this.isLoaded) {
      return of(this.employees());
    }

    return this.api.getAllEmployees().pipe(
      tap((list) => {
        this.employees.set(list);
        this.isLoaded = true;
      }),
    );
  }

  /** Throws away your changes and loads the list from the API again. */
  reload(): Observable<Employee[]> {
    this.isLoaded = false;
    return this.loadEmployees();
  }

  /** Finds one employee in our list. Returns undefined if there is no such id. */
  getEmployee(id: number): Employee | undefined {
    return this.employees().find((employee) => employee.id === id);
  }

  /** POST: adds a new employee and returns it with its new id. */
  addEmployee(name: string, position: string, salary: string): Employee {
    // New id = biggest id in the list + 1
    const ids = this.employees().map((employee) => employee.id);
    const newId = ids.length > 0 ? Math.max(...ids) + 1 : 1;

    const newEmployee: Employee = { id: newId, name, position, salary };
    this.employees.update((list) => [...list, newEmployee]);

    this.sendToServer('POST', this.api.createEmployee(newEmployee));
    return newEmployee;
  }

  /** PUT: replaces all fields of an employee. */
  updateEmployee(changed: Employee): void {
    this.employees.update((list) =>
      list.map((employee) => (employee.id === changed.id ? changed : employee)),
    );

    this.sendToServer('PUT', this.api.updateEmployee(changed.id, changed));
  }

  /** PATCH: changes only the salary. */
  updateSalary(id: number, salary: string): void {
    this.employees.update((list) =>
      list.map((employee) => (employee.id === id ? { ...employee, salary } : employee)),
    );

    // The API checks that Name and Position are filled in, even for PATCH.
    // So we send the whole employee with the new salary. The server only changes fields that are not empty.
    const changed = this.getEmployee(id);
    if (changed) {
      this.sendToServer('PATCH', this.api.patchEmployee(id, changed));
    }
  }

  /** DELETE: removes an employee. */
  deleteEmployee(id: number): void {
    this.employees.update((list) => list.filter((employee) => employee.id !== id));

    this.sendToServer('DELETE', this.api.deleteEmployee(id));
  }

  /**
   * Sends the request to the API. Our list is already updated, so we don't wait
   * for the answer. If it fails (for example, the server never heard of an
   * employee added here), we only write a note in the browser console.
   */
  private sendToServer(method: string, request: Observable<unknown>): void {
    request.subscribe({
      error: () =>
        console.warn(
          `${method} was not accepted by the server. The list in Angular is still up to date.`,
        ),
    });
  }
}
