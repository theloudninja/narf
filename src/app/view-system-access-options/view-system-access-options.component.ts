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
  selector: 'app-view-system-access-options',
  templateUrl: './view-system-access-options.component.html',
  styleUrls: ['./view-system-access-options.component.css'],
  imports: [CommonModule, RouterModule, MatInputModule, MatProgressSpinner, MatTooltip, MatDatepicker, MatDatepickerInput, MatDatepickerToggle, MatNativeDateModule, MatSelect, MatOption, MatFormField, MatFormFieldModule, MatRadioButton, MatRadioGroup, MatRadioModule, MatRippleHoverDirective, DialogGenericComponent, MatDialogContent, MatDialogActions, MatDialogClose, FormsModule, ReactiveFormsModule, MatSortHeader, MatHeaderCell, MatHeaderCellDef, MatHeaderRowDef, MatRowDef, MatHeaderRow, MatFooterRow, MatRow, MatCell, MatTable, MatExpansionPanel, MatExpansionPanelHeader, MatExpansionPanelContent, MatExpansionPanelTitle, MatRippleModule, MatColumnDef, MatCellDef, MatLabel, AutoTriggerDirective],
  standalone: true
})
export class ViewSystemAccessOptionsComponent extends NarfBaseComponent implements OnInit {
  _options: WritableSignal<any[]> = signal([]);
  _workingNewOption: any = {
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
  
    console.debug('getOptions()');
    this._narfService.getRaw(env.apiConfig.narfApiUri + 'narf/getsystemaccessoptions', this._httpOptions, callbackError).subscribe(resp => {
      console.debug(resp);
      this._options.set(resp);
    });
  }

  deleteOption(option: any) {
    var self = this;
    let record: any = {
      entityIdKey: 'systemAccessOptionId',
      systemAccessOptionId: option.systemAccessOptionId
    };
    let url: string = env.apiConfig.narfApiUri + 'narf/deletesystemaccessoption';

    let dialogConfirm = this._dialog.get('CONFIRM', null, 'Are you sure you wish to delete this system access option?');
    dialogConfirm.Ref.afterClosed().subscribe(result => {
      if(result) {
        self._narfService.postRaw(url, record, self.httpOptions, self.callbackApiError.bind(self)).subscribe(resp => {
          self._initData();
        }); 
      }
    });
  }

  addOption() {
    if(this._workingNewOption.displayName === '') {
      this._dialog.get('INFO', null, 'Please enter a display name to create a new system access option.');
      return;
    }

    let callbackError: Function = (err: any) => {
      console.debug(err);
      let dialogError = this._dialog.get('INFO', null, 'Whoops, we got an error:' +  err.message);
      dialogError.Ref.afterClosed().subscribe(result => {
        if(result) {
        }
      });
    };

    let dialogConfirm = this._dialog.get('CONFIRM', null, 'Are you sure you wish to add this option?');
    dialogConfirm.Ref.afterClosed().subscribe(result => {
      if(result) {
        let url: string = env.apiConfig.narfApiUri + 'narf/addsystemaccessoption?display_name=' + this._workingNewOption.displayName +'&sort=' + (this._options.length + 1) + '';
        this._narfService.getRaw(url, {}, callbackError).subscribe(resp => {
          this._initData();
          this._workingNewOption.displayName = '';
        });
      }
    });
  }

  updateOption(option: any, event: any): void {
    event.stopPropagation();

    let url: string = env.apiConfig.narfApiUri + 'narf/updatesystemaccessoption?system_access_option_id=' + option.systemAccessOptionId +'&sort=' + option.sort + '&display_name=' + encodeURIComponent(option.displayName) + '&state_status_code=' + option.stateStatusCode;

    let callbackError: Function = (err: any) => {
      console.debug(err);
      alert(err.error);
    };
  
    // console.debug('updateRegistration()');
    this._narfService.getRaw(url, this.httpOptions, this.callbackApiError.bind(this)).subscribe(resp => {
      this._initData();
    });
  }

}
