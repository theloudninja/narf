import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';
import { MSAL_GUARD_CONFIG, MSAL_INSTANCE, MsalBroadcastService, MsalGuard, MsalGuardConfiguration, MsalService } from '@azure/msal-angular';
import { InteractionType, IPublicClientApplication, PublicClientApplication } from '@azure/msal-browser';
import { FoSecurity } from './service/FoSecurity';
import { environment as env } from '../environments/environment';

const msalGuardConfig: MsalGuardConfiguration = {
  interactionType: InteractionType.Redirect,
  authRequest: {
    scopes: env.msalConfig.SCOPES,
  },
  loginFailedRoute: env.msalConfig.REDIRECT_URI_AFTER_LOGIN,
};

export function MSALInstanceFactory(): IPublicClientApplication {
  return new PublicClientApplication({
    auth: {
      clientId: env.msalConfig.CLIENT_ID,
      authority: 'https://login.microsoftonline.com/' + env.msalConfig.TENANT_ID + '/',
      redirectUri: env.msalConfig.AUTH_URI,
    },
  });
}

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    {
      provide: MSAL_INSTANCE,
      useFactory: MSALInstanceFactory,
    },
    {
      provide: MSAL_GUARD_CONFIG,
      useValue: msalGuardConfig
    },
    MsalService,
    MsalBroadcastService,
    MsalGuard,
    FoSecurity
  ]
};
