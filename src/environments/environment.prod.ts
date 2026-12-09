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
  msalScopes: ['api://da4a496c-657f-46b2-9146-aa9c84ea4517/PRHWebApi.Access'], // ['api://da4a496c-657f-46b2-9146-aa9c84ea4517/.default'],
  storageId: 'it_storage'
};
