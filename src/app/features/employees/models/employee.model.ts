/** Same shape as the Employee class in EMS.API (C#). */
export interface Employee {
  id: number;
  name: string;
  position: string;
  salary: string; // the API stores salary as text, for example "₹80000"
}

/** "₹80000" -> 80000  (used to fill the number box in a form) */
export function salaryToNumber(salary: string): number {
  return Number(salary.replace(/[^0-9]/g, ''));
}

/** 80000 -> "₹80000"  (the format the API uses) */
export function salaryToText(salary: number): string {
  return '₹' + salary;
}
