// Used for local development (ng serve).
// apiUrl is empty because proxy.conf.json forwards every /api call to Azure.
// This avoids CORS errors while developing on localhost.
export const environment = {
  production: false,
  apiUrl: '',
};
