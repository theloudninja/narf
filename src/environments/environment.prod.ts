export const environment = {
  production: true,

  // FQDN
  // apiUrl: 'https://prh-acg-webapps-webapi-1.westus.azurecontainer.io/api/',
  // apiApiUrl: 'https://prh-acg-webapps-webapi-1.westus.azurecontainer.io/api/',
  // apiServiceUrl: 'https://prh-acg-webapps-webapi-1.westus.azurecontainer.io/api/service/',

  // CNAME
  // apiUrl: 'https://prh-acg-webapps-webapi-1.princeresortshawaii.com/api/',
  // apiApiUrl: 'https://prh-acg-webapps-webapi-1.princeresortshawaii.com/api/',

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
  msalScopes: ['api://b0d71b77-7693-4fa3-aaa7-26c1a53c500b/KHRWebAPI.Access'],
  storageId: 'narf_storage'
};
