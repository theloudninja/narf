import { signal, WritableSignal, Component, ViewChild, OnInit, NgZone, Renderer2 } from '@angular/core';
import { HttpHeaders } from '@angular/common/http';
import { environment as env } from '../../environments/environment';
import { NarfBaseComponent } from '../narf-base-component';
import { EntityQueryInfo } from '../entity';
import { AuthenticationService } from '../auth';
import { NarfService } from '../service/narf.service';
import { FormBuilder, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AutoTriggerDirective } from '../auto-trigger.directive';
import { CommonModule } from '@angular/common';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinner } from '@angular/material/progress-spinner';
import { MatTooltip } from '@angular/material/tooltip';
import { MatDatepicker, MatDatepickerInput, MatDatepickerToggle } from '@angular/material/datepicker';
import { MatNativeDateModule, MatOption, MatRippleModule } from '@angular/material/core';
import { MatFormField, MatSelect } from '@angular/material/select';
import { MatFormFieldModule, MatLabel } from '@angular/material/form-field';
import { MatRadioButton, MatRadioGroup, MatRadioModule } from '@angular/material/radio';
import { MatRippleHoverDirective } from '../mat-ripple-hover.directive';
import { DialogGenericComponent } from '../dialog-generic/dialog-generic.component';
import { MatDialogActions, MatDialogClose, MatDialogContent } from '@angular/material/dialog';
import { MatSortHeader } from '@angular/material/sort';
import { MatCell, MatCellDef, MatColumnDef, MatFooterRow, MatHeaderCell, MatHeaderCellDef, MatHeaderRow, MatHeaderRowDef, MatRow, MatRowDef, MatTable } from '@angular/material/table';
import { MatExpansionPanel, MatExpansionPanelContent, MatExpansionPanelHeader, MatExpansionPanelTitle } from '@angular/material/expansion';
import { Util } from '../Util';


@Component({
  selector: 'app-view-departments',
  templateUrl: './view-departments.component.html',
  styleUrls: ['./view-departments.component.css'],
   imports: [CommonModule, RouterModule, MatInputModule, MatProgressSpinner, MatTooltip, MatDatepicker, MatDatepickerInput, MatDatepickerToggle, MatNativeDateModule, MatSelect, MatOption, MatFormField, MatFormFieldModule, MatRadioButton, MatRadioGroup, MatRadioModule, MatRippleHoverDirective, DialogGenericComponent, MatDialogContent, MatDialogActions, MatDialogClose, FormsModule, ReactiveFormsModule, MatSortHeader, MatHeaderCell, MatHeaderCellDef, MatHeaderRowDef, MatRowDef, MatHeaderRow, MatFooterRow, MatRow, MatCell, MatTable, MatExpansionPanel, MatExpansionPanelHeader, MatExpansionPanelContent, MatExpansionPanelTitle, MatRippleModule, MatColumnDef, MatCellDef, MatLabel, AutoTriggerDirective],
})
export class ViewDepartmentsComponent extends NarfBaseComponent implements OnInit {

_systemAccessOptionId: string = '';
_departmentsCurrent: WritableSignal<any[]> = signal([]);
_departmentsAll: WritableSignal<any[]> = signal([]);
_systemAccessOptionName: WritableSignal<any[]> = signal([]);
_workingNewDepartment: any = {
  displayName: ''
}

public _Util = Util;


   constructor (
      protected formBuilder: FormBuilder,
      protected route: ActivatedRoute,
      private zone: NgZone,
      protected override _router: Router,
      protected override _renderer: Renderer2,
      protected _snackbar: MatSnackBar,
      protected override _narfService: NarfService,
      protected _authenticationService: AuthenticationService
  ) {
    super(new EntityQueryInfo('', {}), _router, _renderer, _snackbar, _narfService);
  }
  
  override ngOnInit(): void {
    super.ngOnInit();
    this._initData();
  }

  _initData(): void {
    let callbackError: Function = (err: any) => {
      console.debug(err);
      alert(err.error);
    };
  
    this._systemAccessOptionId = window.location.pathname.split('/').pop() || '';

    console.debug('getdepartment');
    this._narfService.getRaw(env.apiConfig.narfApiUri + 'narf/getdepartment', this.httpOptions, callbackError).subscribe(resp => {
      console.debug(resp);
      this._departmentsAll.set(resp);
    });

    console.debug('getdepartmentsystemaccessoptions');

    this._narfService.getRaw(env.apiConfig.narfApiUri + 'narf/getdepartmentsystemaccessoptions?system_access_option_id=' + this._systemAccessOptionId, this.httpOptions, callbackError).subscribe(resp => {
      this._departmentsCurrent.set(resp);

      if(!Util.isEmptyResultset(resp)) {
        this._systemAccessOptionName.set(resp[0].systemAccessOptionDisplayName);
      }
    });
  }

  deleteOption(option: any) {
    var self = this;
    let record: any = {
      entityIdKey: 'departmentSystemAccessOptionId',
      departmentSystemAccessOptionId: option.departmentSystemAccessOptionId
    };
    let url: string = env.apiConfig.narfApiUri + 'narf/deletedepartmentsystemaccessoption';

    let dialogConfirm = this._dialog.get('CONFIRM', null, 'Are you sure you wish to delete this department?');
    dialogConfirm.Ref.afterClosed().subscribe(result => {
      if(result) {
        self._narfService.postRaw(url, record, self.httpOptions, self.callbackApiError.bind(self)).subscribe(resp => {
          self._initData();
        }); 
      }
    });
  }

  addSystemAccessOptionDepartment() {
    var self = this;

    let url: string = env.apiConfig.narfApiUri + 'narf/adddepartmentsystemaccessoption';
        let record: any = {
          systemAccessOptionId: this._systemAccessOptionId,
          departmentId: this._workingNewDepartment.departmentId,
        };

        this._narfService.postRaw(url, record, self.httpOptions, self.callbackApiError.bind(self)).subscribe(resp => {
          self._initData();
        });

    // let dialogConfirm = this._dialog.get('CONFIRM', null, 'Are you sure you wish to add this department?');
    // dialogConfirm.Ref.afterClosed().subscribe(result => {
    //   if(result) {
        
    //   }
    // });
  }

  updateOption(option: any, event: any): void {
    event.stopPropagation();

    let url: string = env.apiConfig.narfApiUri + 'narf/updatedepartmentsystemaccessoption',
    record: any = {
      entityIdKey: 'departmentSystemAccessOptionId',
      departmentSystemAccessOptionId: option.departmentSystemAccessOptionId,
      sort: option.sort
    };

    this._narfService.postRaw(url, record, this.callbackApiError.bind(this)).subscribe(resp => {
      this._initData();
    });
  }
}
