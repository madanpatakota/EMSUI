import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { salaryToNumber } from '@features/employees/models/employee.model';
import { EmployeeStore } from '@features/employees/services/employee-store';

/**
 * Home page ( / ): a welcome banner, a few numbers about the employees,
 * and buttons to the main pages.
 * It reads the same EmployeeStore as the Employees page, so the numbers
 * change when you add, edit or delete an employee.
 */
@Component({
  selector: 'app-home',
  imports: [RouterLink],
  templateUrl: './home.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Home implements OnInit {
  private store = inject(EmployeeStore);

  employees = this.store.employees;
  isLoading = signal(true);

  // computed(): recalculated automatically whenever the employee list changes.

  /** How many employees there are. */
  totalEmployees = computed(() => this.employees().length);

  /** How many different positions there are (a Set keeps each position only once). */
  totalPositions = computed(() => new Set(this.employees().map((e) => e.position)).size);

  /** Average salary, rounded to whole rupees. */
  averageSalary = computed(() => {
    const list = this.employees();
    if (list.length === 0) return 0;
    const total = list.reduce((sum, e) => sum + salaryToNumber(e.salary), 0);
    return Math.round(total / list.length);
  });

  /** The highest salary in the list. */
  highestSalary = computed(() => {
    const salaries = this.employees().map((e) => salaryToNumber(e.salary));
    return salaries.length > 0 ? Math.max(...salaries) : 0;
  });

  /** The 5 newest employees (biggest ids first). New employees you add show up here at the top. */
  latestEmployees = computed(() => [...this.employees()].sort((a, b) => b.id - a.id).slice(0, 5));

  ngOnInit(): void {
    this.store.loadEmployees().subscribe({
      next: () => this.isLoading.set(false),
      error: () => this.isLoading.set(false),
    });
  }

  /** 80000 -> "₹80,000" (Indian number format) */
  formatRupees(amount: number): string {
    return '₹' + amount.toLocaleString('en-IN');
  }
}
