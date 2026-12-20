# EMS

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 22.1.8.

## Project structure

UI: **Bootstrap 5** (classes only, almost no custom CSS). Forms: **Reactive Forms** with validation.

```
src/
├── environments/                 # API address for dev (proxy) and prod (Azure)
└── app/
    ├── core/                     # Used by the whole app, created once
    │   ├── constants/            # EMPLOYEE_API base path
    │   ├── interceptors/         # loading (top progress bar), error (red message)
    │   └── services/             # LoadingService, NotificationService
    ├── shared/                   # Reusable UI pieces
    │   └── components/           # page-header, loader, toast-container, not-found
    ├── layout/                   # main-layout = Bootstrap navbar + page
    ├── features/
    │   ├── home/                 # Home page ( / ): welcome, summary numbers, quick links
    │   └── employees/            # Employee module (lazy loaded at /employees)
    │       ├── models/           # Employee interface (same as the C# class)
    │       ├── services/
    │       │   ├── employee.service.ts  # HTTP calls: one method per API action
    │       │   └── employee-store.ts    # keeps the employee list in Angular (state)
    │       ├── pages/
    │       │   ├── employee-list/    # /employees           all employees (default page)
    │       │   ├── employee-form/    # /employees/new       add (POST)
    │       │   │                     # /employees/:id/edit  edit (PUT)
    │       │   ├── employee-detail/  # /employees/:id       view, update salary (PATCH), delete
    │       │   └── employee-search/  # /employees/search    the 7 GET endpoints
    │       └── employees.routes.ts
    ├── app.routes.ts             # top-level routes
    └── app.config.ts             # router + HttpClient + interceptors
```

### Where the data lives (state)

The API does not save changes yet (it creates a new list on every request).
So `EmployeeStore` loads the list once and keeps it in Angular. Add, edit and delete
change that list, and every page reads from it. The API is still called for each
action, so you can see the requests in the browser's Network tab.
Refreshing the browser (F5) or clicking **Reload from server** starts over from the API's list.


### Backend

API: https://mdems-f4dre4a8ceayg0cm.southindia-01.azurewebsites.net/swagger

| Page | Endpoint | Parameter binding |
| --- | --- | --- |
| All employees list (default) | `GET /employee` | none |
| Search: By Id | `GET /employee/{id}` | FromRoute |
| Search: By Id + Position | `GET /employee/{id}/{position}` | FromRoute x2 |
| Search: By Name | `GET /employee/byname?name=` | FromQuery |
| Search: By Name + Position | `GET /employee/bynameandposition` | FromQuery x2 |
| Search: By Position | `GET /employee/byposition` | FromHeader |
| Search: By Position + Salary | `GET /employee/bypositionandsalary` | FromHeader x2 |
| Search: Details | `GET /employee/{id}/details` | FromRoute + FromQuery + FromHeader |
| Add employee | `POST /employee` | FromBody |
| Edit employee | `PUT /employee/{id}` | FromRoute + FromBody |
| Detail: update salary | `PATCH /employee/{id}` | FromRoute + FromBody |
| Detail: delete | `DELETE /employee/{id}` | FromRoute |

(All paths start with `/api/employee`, for example `GET /api/employee/5`.)

- **Local development**: `ng serve` uses `proxy.conf.json` to forward `/api` calls to Azure, so CORS is not needed on your machine.
- **Production**: the site is on Azure Static Web Apps (https://proud-sea-030da4810.5.azurestaticapps.net) and calls the API directly. The API allows this address in its CORS policy (`Program.cs`). If the site address changes, add the new one there.
- **Page refresh on Static Web Apps**: `public/staticwebapp.config.json` sends every URL (like `/employees/5`) to `index.html`, so Angular routing works after a refresh.
- **Salary in headers**: browsers can't send the `₹` symbol in an HTTP header, so type the salary without `₹` (e.g. `100000`). The API ignores `₹` when comparing.

## Development server

To start a local development server, run:

```bash
ng serve
```

Once the server is running, open your browser and navigate to `http://localhost:4200/`. The application will automatically reload whenever you modify any of the source files.

## Code scaffolding

Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

```bash
ng generate component component-name
```

For a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

```bash
ng generate --help
```

## Building

To build the project run:

```bash
ng build
```

This will compile your project and store the build artifacts in the `dist/` directory. By default, the production build optimizes your application for performance and speed.

## Running unit tests

To execute unit tests with the [Vitest](https://vitest.dev/) test runner, use the following command:

```bash
ng test
```

## Running end-to-end tests

For end-to-end (e2e) testing, run:

```bash
ng e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.
