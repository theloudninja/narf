import { APP_INITIALIZER, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { MatRippleHoverDirective } from './mat-ripple-hover.directive';
import { MatRipplePulseDirective } from './mat-ripple-pulse.directive';
import { DialogGenericComponent } from './dialog-generic/dialog-generic.component';

import { BadgeSavingComponent } from './badge-saving/badge-saving.component';
import { StageAnimationComponent } from './stage-animation/stage-animation.component';

import { AutoTriggerDirective } from './auto-trigger.directive';
import { ValidatorDirective } from './validator.directive';

import { ApiService } from './api.service';

// import { BrowserAnimationsModule } from '@angular/platform-browser/animations'

import { BaseService } from './base.service';

import { MatDialogModule } from '@angular/material/dialog';
import { MatSnackBarModule, MAT_SNACK_BAR_DEFAULT_OPTIONS } from '@angular/material/snack-bar';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatRadioModule } from '@angular/material/radio';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatIconModule } from '@angular/material/icon';
import { MatNativeDateModule, MatRippleModule } from '@angular/material/core';
import { MatSelectModule } from '@angular/material/select';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTableModule } from '@angular/material/table';
import { MatExpansionModule}  from '@angular/material/expansion';
import { MatListModule}  from '@angular/material/list';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatTreeModule } from '@angular/material/tree';
import { MatSortModule } from '@angular/material/sort';
import { ValueStreamDirective } from './value-stream.directive';

@NgModule({
  declarations: [
    MatRippleHoverDirective,
    MatRipplePulseDirective,
    DialogGenericComponent,
    AutoTriggerDirective,
    ValidatorDirective,
    ValueStreamDirective,
    BadgeSavingComponent,
    StageAnimationComponent
  ],
  providers: [
    BaseService,
    { provide: MAT_SNACK_BAR_DEFAULT_OPTIONS, useValue: { duration: 2500 } },
    ApiService,
  ],
  imports: [
    // BrowserAnimationsModule,
    FormsModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatSnackBarModule,
    MatFormFieldModule,
    MatButtonModule,
    MatInputModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatSlideToggleModule,
    MatCheckboxModule,
    MatRadioModule,
    MatCardModule,
    MatChipsModule,
    MatIconModule,
    MatSelectModule,
    MatProgressSpinnerModule,
    MatRippleModule,
    MatTableModule,
    MatExpansionModule,
    MatListModule,
    MatTooltipModule,
    MatTreeModule,
    MatSortModule,
    CommonModule,
  ],
  exports: [
    // BrowserAnimationsModule,
    FormsModule,
    ReactiveFormsModule,
    MatRippleHoverDirective,
    MatRipplePulseDirective,
    MatButtonModule,
    MatChipsModule,
    MatIconModule,
    MatDialogModule,
    MatSlideToggleModule,
    MatFormFieldModule,
    MatInputModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatCheckboxModule,
    MatRadioModule,
    MatCardModule,
    MatSelectModule,
    MatProgressSpinnerModule,
    MatRippleModule,
    MatTableModule,
    MatExpansionModule,
    MatListModule,
    MatTooltipModule,
    MatTreeModule,
    MatSortModule,
    DialogGenericComponent,
    AutoTriggerDirective,
    ValidatorDirective,
    ValueStreamDirective,
    BadgeSavingComponent,
    StageAnimationComponent
  ],
})
export class SharedModule { }
