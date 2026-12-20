import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  computed,
  inject,
  input,
  signal,
} from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { NotificationService } from '@core/services/notification.service';
import { PageHeader } from '@shared/components/page-header/page-header';
import { salaryToNumber, salaryToText } from '../../models/employee.model';
import { EmployeeStore } from '../../services/employee-store';

/** /employees/:id -> shows one employee, with "update salary" (PATCH) and delete. */
@Component({
  selector: 'app-employee-detail',
  imports: [ReactiveFormsModule, RouterLink, PageHeader],
  templateUrl: './employee-detail.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EmployeeDetail implements OnInit {
  private store = inject(EmployeeStore);
  private notification = inject(NotificationService);
  private router = inject(Router);

  /** The :id from the URL (works because of withComponentInputBinding in app.config.ts). */
  id = input.required<string>();

  isLoading = signal(true);

  /** The employee with this id. computed() runs again whenever the store's list changes. */
  employee = computed(() => this.store.getEmployee(Number(this.id())));

  /** Salary box for the PATCH form. */
  salaryControl = new FormControl<number | null>(null, [
    Validators.required,
    Validators.min(1000),
    Validators.max(10000000),
  ]);

  ngOnInit(): void {
    // The list may not be loaded yet if this page was opened directly by its URL.
    this.store.loadEmployees().subscribe({
      next: () => {
        this.isLoading.set(false);
        const employee = this.employee();
        if (employee) {
          this.salaryControl.setValue(salaryToNumber(employee.salary));
        }
      },
      error: () => this.isLoading.set(false),
    });
  }

  /** PATCH: changes only the salary. Name and position stay the same. */
  updateSalary(): void {
    if (this.salaryControl.invalid) {
      this.salaryControl.markAsTouched();
      return;
    }
    this.store.updateSalary(Number(this.id()), salaryToText(this.salaryControl.value!));
    this.notification.success('Salary updated.');
  }

  /** DELETE: removes the employee, then goes back to the list. */
  deleteEmployee(): void {
    const employee = this.employee();
    if (!employee || !confirm(`Are you sure you want to delete ${employee.name}?`)) {
      return;
    }
    this.store.deleteEmployee(employee.id);
    this.notification.success(`${employee.name} was deleted.`);
    this.router.navigate(['/employees']);
  }
}
