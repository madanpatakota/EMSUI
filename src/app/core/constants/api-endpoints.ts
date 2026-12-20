/**
 * Base path of the EmployeeController.
 *
 * Why does "api" appear twice?
 *   Controller route : [Route("api/[controller]")]  ->  /api/Employee
 *   Action route     : [HttpGet("api/employees")]   ->  /api/employees
 *   Final URL        : /api/Employee/api/employees
 */
export const EMPLOYEE_API = '/api/Employee/api/employees';
