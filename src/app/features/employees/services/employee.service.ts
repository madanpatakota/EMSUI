import { HttpClient, HttpContext, HttpHeaders, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { EMPLOYEE_API } from '@core/constants/api-endpoints';
import { SKIP_ERROR_TOAST } from '@core/interceptors/error.interceptor';
import { environment } from '@env/environment';
import { Employee } from '../models/employee.model';

/**
 * Talks to EmployeeController in EMS.API. Only HTTP calls live here.
 * Each method name matches the C# action name so they are easy to find.
 *
 * How parameters are sent from Angular:
 *   [FromRoute]  -> part of the URL          /api/employee/5
 *   [FromQuery]  -> HttpParams               /api/employee/byname?name=Amit
 *   [FromHeader] -> HttpHeaders              position: HR Manager
 *   [FromBody]   -> second argument (JSON)   http.post(url, employee)
 */
@Injectable({ providedIn: 'root' })
export class EmployeeService {
  private http = inject(HttpClient);
  private baseUrl = environment.apiUrl + EMPLOYEE_API;

  /**
   * The server does not save changes yet, so EmployeeStore keeps the real list.
   * If one of these calls fails, the store's list is still right, so we don't show an error.
   */
  private quiet = { context: new HttpContext().set(SKIP_ERROR_TOAST, true) };

  // ---------------- GET ----------------
  // Searches by name or position return a LIST (Employee[]), because many employees can match.
  // Searches that use the id return ONE employee, because ids are unique.

  /** GET /api/employee  -> no parameters, returns every employee */
  getAllEmployees(): Observable<Employee[]> {
    return this.http.get<Employee[]>(this.baseUrl);
  }

  /** GET /api/employee/{id}  -> 1 x [FromRoute] */
  getEmployeeById(id: number): Observable<Employee> {
    return this.http.get<Employee>(`${this.baseUrl}/${id}`);
  }

  /** GET /api/employee/{id}/{position}  -> 2 x [FromRoute] */
  getEmployeeByIdAndPosition(id: number, position: string): Observable<Employee> {
    return this.http.get<Employee>(`${this.baseUrl}/${id}/${encodeURIComponent(position)}`);
  }

  /** GET /api/employee/byname?name=...  -> 1 x [FromQuery] */
  getEmployeeByName(name: string): Observable<Employee[]> {
    const params = new HttpParams().set('name', name);
    return this.http.get<Employee[]>(`${this.baseUrl}/byname`, { params });
  }

  /** GET /api/employee/bynameandposition?name=...&position=...  -> 2 x [FromQuery] */
  getEmployeeByNameAndPosition(name: string, position: string): Observable<Employee[]> {
    const params = new HttpParams().set('name', name).set('position', position);
    return this.http.get<Employee[]>(`${this.baseUrl}/bynameandposition`, { params });
  }

  /** GET /api/employee/byposition  (header: position)  -> 1 x [FromHeader] */
  getEmployeeByPosition(position: string): Observable<Employee[]> {
    const headers = new HttpHeaders().set('position', position);
    return this.http.get<Employee[]>(`${this.baseUrl}/byposition`, { headers });
  }

  /** GET /api/employee/bypositionandsalary  (headers: position, salary)  -> 2 x [FromHeader] */
  getEmployeeByPositionAndSalary(position: string, salary: string): Observable<Employee[]> {
    const headers = new HttpHeaders().set('position', position).set('salary', salary);
    return this.http.get<Employee[]>(`${this.baseUrl}/bypositionandsalary`, { headers });
  }

  /** GET /api/employee/{id}/details?name=...  (header: position)  -> Route + Query + Header */
  getEmployeeDetails(id: number, name: string, position: string): Observable<Employee> {
    const params = new HttpParams().set('name', name);
    const headers = new HttpHeaders().set('position', position);
    return this.http.get<Employee>(`${this.baseUrl}/${id}/details`, { params, headers });
  }

  // ---------------- POST / PUT / PATCH / DELETE ----------------

  /** POST /api/employee  -> [FromBody] */
  createEmployee(employee: Employee): Observable<Employee> {
    return this.http.post<Employee>(this.baseUrl, employee, this.quiet);
  }

  /** PUT /api/employee/{id}  -> [FromRoute] + [FromBody]. Replaces all fields. */
  updateEmployee(id: number, employee: Employee): Observable<void> {
    return this.http.put<void>(`${this.baseUrl}/${id}`, employee, this.quiet);
  }

  /** PATCH /api/employee/{id}  -> [FromRoute] + [FromBody]. Only non-empty fields are changed. */
  patchEmployee(id: number, changes: Partial<Employee>): Observable<void> {
    return this.http.patch<void>(`${this.baseUrl}/${id}`, changes, this.quiet);
  }

  /** DELETE /api/employee/{id}  -> [FromRoute] */
  deleteEmployee(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`, this.quiet);
  }
}
