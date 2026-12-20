import { ChangeDetectionStrategy, Component, OnInit, inject, input } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { NotificationService } from '@core/services/notification.service';
import { PageHeader } from '@shared/components/page-header/page-header';
import { salaryToNumber, salaryToText } from '../../models/employee.model';
import { EmployeeStore } from '../../services/employee-store';

/**
 * One form for two pages:
 *   /employees/new       -> Add employee  (POST)
 *   /employees/:id/edit  -> Edit employee (PUT)
 */
@Component({
  selector: 'app-employee-form',
  imports: [ReactiveFormsModule, RouterLink, PageHeader],
  templateUrl: './employee-form.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EmployeeForm implements OnInit {
  private store = inject(EmployeeStore);
  private notification = inject(NotificationService);
  private router = inject(Router);

  /** The :id from the URL. Empty on the /employees/new page. */
  id = input<string>();

  isEditMode = false;

  /** The form and its validation rules. */
  employeeForm = new FormGroup({
    name: new FormControl('', {
      nonNullable: true,
      validators: [
        Validators.required,
        Validators.minLength(3),
        Validators.maxLength(50),
        Validators.pattern(/^[A-Za-z ]+$/), // letters and spaces only
      ],
    }),
    position: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(2), Validators.maxLength(50)],
    }),
    salary: new FormControl<number | null>(null, {
      validators: [Validators.required, Validators.min(1000), Validators.max(10000000)],
    }),
  });

  ngOnInit(): void {
    const id = this.id();
    if (!id) {
      return; // Add page: start with an empty form.
    }

    // Edit page: make sure the list is loaded, then fill the form with this employee.
    this.isEditMode = true;
    this.store.loadEmployees().subscribe(() => {
      const employee = this.store.getEmployee(Number(id));
      if (!employee) {
        this.notification.error('Employee not found.');
        this.router.navigate(['/employees']);
        return;
      }
      this.employeeForm.setValue({
        name: employee.name,
        position: employee.position,
        salary: salaryToNumber(employee.salary),
      });
    });
  }

  /** True when a field has an error and the user has already touched it. */
  isInvalid(field: 'name' | 'position' | 'salary'): boolean {
    const control = this.employeeForm.controls[field];
    return control.invalid && control.touched;
  }

  /** True when a field has this specific error, e.g. hasError('name', 'required'). */
  hasError(field: 'name' | 'position' | 'salary', error: string): boolean {
    return this.employeeForm.controls[field].hasError(error);
  }

  save(): void {
    // Stop here if the form has errors, and show all the messages.
    if (this.employeeForm.invalid) {
      this.employeeForm.markAllAsTouched();
      return;
    }

    const form = this.employeeForm.getRawValue();
    const name = form.name.trim();
    const position = form.position.trim();
    const salary = salaryToText(form.salary!); // 80000 -> "₹80000"

    if (this.isEditMode) {
      const id = Number(this.id());
      this.store.updateEmployee({ id, name, position, salary });
      this.notification.success(`${name} was updated.`);
      this.router.navigate(['/employees', id]);
    } else {
      const newEmployee = this.store.addEmployee(name, position, salary);
      this.notification.success(`${name} was added with id ${newEmployee.id}.`);
      this.router.navigate(['/employees']);
    }
  }
}
