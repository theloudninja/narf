import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { AdminComponent } from './admin.component';
import { ViewAdminHomeComponent } from './view-admin-home/view-admin-home.component';
import { ViewSystemAccessOptionsComponent } from './view-system-access-options/view-system-access-options.component';

import { MsalGuard } from '@azure/msal-angular';

const adminRoutes: Routes = [
  {
    path: '',
    component: ViewAdminHomeComponent,
    pathMatch: 'full'
  },
  { path: 'system-access-options', component: ViewSystemAccessOptionsComponent, data: { viewTemplate: ('template_admin') }, canActivate: [MsalGuard] }, 
];

@NgModule({
  imports: [
    RouterModule.forChild(adminRoutes)
  ],
  exports: [
    RouterModule
  ]
})
export class AdminRoutingModule { }


/*
Copyright Google LLC. All Rights Reserved.
Use of this source code is governed by an MIT-style license that
can be found in the LICENSE file at https://angular.io/license
*/
