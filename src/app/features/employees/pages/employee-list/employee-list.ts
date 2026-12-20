import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NotificationService } from '@core/services/notification.service';
import { PageHeader } from '@shared/components/page-header/page-header';
import { Employee } from '../../models/employee.model';
import { EmployeeStore } from '../../services/employee-store';

/** Default page (/employees): a table with all employees. */
@Component({
  selector: 'app-employee-list',
  imports: [RouterLink, PageHeader],
  templateUrl: './employee-list.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EmployeeList implements OnInit {
  private store = inject(EmployeeStore);
  private notification = inject(NotificationService);

  /** The list comes straight from the store, so it updates after add / edit / delete. */
  employees = this.store.employees;

  isLoading = signal(false);

  ngOnInit(): void {
    this.isLoading.set(true);
    this.store.loadEmployees().subscribe({
      next: () => this.isLoading.set(false),
      error: () => this.isLoading.set(false),
    });
  }

  deleteEmployee(employee: Employee): void {
    if (!confirm(`Are you sure you want to delete ${employee.name}?`)) {
      return;
    }
    this.store.deleteEmployee(employee.id);
    this.notification.success(`${employee.name} was deleted.`);
  }

  /** Reloads the original list from the API. All changes made here are lost. */
  reloadFromServer(): void {
    if (!confirm('Load the list from the server again? Your changes will be lost.')) {
      return;
    }
    this.isLoading.set(true);
    this.store.reload().subscribe({
      next: () => {
        this.isLoading.set(false);
        this.notification.info('List loaded from the server.');
      },
      error: () => this.isLoading.set(false),
    });
  }
}
