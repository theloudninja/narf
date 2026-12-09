import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SharedModule } from '../shared.module';

import { AdminComponent } from './admin.component';

import { AdminRoutingModule } from './admin-routing.module';
import { ViewAdminHomeComponent } from './view-admin-home/view-admin-home.component';
import { ViewSystemAccessOptionsComponent } from './view-system-access-options/view-system-access-options.component';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    AdminRoutingModule,
    SharedModule
  ],
  declarations: [
    AdminComponent,
    ViewAdminHomeComponent,

  ],
  providers: [
    
  ],
  entryComponents: [
    ViewAdminHomeComponent,
  ]
})
export class AdminModule {}
