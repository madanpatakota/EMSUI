import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Observable } from 'rxjs';
import { NotificationService } from '@core/services/notification.service';
import { PageHeader } from '@shared/components/page-header/page-header';
import { Employee } from '../../models/employee.model';
import { EmployeeService } from '../../services/employee.service';

type SearchType =
  | 'id'
  | 'idAndPosition'
  | 'name'
  | 'nameAndPosition'
  | 'position'
  | 'positionAndSalary'
  | 'details';

type Field = 'id' | 'name' | 'position' | 'salary';

interface SearchOption {
  value: SearchType;
  label: string;
  endpoint: string; // shown on screen so you can see how the request is sent
  fields: Field[]; // which inputs this search needs
}

/**
 * /employees/search -> tries each GET endpoint of the API.
 * The answer comes from the server, so employees you added or changed in Angular
 * will not be found here (the server does not save them yet).
 */
@Component({
  selector: 'app-employee-search',
  imports: [ReactiveFormsModule, RouterLink, PageHeader],
  templateUrl: './employee-search.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EmployeeSearch {
  private employeeService = inject(EmployeeService);
  private notification = inject(NotificationService);

  searchOptions: SearchOption[] = [
    {
      value: 'id',
      label: 'By Id',
      endpoint: 'GET /api/employee/{id}  [FromRoute]',
      fields: ['id'],
    },
    {
      value: 'idAndPosition',
      label: 'By Id + Position',
      endpoint: 'GET /api/employee/{id}/{position}  [FromRoute] x2',
      fields: ['id', 'position'],
    },
    {
      value: 'name',
      label: 'By Name',
      endpoint: 'GET /api/employee/byname?name=  [FromQuery]',
      fields: ['name'],
    },
    {
      value: 'nameAndPosition',
      label: 'By Name + Position',
      endpoint: 'GET /api/employee/bynameandposition?name=&position=  [FromQuery] x2',
      fields: ['name', 'position'],
    },
    {
      value: 'position',
      label: 'By Position',
      endpoint: 'GET /api/employee/byposition  [FromHeader] position',
      fields: ['position'],
    },
    {
      value: 'positionAndSalary',
      label: 'By Position + Salary',
      endpoint: 'GET /api/employee/bypositionandsalary  [FromHeader] position, salary',
      fields: ['position', 'salary'],
    },
    {
      value: 'details',
      label: 'Details (Id + Name + Position)',
      endpoint: 'GET /api/employee/{id}/details?name=  [FromRoute] + [FromQuery] + [FromHeader]',
      fields: ['id', 'name', 'position'],
    },
  ];

  searchForm = new FormGroup({
    searchType: new FormControl<SearchType>('id', { nonNullable: true }),
    id: new FormControl<number | null>(1),
    name: new FormControl('', { nonNullable: true }),
    position: new FormControl('', { nonNullable: true }),
    salary: new FormControl('', { nonNullable: true }),
  });

  // Signals: the screen updates automatically when these change.
  results = signal<Employee[]>([]); // every employee the search found
  hasSearched = signal(false);
  isSearching = signal(false);

  /** The currently selected search option. */
  get selectedOption(): SearchOption {
    const type = this.searchForm.controls.searchType.value;
    return this.searchOptions.find((option) => option.value === type)!;
  }

  /** True when the selected search uses this input. */
  showField(field: Field): boolean {
    return this.selectedOption.fields.includes(field);
  }

  search(): void {
    const { searchType, id, name, position, salary } = this.searchForm.getRawValue();

    // Validation: every input this search uses must be filled in.
    const values = { id, name, position, salary };
    const emptyFields = this.selectedOption.fields.filter(
      (field) => values[field] === null || String(values[field]).trim() === '',
    );
    if (emptyFields.length > 0) {
      this.notification.warning('Please fill in: ' + emptyFields.join(', '));
      return;
    }

    // Browsers only allow plain English characters in HTTP headers, so "₹" cannot be sent.
    if (searchType === 'positionAndSalary' && /[^\x00-\xFF]/.test(salary)) {
      this.notification.warning('Headers cannot contain symbols like ₹. Remove it and try again.');
      return;
    }

    // Id searches answer with one employee, name/position searches with a list.
    let request: Observable<Employee | Employee[]>;

    switch (searchType) {
      case 'id':
        request = this.employeeService.getEmployeeById(id!);
        break;
      case 'idAndPosition':
        request = this.employeeService.getEmployeeByIdAndPosition(id!, position);
        break;
      case 'name':
        request = this.employeeService.getEmployeeByName(name);
        break;
      case 'nameAndPosition':
        request = this.employeeService.getEmployeeByNameAndPosition(name, position);
        break;
      case 'position':
        request = this.employeeService.getEmployeeByPosition(position);
        break;
      case 'positionAndSalary':
        request = this.employeeService.getEmployeeByPositionAndSalary(position, salary);
        break;
      case 'details':
        request = this.employeeService.getEmployeeDetails(id!, name, position);
        break;
    }

    this.isSearching.set(true);
    request.subscribe({
      next: (answer) => {
        // Put a single employee into a list, so the table can always show a list.
        this.results.set(Array.isArray(answer) ? answer : [answer]);
        this.hasSearched.set(true);
        this.isSearching.set(false);
      },
      error: () => {
        this.results.set([]);
        this.hasSearched.set(true);
        this.isSearching.set(false);
      },
    });
  }
}
