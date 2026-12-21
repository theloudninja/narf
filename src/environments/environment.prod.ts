export const environment = {
  production: true,
  enableDebugMode: false,

  appConfig: {
    fileDownloadUri: 'http://narf-files.local/',
  },

  msalConfig: {
    // GREGGREENE.NET
    // CLIENT_ID: 'c16abfc8-682b-4383-816c-0cad415c181c',
    // TENANT_ID: '9db98889-8817-49e9-bd10-362cf7fad45b',

    CLIENT_ID: '19be2724-d935-45c1-b30a-63fdf5688e05',
    TENANT_ID: '85d98756-8b50-419b-babb-6ef4526f2a3b',
    REDIRECT_URI: '/',
    REDIRECT_URI_AFTER_LOGOUT: '/',
    REDIRECT_URI_AFTER_LOGIN: '/dashboard/',
    ENDPOINT_URI: '/',
    AUTH_URI: '/auth/',
    AUTH_URI_USE_PORT: false,
    AUTH_URI_USE_HTTPS: true,
    API_CLIENT_ID: '/',
    API_CLIENT_ACCESS: 'user.read', // or your custom API scope
    SCOPES: ['openid', 'profile', 'offline_access', 'api://b0d71b77-7693-4fa3-aaa7-26c1a53c500b/KHRWebAPI.Access'] // ['api://guid-for-azure-api-registration/WebApi.Access'],
  },

  apiConfig: {
    narfUri: 'https://narfwebapi-e8bpb7g7b6a3a5du.westus2-01.azurewebsites.net/',
    narfApiUri: 'https://narfwebapi-e8bpb7g7b6a3a5du.westus2-01.azurewebsites.net/api/',
    narfAccountApiUri: 'https://narfwebapi-e8bpb7g7b6a3a5du.westus2-01.azurewebsites.net/api/account/',
    version: '2.0'
  },

  securityConfig: {
    adminGroup: {id: '9b3dc7c5-90e7-450b-a90d-db8cd1f3b566', name: 'Admin'},
    accessControl: {
      vendor: {
        read: "*",
        write: "*",
        create: "*",
        delete: "admin"
      },
      contact: {
        read: "*",
        write: "*",
        create: "*",
        delete: "admin"
      },
      document: {
        read: "*",
        write: "*",
        create: "*",
        delete: "admin"
      },
      riskAssessment: {
        read: "*",
        write: "admin",
        create: "admin",
        delete: "admin"
      },
      incident: {
        read: "*",
        write: "admin",
        create: "admin",
        delete: "admin"
      },
      department: {
        read: "admin",
        write: "admin",
        create: "admin",
        delete: "admin"
      }
    }
  },
  storageConfig: {
    storagePrefix: ['narf','setting'], // narf.setting.<settingName>...
    storageId: 'narf-storage'
  },
};