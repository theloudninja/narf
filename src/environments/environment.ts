// This file can be replaced during build by using the `fileReplacements` array.
// `ng build` replaces `environment.ts` with `environment.prod.ts`.
// The list of file replacements can be found in `angular.json`.

export const environment = {
  production: false,

  // FQDN
  // apiUrl: 'https://prh-acg-webapps-webapi-1.westus.azurecontainer.io/api/',
  // apiApiUrl: 'https://prh-acg-webapps-webapi-1.westus.azurecontainer.io/api/',
  // apiServiceUrl: 'https://prh-acg-webapps-webapi-1.westus.azurecontainer.io/api/service/',

  // CNAME
  // apiUrl: 'https://prh-acg-webapps-webapi-1.princeresortshawaii.com/api/',
  // apiApiUrl: 'https://prh-acg-webapps-webapi-1.princeresortshawaii.com/api/',
  // apiServiceUrl: 'https://prh-acg-webapps-webapi-1.princeresortshawaii.com/api/service/',

  // Local
  apiUrl: 'http://localhost:5455/api/',
  apiApiUrl: 'http://localhost:5455/api/',
  apiServiceUrl: 'http://localhost:5455/api/service/',

  apiVersion: '2.0',
  pageLoginUrl: '/',
  pageHomeUrl: '/',
  authUrlPath: '/auth/',
  authUrlUsePort: true,
  authUrlUseHttps: false,
  msalScopes: ['api://00000000-0000-0000-0000-000000000000/KHRWebApi.Access'],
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
