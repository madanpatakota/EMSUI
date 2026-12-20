/**
 * Base path of the EmployeeController.
 *
 *   Controller route : [Route("api/[controller]")]  ->  /api/Employee
 *   Action routes add only their own part:
 *     [HttpGet]               ->  /api/Employee
 *     [HttpGet("{id:int}")]   ->  /api/Employee/5
 *     [HttpGet("byname")]     ->  /api/Employee/byname
 *
 * ASP.NET URLs are not case-sensitive, so /api/employee works too.
 */
export const EMPLOYEE_API = '/api/employee';
