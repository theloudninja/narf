import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LocationStrategy, PathLocationStrategy, HashLocationStrategy } from '@angular/common';
import { BrowserModule } from '@angular/platform-browser';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { SharedModule } from './shared.module';

import { ActivationStart, Router, ActivatedRoute } from '@angular/router';

import { AppRoutingModule } from './app-routing.module';
import { AdminRoutingModule } from './admin/admin-routing.module';

import { BasicAuthInterceptor, ErrorInterceptor } from './_auth';

import { AppComponent } from './app.component';
import { PageNotFoundComponent } from './page-not-found/page-not-found.component';
import { ViewLandingComponent } from './view-landing/view-landing.component';

import { HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http';
import { MsalModule, MsalService, MsalGuard, MsalInterceptor, MsalBroadcastService, MsalRedirectComponent } from "@azure/msal-angular";
import { PublicClientApplication, InteractionType, BrowserCacheLocation } from "@azure/msal-browser";

import { ViewAboutComponent } from './view-about/view-about.component';
import { ViewContactComponent } from './view-contact/view-contact.component';
import { ViewDashboardComponent } from './view-dashboard/view-dashboard.component';

import { ViewSystemAccessOptionsComponent } from './admin/view-system-access-options/view-system-access-options.component';

import { environment } from 'src/environments/environment';
import { NarfFormComponent } from './narf-form/narf-form.component';

@NgModule({
  declarations: [
    AppComponent,
    PageNotFoundComponent,
    ViewLandingComponent,
    ViewAboutComponent,
    ViewContactComponent,
    ViewDashboardComponent,
    ViewSystemAccessOptionsComponent,
    NarfFormComponent
  ],
  imports: [
    BrowserModule,
    FormsModule,
    ReactiveFormsModule,
    HttpClientModule,
    AppRoutingModule,
    AdminRoutingModule,
    CommonModule,
    BrowserAnimationsModule,
    SharedModule,
    // use the Azure portal to register your app and obtain a clientId (appId)!
    MsalModule.forRoot( new PublicClientApplication({ // MSAL Configuration
      auth: {
          clientId: "19be2724-d935-45c1-b30a-63fdf5688e05", // Application (client) ID from the app registration
          authority: "https://login.microsoftonline.com/85d98756-8b50-419b-babb-6ef4526f2a3b/",
          //redirectUri: "https://" + window.location.hostname + ":4200/",
          //postLogoutRedirectUri: 'https://' + window.location.hostname + ':4200/'
          redirectUri: window.location.protocol + '//' + window.location.hostname + (environment.authUrlUsePort == true ? ':' + window.location.port : '' ) + environment.authUrlPath,
          postLogoutRedirectUri: window.location.protocol + '//' + window.location.hostname + (environment.authUrlUsePort == true ? ':' + window.location.port : '' ) + '//'
      },
      cache: {
          cacheLocation : BrowserCacheLocation.LocalStorage,
          storeAuthStateInCookie: true, // set to true for IE 11
      },
      system: {
          loggerOptions: {
              loggerCallback: () => {},
              piiLoggingEnabled: false
          }
      }
      }), {
          interactionType: InteractionType.Redirect, // MSAL Guard Configuration
      }, {
          interactionType: InteractionType.Redirect, // MSAL Interceptor Configuration
          protectedResourceMap: new Map([
            ['https://graph.microsoft.com/v1.0/me', ['user.read']],
            //['https://' + window.location.hostname + ':4200/users/*', ['customscope.read']], // api.myapplication.com
            // ['https://' + window.location.hostname + '/auth/', null],
            ['https://' + window.location.hostname + (environment.authUrlUsePort == true ? ':' + window.location.port : '' ) + environment.authUrlPath, null],
            //['https://' + window.location.hostname + ':4200/', null]ll]
        ])
      })
  ],
  exports: [
    FormsModule,
    ReactiveFormsModule,
  ],
  providers: [
    // { provide: HTTP_INTERCEPTORS, useClass: BasicAuthInterceptor, multi: true },
    { provide: HTTP_INTERCEPTORS, useClass: MsalInterceptor, multi: true },
    MsalService,
        MsalGuard,
        MsalBroadcastService
    // {
    //   provide: LocationStrategy,
    //   useClass: PathLocationStrategy
    // }
  ],
  bootstrap: [AppComponent, MsalRedirectComponent]
})
export class AppModule {
  constructor(router: Router, route: ActivatedRoute) {

    // DEBUG

    // console.log('router.config:');
    // console.log(router.config);

    // router.events.pipe().subscribe(event => {
    //   if(event instanceof ActivationStart) {
    //     console.log('(AppModule) router events:');
    //     console.log(event);
    //   }
    // });

    // Use a custom replacer to display function names in the route configs
    // const replacer = (key, value) => (typeof value === 'function') ? value.name : value;

    // console.log('Routes: ', JSON.stringify(router.config, replacer, 2));
  }
}
