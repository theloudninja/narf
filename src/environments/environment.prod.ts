export const environment = {
  production: true,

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
