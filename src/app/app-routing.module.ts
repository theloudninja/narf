import { NgModule } from '@angular/core';
import { RouterModule, Routes, Route } from '@angular/router';

import { AppComponent } from './app.component';
import { PageNotFoundComponent } from './page-not-found/page-not-found.component';

import { AdminComponent } from './admin/admin.component';
import { ViewLandingComponent } from './view-landing/view-landing.component';
import { ViewAboutComponent } from './view-about/view-about.component';
import { ViewContactComponent } from './view-contact/view-contact.component';
import { ViewDashboardComponent } from './view-dashboard/view-dashboard.component';

import { NarfFormComponent } from './narf-form/narf-form.component';

import { MsalGuard } from '@azure/msal-angular';

const appRoutes: Routes = [
  {
    path: 'admin',
    loadChildren: () => import('./admin/admin.module').then(m => m.AdminModule),
    // canLoad: [authGuard]
    data: { viewTemplate: 'template_admin_interior' },
    canActivate: [MsalGuard] 
  },
  { path: 'about', component: ViewAboutComponent, data: { viewTemplate: ('template_interior') }, canActivate: [MsalGuard] },
  { path: 'contact', component: ViewContactComponent, data: { viewTemplate: ('template_interior') }, canActivate: [MsalGuard] },
  { path: 'access-request', component: NarfFormComponent, data: { viewTemplate: ('template_interior') }, canActivate: [MsalGuard] }, 
  { path: 'dashboard', component: ViewDashboardComponent, data: { viewTemplate: ('template_interior') }, canActivate: [MsalGuard] },
  { path: '', component: ViewLandingComponent, data: { viewTemplate: 'template_landing' }, pathMatch: 'full' },
  { path: '**', component: ViewLandingComponent, data: { viewTemplate: 'template_landing' }, pathMatch: 'full' }
];

@NgModule({
  imports: [RouterModule.forRoot(appRoutes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
