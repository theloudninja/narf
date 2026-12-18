import { Routes } from '@angular/router';
import { ViewLandingComponent } from './view-landing/view-landing.component';
import { ViewDashboardComponent } from './view-dashboard/view-dashboard.component';
import { ViewSystemAccessOptionsComponent } from './view-system-access-options/view-system-access-options.component';
import { ViewDepartmentsComponent } from './view-departments/view-departments.component';
import { NarfFormComponent } from './narf-form/narf-form.component';
import { MsalGuard } from '@azure/msal-angular';

export const routes: Routes = [
    // { path: 'home', component: HomeDashboard, data: { viewTemplate: ('template_interior'), usePageTransitions: true }, canActivate: [MsalGuard] },
    // { path: 'log-in', component: VmsLogIn, data: { viewTemplate: ('template_interior'), usePageTransitions: true } },
    { path: 'access-request', component: NarfFormComponent, data: { viewTemplate: ('template_interior') }, canActivate: [MsalGuard] }, 
    { path: 'dashboard', component: ViewDashboardComponent, data: { viewTemplate: ('template_interior') }, canActivate: [MsalGuard] },
    { path: 'system-access-options', component: ViewSystemAccessOptionsComponent, data: { viewTemplate: ('template_interior') }, canActivate: [MsalGuard] }, 
    { path: 'departments', component: ViewDepartmentsComponent, data: { viewTemplate: ('template_interior') }, canActivate: [MsalGuard] },
    { path: 'departments/:systemAccessOptionId', component: ViewDepartmentsComponent, data: { viewTemplate: ('template_interior') }, canActivate: [MsalGuard] },
    { path: '', component: ViewLandingComponent, data: { viewTemplate: 'template_landing' }, pathMatch: 'full' },
    { path: '**', component: ViewLandingComponent, data: { viewTemplate: 'template_landing' }, pathMatch: 'full' }
];
