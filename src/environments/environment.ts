// This file can be replaced during build by using the `fileReplacements` array.
// `ng build` replaces `environment.ts` with `environment.prod.ts`.
// The list of file replacements can be found in `angular.json`.

export const environment = {
  production: false,

  // FQDN
  apiUrl: 'https://narfwebapi-e8bpb7g7b6a3a5du.westus2-01.azurewebsites.net/api/',
  apiApiUrl: 'https://narfwebapi-e8bpb7g7b6a3a5du.westus2-01.azurewebsites.net/api/',
  apiServiceUrl: 'https://narfwebapi-e8bpb7g7b6a3a5du.westus2-01.azurewebsites.net/api/service/',

  // Local
  // apiUrl: 'http://localhost:5022/api/',
  // apiApiUrl: 'http://localhost:5022/api/',
  // apiServiceUrl: 'http://localhost:5022/api/service/',

  apiVersion: '2.0',
  pageLoginUrl: '/',
  pageHomeUrl: '/',
  authUrlPath: '/auth/',
  authUrlUsePort: false,
  authUrlUseHttps: true,
  msalScopes: ['api://b0d71b77-7693-4fa3-aaa7-26c1a53c500b/KHRWebAPI.Access'],
  storageId: 'narf_storage'
};

/*
 * For easier debugging in development mode, you can import the following file
 * to ignore zone related error stack frames such as `zone.run`, `zoneDelegate.invokeTask`.
 *
 * This import should be commented out in production mode because it will have a negative impact
 * on performance if an error is thrown.
 */
// import 'zone.js/plugins/zone-error';  // Included with Angular CLI.
