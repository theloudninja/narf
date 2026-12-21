import { signal, WritableSignal, Component, Output, Input, Query, QueryList, OnInit, OnDestroy, AfterViewInit, EventEmitter, ElementRef, TemplateRef, Renderer2, ViewChild, ViewChildren } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NgZone } from '@angular/core';

import { FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';

import { catchError, map, tap, finalize } from 'rxjs/operators';
import { Observable, Subscription, of, pipe } from 'rxjs';
import { HttpClient, HttpHeaders, HttpParams, HttpErrorResponse, HttpEventType } from '@angular/common/http';
import { Router, ActivatedRoute, ActivationStart, UrlSerializer, RouterModule } from '@angular/router';

import { MatSnackBar } from '@angular/material/snack-bar';
import { MatChipEditedEvent, MatChipGrid, MatChipInputEvent, MatChipListbox, MatChipsModule } from '@angular/material/chips';

import { EntityQueryInfo } from '../entity';

import { MatProgressSpinner } from '@angular/material/progress-spinner';
import { MatRadioGroup, MatRadioButton } from '@angular/material/radio';
import { MatDialog, MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { COMMA, ENTER, SPACE } from '@angular/cdk/keycodes';

import { DialogGenericComponent, DialogInstance } from '../dialog-generic/dialog-generic.component';
import { BadgeSavingComponent } from '../badge-saving/badge-saving.component';

import { Uuid, Util, Device } from '../Util';

import { environment } from '../../environments/environment';
import { MatSelect } from '@angular/material/select';
import { MatOption } from '@angular/material/core';
import { MatFormField } from '@angular/material/form-field';
import { MatLabel } from '@angular/material/form-field';
import { MatTooltip } from '@angular/material/tooltip';
import { MatRadioModule } from '@angular/material/radio';
import { MatCheckbox } from '@angular/material/checkbox';
import { MatDatepicker, MatDatepickerInput, MatDatepickerToggle } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatDialogContent, MatDialogActions, MatDialogClose } from '@angular/material/dialog';
import { MatHeaderCell, MatHeaderCellDef, MatHeaderRowDef, MatRowDef, MatHeaderRow, MatFooterRow, MatRow, MatCell, MatTable, MatColumnDef, MatCellDef } from '@angular/material/table';
import { MatSortHeader } from '@angular/material/sort';
import { MatExpansionPanel, MatExpansionPanelHeader, MatExpansionPanelContent, MatExpansionPanelTitle } from '@angular/material/expansion';
import { MatCalendarCellClassFunction, MatDatepickerModule } from '@angular/material/datepicker';
import { MatRippleModule } from '@angular/material/core';

import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { NarfBaseComponent } from '../narf-base-component';
import { NarfService } from '../service/narf.service';
import { AuthenticationService } from '../auth';

import { NarfFxStageComponent } from '../narf-fx-stage/narf-fx-stage.component';

import { AutoTriggerDirective } from '../auto-trigger.directive';
import { MatRippleHoverDirective } from '../mat-ripple-hover.directive';

const today = new Date();
const month = today.getMonth();
const year = today.getFullYear();

export class FormState {
  mode: WritableSignal<string> = signal('');
  modeIntent: string = '';
  changeNameVisible: boolean = false;
  stateStatus:  WritableSignal<string>  = signal('UNKNOWN');
  pendingCount: number = 0;
};

@Component({
  selector: 'app-narf-form',
   imports: [CommonModule, RouterModule, NarfFxStageComponent, MatInputModule, MatProgressSpinner, MatTooltip, MatDatepicker, MatDatepickerInput, MatDatepickerToggle, MatNativeDateModule, MatSelect, MatOption, MatFormField, MatFormFieldModule, MatRadioButton, MatCheckbox, MatRadioGroup, MatRadioModule, MatRippleHoverDirective, DialogGenericComponent, MatDialogContent, MatDialogActions, MatDialogClose, FormsModule, ReactiveFormsModule, MatSortHeader, MatHeaderCell, MatHeaderCellDef, MatHeaderRowDef, MatRowDef, MatHeaderRow, MatFooterRow, MatRow, MatCell, MatTable, MatExpansionPanel, MatExpansionPanelHeader, MatExpansionPanelContent, MatExpansionPanelTitle, MatRippleModule, MatColumnDef, MatCellDef, MatLabel, AutoTriggerDirective],
  templateUrl: './narf-form.component.html',
  styleUrls: ['./narf-form.component.css']
})
export class NarfFormComponent extends NarfBaseComponent implements OnInit, OnDestroy, AfterViewInit {

  onNewAccessRecordSubscription: Subscription;
  onSelectAccessRecordSubscription: Subscription;
  onSelectTeamMemberSubscription: Subscription;
  onBeforeLoadAccessRecordSubscription: Subscription;
  onLoadAccessRecordSubscription: Subscription;
  onAfterLoadAccessRecordSubscription: Subscription;
  onBeforeLoadAccessRequestSubscription: Subscription;
  onLoadAccessRequestSubscription: Subscription;
  onAfterLoadAccessRequestSubscription: Subscription;
  onChangeFormModeSubscription: Subscription;
  onChangeCompanySubscription: Subscription;

  // events - document
  @Output() onCreateRequest: EventEmitter<any> = new EventEmitter<any>();
  @Output() onUpdateRecord: EventEmitter<any> = new EventEmitter<any>();
  @Output() onEditDocument: EventEmitter<any> = new EventEmitter<any>();
  @Output() onDeleteDocument: EventEmitter<any> = new EventEmitter<any>();
  @Output() onBeforeLoadAccessRecord: EventEmitter<any> = new EventEmitter<any>();
  @Output() onLoadAccessRecord: EventEmitter<any> = new EventEmitter<any>();
  @Output() onAfterLoadAccessRecord: EventEmitter<any> = new EventEmitter<any>();
  @Output() onBeforeLoadAccessRequest: EventEmitter<any> = new EventEmitter<any>();
  @Output() onLoadAccessRequest: EventEmitter<any> = new EventEmitter<any>();
  @Output() onAfterLoadAccessRequest: EventEmitter<any> = new EventEmitter<any>();
  @Output() onChangeFormMode: EventEmitter<any> = new EventEmitter<any>();
  @Output() onChangeCompany: EventEmitter<any> = new EventEmitter<any>();
  @Output() onNewAccessRecord: EventEmitter<any> = new EventEmitter<any>();
  @Output() onSelectAccessRecord: EventEmitter<any> = new EventEmitter<any>();
  @Output() onSelectTeamMember: EventEmitter<any> = new EventEmitter<any>();

  @ViewChild(BadgeSavingComponent, {static: true}) badgeSaving!: BadgeSavingComponent;

  @ViewChild('formContainer', {static: true}) formContainer!: ElementRef;

  @ViewChild('dialogTemplateTeamMemberSearch', {static: true}) dialogTemplateTeamMemberSearch!: TemplateRef<any>;
  @ViewChild('dialogTemplateAccessRecordSearch', {static: true}) dialogTemplateAccessRecordSearch!: TemplateRef<any>;
  @ViewChild('animModalCloud', {static: true}) animModalCloud!: ElementRef;

  @ViewChild(MatRadioGroup, { static: false }) emailAddressDomainRadioGroup!: MatRadioGroup;

  @ViewChild('fxStageCompleteYay', {static: true}) fxStageCompleteYay!: NarfFxStageComponent;

  dateClass: MatCalendarCellClassFunction<Date> = (cellDate, view) => {
    // Only highligh dates inside the month view.
    if (view === 'month') {
      const date = cellDate.getDate();

      // Highlight the 1st and 20th day of each month.
      return date === 1 || date === 20 ? 'example-custom-date-class' : '';
    }

    return '';
  };

  public _Util = Util;

  _dateNow: Date = new Date(Date.now());

  _dateInfo: any = {
    now: (this._dateNow.getMonth() + 1) + '/' + this._dateNow.getDate() + '/' + this._dateNow.getFullYear(),
    year: new Date().getFullYear().toString(),
    date: new Date()
  };

  _dialogInstanceTeamMember!: DialogInstance;
  _dialogInstanceAccessRecord!: DialogInstance;

  _stateStatuses: any = {
      'PENDING': { displayName: 'Pending', value: 'PENDING', backgroundColor: '#faf3ea', backgroundColorClass: 'bg-orange-lighter' }, 
      'ACTIVE': { displayName: 'Active', value: 'ACTIVE', backgroundColor: '#eafaf2', backgroundColorClass: 'bg-green-lighter' } 
  };

  _searches: any = {
    teamMembers: {
      stateStatus: '',
      keywords: '',
      onKeywordChanged: (event: any) => {
        console.debug(event);
        this.getTeamMemberAccessRecords({ keywords: this._searches.teamMembers.keywords }).subscribe(result => {
          this._searches.teamMembers.results = result;
        });
      },
      results: []
    },
    accessRecords: {
      stateStatus: '',
      keywords: '',
      onKeywordChanged: (event: any) => {
        console.debug(event);
        this.getAccessRecords({ keywords: this._searches.accessRecords.keywords }).subscribe(result => {
          this._searches.accessRecords.results = result;
        });
      },
      onStateStatusChanged: (event: any) => {
        console.debug(event);
        this.getAccessRecords({ keywords: this._searches.accessRecords.keywords, state_status: this._searches.accessRecords.stateStatus }).subscribe(result => {
          this._searches.accessRecords.results = result;
        });
      },
      results: []
    }
  };

  _searchTeamMembersResults: WritableSignal<any[]> = signal([]);
  _searchAccessRecordsResults: WritableSignal<any[]> = signal([]);

  _systemAccessOptions: WritableSignal<any> = signal({});
  
  // _emailDomainOptions: any = {
  //   'princehawaii.com': { id: 'princehawaii.com', displayName: '@princehawaii.com' },
  //   'princewaikiki.com': { id: 'princewaikiki.com', displayName: '@princewaikiki.com' },
  //   'westinhapunabeach.com': { id: 'westinhapunabeach.com', displayName: '@westinhapunabeach.com' },
  //   'maunakeabeachhotel.com': { id: 'maunakeabeachhotel.com', displayName: '@maunakeabeachhotel.com' },
  //   'maunakearesort.net': { id: 'maunakearesort.net', displayName: '@maunakearesort.net' }
  // };

  // _emailDomainOptions: any = {
  //   'financefactors.com': { id: 'financefactors.com', displayName: '@financefactors.com' },
  //   'financefactors-insurance.com': { id: 'financefactors-insurance.com', displayName: '@financefactors-insurance.com' },
  //   'financefactors-enterprise.com': { id: 'financefactors-enterprise.com', displayName: '@financefactors-enterprise.com' },
  //   'waipono.com': { id: 'waipono.com', displayName: '@waipono.com' }
  // };

  _emailDomainOptions: any = {
    'kahalaresort.com': { id: 'kahalaresort.com', displayName: '@kahalaresort.com' }
  };

  _companies: any = {
    KRH: { id: '0D5496C0-7B1D-439F-9C76-F952C8472057', code: 'KRH', logoFilename: 'logo-khr.png' }
  };

  // _companies: any = {
  //   FFL: { id: '981f9469-262d-11ed-9a47-02004c4f4f50', code: 'FFL', logoFilename: 'logo-ffl.svg' },
  //   FIL: { id: 'ac2938a9-262d-11ed-9a47-02004c4f4f50', code: 'FIL', logoFilename: 'logo-fil.svg' },
  //   FE: { id: 'bfcca217-262d-11ed-9a47-02004c4f4f50', code: 'FE', logoFilename: 'logo-fe.svg' },
  //   WIC: { id: 'df0113dd-262d-11ed-9a47-02004c4f4f50', code: 'WIC', logoFilename: 'logo-wic.svg' }
  // };

  // _companies: any = {
  //   PRH: { id: '981f9469-262d-11ed-9a47-02004c4f4f50', code: 'PRH', logoFilename: 'logo-prh.svg' },
  //   PW: { id: 'ac2938a9-262d-11ed-9a47-02004c4f4f50', code: 'PW', logoFilename: 'logo-pw.svg' },
  //   WHBR: { id: 'bfcca217-262d-11ed-9a47-02004c4f4f50', code: 'WHBR', logoFilename: 'logo-whbr.svg' },
  //   MKBH: { id: 'df0113dd-262d-11ed-9a47-02004c4f4f50', code: 'MKBH', logoFilename: 'logo-mkbh.svg' },
  //   MKRS: { id: '1570091d-262e-11ed-9a47-02004c4f4f50', code: 'MKRS', logoFilename: 'logo-mkrs.svg' }
  // };

  _requestTypes: any = {
    NEW: { code: 'NEW', color: 'green-light', backgroundColor: 'bg-green', backgroundColorStyle: '#00a65144'},
    CHANGE: { code: 'CHANGE', color: 'blue-light', backgroundColor: 'bg-blue', backgroundColorStyle: '#4e7dd344' },
    DELETE: { code: 'DELETE', color: 'red-light', backgroundColor: 'bg-red', backgroundColorStyle: '#ff000044' }
  };

  _fieldInfo: any = {
    recordType: { name: 'recordType', displayName: 'Record Type', required: false, requiredFormat: false, regEx: '' },
    companyCode: { name: 'companyCode', displayName: 'Company (pick a company property)', required: true, requiredFormat: false, regEx: '' },
    systemAccessOptions: { name: 'systemAccessOptions', displayName: 'System Access Options', required: false, requiredFormat: false, regEx: '' },
    accessRequests: { name: 'accessRequests', displayName: 'Access Requests', required: false, requiredFormat: false, regEx: '' },
    accessRequestTypeCode: { name: 'accessRequestTypeCode', displayName: 'Request Type', required: true, requiredFormat: false, regEx: '' },
    stateStatusCode: { name: 'stateStatusCode', displayName: 'State Status Code', required: false, requiredFormat: false, regEx: '' },
    startEffectiveDate: { name: 'startEffectiveDate', displayName: 'Effective Date', required: true, requiredFormat: false, regEx: '' },
    copyAccessRecordFromId: { name: 'copyAccessRecordFromId', displayName: 'Copy Record From ID', required: false, requiredFormat: false, regEx: '' },
    copyAccessRecordFromName: { name: 'copyAccessRecordFromName', displayName: 'Copy Record From', required: false, requiredFormat: false, regEx: '' },
    assigneeFirstName: { name: 'assigneeFirstName', displayName: 'Team Member First Name', required: true, requiredFormat: false, regEx: '' },
    assigneeMiddleName: { name: 'assigneeMiddleName', displayName: 'Team Member Middle Name', required: false, requiredFormat: false, regEx: '' },
    assigneeLastName: { name: 'assigneeLastName', displayName: 'Team Member Last Name', required: true, requiredFormat: false, regEx: '' },
    assigneeFirstNameOriginal: { name: 'assigneeFirstNameOriginal', displayName: 'Team Member First Name Original', required: false, requiredFormat: false, regEx: '' },
    assigneeMiddleNameOriginal: { name: 'assigneeMiddleNameOriginal', displayName: 'Team Member Middle Name Original', required: false, requiredFormat: false, regEx: '' },
    assigneeLastNameOriginal: { name: 'assigneeLastNameOriginal', displayName: 'Team Member Last Name Original', required: false, requiredFormat: false, regEx: '' },
    assigneeFirstNameNew: { name: 'assigneeFirstNameNew', displayName: 'Team Member First Name (New)', required: false, requiredFormat: false, regEx: '' },
    assigneeMiddleNameNew: { name: 'assigneeMiddleNameNew', displayName: 'Team Member Middle Name (New)', required: false, requiredFormat: false, regEx: '' },
    assigneeLastNameNew: { name: 'assigneeLastNameNew', displayName: 'Team Member Last Name (New)', required: false, requiredFormat: false, regEx: '' },
    assigneeDepartmentId: { name: 'assigneeDepartmentId', displayName: 'Department', required: true, requiredFormat: false, regEx: '' },
    assigneeDepartment: { name: 'assigneeDepartment', displayName: 'Department (name)', required: false, requiredFormat: false, regEx: '' },
    assigneePosition: { name: 'assigneePosition', displayName: 'Position', required: true, requiredFormat: false, regEx: '' },
    emailAddressDomain: { name: 'emailAddressDomain', displayName: 'Email Address @', required: false, requiredFormat: false, regEx: '' },
    emailAddressForward: { name: 'emailAddressForward', displayName: 'Email Address Forward', required: false, requiredFormat: false, regEx: '' },
    emailGroupMembership: { name: 'emailGroupMembership', displayName: 'Email Group Membership', required: false, requiredFormat: false, regEx: '' },
    sharePointFolders: { name: 'sharePointFolders', displayName: 'SharePoint Folders', required: false, requiredFormat: false, regEx: '' },
    voiceMailSetupTypeCode: { name: 'voiceMailSetupTypeCode', displayName: 'Voicemail Type', required: false, requiredFormat: false, regEx: '' },
    phoneExtensionNumber: { name: 'phoneExtensionNumber', displayName: 'Phone Extension #', required: false, requiredFormat: false, regEx: '' },
    phoneDisplayName: { name: 'phoneDisplayName', displayName: 'Phone Display Name', required: false, requiredFormat: false, regEx: '' },
    assignerId: { name: 'assignerId', displayName: 'Team Leader ID', required: false, requiredFormat: false, regEx: '' },
    assignerFirstName: { name: 'assignerFirstName', displayName: 'Team Leader First Name', required: false, requiredFormat: false, regEx: '' },
    assignerMiddleName: { name: 'assignerMiddleName', displayName: 'Team Leader Middle Name', required: false, requiredFormat: false, regEx: '' },
    assignerLastName: { name: 'assignerLastName', displayName: 'Team Leader Last Name', required: false, requiredFormat: false, regEx: '' },
    assignerDepartment: { name: 'assignerDepartment', displayName: 'Team Leader Department', required: false, requiredFormat: false, regEx: '' },
    assignerPosition: { name: 'assignerPosition', displayName: 'Team Leader Position', required: false, requiredFormat: false, regEx: '' },
    authorizerFirstName: { name: 'authorizerFirstName', displayName: 'Authorizer First Name', required: false, requiredFormat: false, regEx: '' },
    authorizerMiddleName: { name: 'authorizerMiddleName', displayName: 'Authorizer Middle Name', required: false, requiredFormat: false, regEx: '' },
    authorizerLastName: { name: 'authorizerLastName', displayName: 'Authorizer Last Name', required: false, requiredFormat: false, regEx: '' },
    authorizerDepartment: { name: 'authorizerDepartment', displayName: 'Authorizer Department', required: false, requiredFormat: false, regEx: '' },
    authorizerPosition: { name: 'authorizerPosition', displayName: 'Authorizer Position', required: false, requiredFormat: false, regEx: '' },
    additionalRequests: { name: 'additionalRequests', displayName: 'Additional Requests', required: false, requiredFormat: false, regEx: '' },
  };

  _loadedRecord: any = {};

  _workingRecord: any = {
    accessRecordId: '',
    recordType: '',
    companyCode: '',
    systemAccessOptions: signal({}),
    accessRequests: {},
    accessRequestTypeCode: '',
    stateStatusCode: '',
    startEffectiveDate: new Date(),
    copyAccessRecordFromId: '',
    copyAccessRecordFromName: '',
    assigneeFirstName: '',
    assigneeMiddleName: '',
    assigneeLastName: '',
    assigneeFirstNameOriginal: '',
    assigneeMiddleNameOriginal: '',
    assigneeLastNameOriginal: '',
    assigneeFirstNameNew: '',
    assigneeMiddleNameNew: '',
    assigneeLastNameNew: '',
    assigneeDepartmentId: '',
    assigneeDepartment: '',
    assigneePosition: '',
    emailAddressDomain: '',
    emailAddressForward: '',
    emailGroupMembership: '',
    sharePointFolders: '',
    voiceMailSetupTypeCode: '',
    phoneExtensionNumber: '',
    phoneDisplayName: '',
    assignerId: '',
    assignerFirstName: '',
    assignerMiddleName: '',
    assignerLastName: '',
    assignerDepartment: '',
    assignerPosition: '',
    authorizerFirstName: '',
    authorizerMiddleName: '',
    authorizerLastName: '',
    authorizerDepartment: '',
    authorizerPosition: '',
    additionalRequests: '',

    hasSystemAccessOption: (option: any): boolean => {
      // for(let m in this._workingRecord.systemAccessOptions) {
      //   if(this._workingRecord.systemAccessOptions[m].systemAccessOptionId == option.systemAccessOptionId) {
      //     return true;
      //   }
      // }
      // return false;
      return option.systemAccessOptionId in this._workingRecord.systemAccessOptions;
    },
    onDepartmentChanged: (event:any): void => {
      var self = this;

      this.form.stateStatus.set('LOADING');

      this.getSystemAccessOptions({ department_id: this._workingRecord.assigneeDepartmentId, state_status_code: 'ACTIVE' }).subscribe(result => {

        // DEBUG
        // alert(result.length);

        let options = self._workingRecord.systemAccessOptions();
        for(let m in options) {
          let option = options[m];
          option['visible'] = true;
          option['checked'] = false;
        }

        result.forEach((option: any) => {
          if(option.systemAccessOptionId in options) {
            options[option.systemAccessOptionId]['visible'] = true;
            options[option.systemAccessOptionId]['checked'] = true;
          }
        });

        this.form.stateStatus.set('READY');
      });

      console.debug('onDepartmentChanged:');
      console.debug(self._workingRecord.systemAccessOptions());
    }
  }

  form: FormState = new FormState();

  objectId: string = '';
  objectSlug: string = '';
  objectType: string = '';
  
  editor: boolean = false;
  editable: boolean = false;
  isSearch: boolean = false;
  nextTicked: boolean = false; 	// Needed for conditional redering of HTML with directives (after a nextTick).
  // Directives can't use custom methods [via a plugin] on the Vue object otherwise.
  resultsFinalized: boolean = false;

  constructor(
    private _el: ElementRef,
    protected formBuilder: FormBuilder,
    protected route: ActivatedRoute,
    private zone: NgZone,
    protected override _router: Router,
    protected override _renderer: Renderer2,
    protected _snackbar: MatSnackBar,
    protected override _narfService: NarfService,
    protected _authenticationService: AuthenticationService,
    protected _urlSerializer: UrlSerializer
  ) {
    super(new EntityQueryInfo('', {}), _router, _renderer, _snackbar, _narfService);

    // Object.assign(this.form, this.formDefault);

    this.onNewAccessRecordSubscription = this.onNewAccessRecord.subscribe(() => {
      this.form.stateStatus.set('LOADING');
      this._resetForm();
      this._setFormMode('REQUEST_CREATE');
      this._workingRecord.accessRequestTypeCode = 'NEW';
      this._workingRecord.companyCode = 'KRH';
      this.form.stateStatus.set('READY');
    });

    
    this.onSelectAccessRecordSubscription = this.onSelectAccessRecord.subscribe((record: any) => {
      this.form.stateStatus.set('LOADING');
      this._resetForm();
      this._setFormMode(this.form.modeIntent);
    });


    this.onSelectTeamMemberSubscription = this.onSelectTeamMember.subscribe((record: any) => {
      this.form.stateStatus.set('LOADING');
      this._resetForm();
      this._setFormMode(this.form.modeIntent);
    });


    this.onBeforeLoadAccessRecordSubscription = this.onBeforeLoadAccessRecord.subscribe((record: any) => {
      if(this.form.mode() == 'RECORD_EDIT') {
        this._workingRecord.accessRequestTypeCode = '';
        this._workingRecord.startEffectiveDate = new Date();
        this._workingRecord.accessRecordId = '';
      }
      else if (this.form.mode() == 'REQUEST_CHANGE' || this.form.mode() == 'REQUEST_DELETE') {

        if(this.form.mode() == 'REQUEST_CHANGE') {
          this._workingRecord.accessRequestTypeCode = 'CHANGE';
        }
        else if(this.form.mode() == 'REQUEST_DELETE') {
          this._workingRecord.accessRequestTypeCode = 'DELETE';
        }

        this._workingRecord.startEffectiveDate = new Date();
        this._workingRecord.accessRecordId = '';
      }
      else if(this.form.mode() == 'REQUEST_CREATE') {
        this._workingRecord.accessRequestTypeCode = 'NEW';
        this._workingRecord.startEffectiveDate = new Date();
        this._workingRecord.accessRecordId = '';
      }
    });


    this.onLoadAccessRecordSubscription = this.onLoadAccessRecord.subscribe((record: any) => {
      var self = this;

      // A negative value indicates that a should come before b.
      // A positive value indicates that a should come after b.
      // Zero or NaN indicates that a and b are considered equal.

      let compareRequests = (a: any, b: any) => {
        if(a.createdDateTime > b.createdDateTime) {
          return -1;
        }
        else if(a.createdDateTime < b.createdDateTime) {
          return 1;
        }
        else {
          return 0;
        }
      }

      if(this.form.mode() == 'RECORD_EDIT') {
        
        // get requests for our record
        this.getAccessRequests({ access_record_id: record.accessRecordId, state_status: 'OPEN' }).subscribe(result => {

          if(!Util.isEmptyResultset(result)) {
            result.sort(compareRequests);

            for(let i: number=result.length-1; i >= 0; i--) {
              let request: any = result[i];

              console.debug('this.onLoadAccessRecord: getAccessRequests: result:');
              console.debug(result);

              self._workingRecord.accessRequests[request.accessRequestId] = {};
              self._workingRecord.accessRequests[request.accessRequestId] = request;
              self._workingRecord.accessRequests[request.accessRequestId]['visible'] = true;
              self._workingRecord.accessRequests[request.accessRequestId]['checked'] = (request.stateStatusCode=='OPEN');
              self._workingRecord.accessRequests[request.accessRequestId]['systemAccessOptions'] = {};

              self.onLoadAccessRequest.emit(self._workingRecord.accessRequests[request.accessRequestId]);
            }

            console.debug('this.onLoadAccessRecord: after sort:');
            console.debug(self._workingRecord.accessRequests);
          }

          console.debug('this.onLoadAccessRecord: getAccessRequests:');
          console.debug(self._workingRecord.accessRequests);

          self.onAfterLoadAccessRecord.emit(record);
          self.updateRequestStack();
        });

        this._applyUI();
      }
      else {
        
        // without this timeout, the radio groups don't initialize properly and the options don't get checked
        setTimeout(() => {
          self._initRadioGroups();
        }, 1000);
      }

      this.form.stateStatus.set('LOADING');

      // get and assign options just for the access record
      this.getSystemAccessOptions({ access_record_id: record.accessRecordId, state_status_code: 'ACTIVE' }).subscribe(result => {

        console.debug('onLoadAccessRecord: getSystemAccessOptions:');

        if(!Util.isEmptyResultset(result)) {
          for(let i: number=0; i < result.length; i++) {
            let option: any = result[i],
            workingOptionsRef = self._workingRecord.systemAccessOptions();
            workingOptionsRef[option.systemAccessOptionId]['visible'] = true;
            workingOptionsRef[option.systemAccessOptionId]['checked'] = true;
            self._workingRecord.systemAccessOptions.set(workingOptionsRef);
          }

          self.form.stateStatus.set('READY');

          // if(self.form.mode == 'REQUEST_CHANGE' || self.form.mode == 'REQUEST_DELETE') {
          //   for(let optionId in self._workingRecord.systemAccessOptions) {
          //     let opt: any = self._workingRecord.systemAccessOptions[optionId];
          //     opt.checked = false;
          //   }
          // }
        }

        this.getSystemAccessOptions({ department_id: self._workingRecord.assigneeDepartmentId, state_status_code: 'ACTIVE' }).subscribe(result => {
          self.form.stateStatus.set('LOADING');
          
          if(!Util.isEmptyResultset(result)) {
            let workingOptionsRef = self._workingRecord.systemAccessOptions();
            for(let j: number=0; j < result.length; j++) {
              let departmentOption: any = result[j];
              if(departmentOption.systemAccessOptionId in workingOptionsRef || this.form.mode() == 'RECORD_EDIT') {
                workingOptionsRef[departmentOption.systemAccessOptionId]['visible'] = true;
                console.debug(`setting ${departmentOption.systemAccessOptionId} to true`);
              }
            }
            self._workingRecord.systemAccessOptions.set(workingOptionsRef);
          }

          this.form.stateStatus.set('READY');
        });

      });
    });


    this.onAfterLoadAccessRecordSubscription = this.onAfterLoadAccessRecord.subscribe((record: any) => {
      this._initRadioGroups();

      

      this._loadedRecord = JSON.parse(JSON.stringify(this._workingRecord));
      console.debug('this.onAfterLoadAccessRecord: _loadedRecord:');
      console.debug(this._loadedRecord);

      if (this.form.mode() == 'REQUEST_CREATE' || this.form.mode() == 'REQUEST_CHANGE' || this.form.mode() == 'REQUEST_DELETE') {
        this._workingRecord.phoneExtensionNumber = '';
        this._workingRecord.phoneDisplayName = '';
        this._workingRecord.emailAddressDomain = '';
        this._workingRecord.emailAddressForward = '';
        this._workingRecord.voiceMailSetupTypeCode = '';
        this._workingRecord.additionalRequests = '';
        this._workingRecord.emailGroupMembership = '';
        this._workingRecord.sharePointFolders = '';

        // for(let optionId in this._workingRecord.systemAccessOptions) {
        //   let opt: any = this._workingRecord.systemAccessOptions[optionId];
        //   opt.checked = false;
        // }
        // this._workingRecord.systemAccessOptions = {};
      }
      
      this.form.stateStatus.set('READY');
    });



    this.onBeforeLoadAccessRequestSubscription = this.onBeforeLoadAccessRequest.subscribe((record: any) => {

    });


    // triggered whenever a access request is loaded
    this.onLoadAccessRequestSubscription = this.onLoadAccessRequest.subscribe((request: any) => {

      if(request.assigneeFirstNameNew != '' || request.assigneeMiddleNameNew != '' || request.assigneeLastNameNew != '') {
        this.form.changeNameVisible = true;
        this._workingRecord.assigneeFirstNameNew = request.assigneeFirstNameNew;
        this._workingRecord.assigneeMiddleNameNew = request.assigneeMiddleNameNew;
        this._workingRecord.assigneeLastNameNew = request.assigneeLastNameNew;
      }

      // fill in the request onDepartmentChanged with system access options selected
      this.getSystemAccessOptions({ access_request_id: request.accessRequestId, state_status_code: 'ACTIVE' }).subscribe(result => {
        console.debug('this.onLoadAccessRequest: filling access requests with system access options: ');
        // let foundRequest = this._workingRecord.accessRequests.find((item: any)=>item.accessRequestId==request.accessRequestId);
        console.debug(request);
        if(request) {
          for(let i: number=0; i < result.length; i++) {
            let option: any = result[i];
            if(!(option.systemAccessOptionId in request.systemAccessOptions)) {
              request.systemAccessOptions[option.systemAccessOptionId] = {};
              request.systemAccessOptions[option.systemAccessOptionId] = option;
            }

            request.systemAccessOptions[option.systemAccessOptionId]['visible'] = true;
            request.systemAccessOptions[option.systemAccessOptionId]['checked'] = true;
          }
        }
      });

      // if(request.checked) {
      //   for(let m in request) {
      //     this._workingRecord[m] = request[m];
      //   }
      // }


      this._applyUI();
    });


    this.onAfterLoadAccessRequestSubscription = this.onAfterLoadAccessRequest.subscribe((record: any) => {
      this._initRadioGroups();
    });


    this.onChangeFormModeSubscription = this.onChangeFormMode.subscribe(type => {
      this._resetUI();

      if(type == 'RECORD_EDIT') {
        
      }
      else if (this.form.mode() == 'REQUEST_CHANGE' || this.form.mode() == 'REQUEST_DELETE') {
        if (Device.isMobile()) {
          // prh.scrollTo('#narf_team_member_lookup_container');
        }
      }
      else if(this.form.mode() == 'REQUEST_CREATE') {
        if (Device.isMobile()) {
          // Util.scrollTo('#narf_body_container');
        }
      }
    });

    this.onChangeCompanySubscription = this.onChangeCompany.subscribe(companyCode => {
      this._workingRecord.companyCode = companyCode;
    });
  }

  override ngOnInit(): void {
    super.ngOnInit();
    this._init();
  }

  override ngOnDestroy(): void {
    super.ngOnDestroy();
    this.onNewAccessRecordSubscription.unsubscribe();
    this.onSelectAccessRecordSubscription.unsubscribe();
    this.onSelectTeamMemberSubscription.unsubscribe();
    this.onBeforeLoadAccessRecordSubscription.unsubscribe();
    this.onLoadAccessRecordSubscription.unsubscribe();
    this.onAfterLoadAccessRecordSubscription.unsubscribe();
    this.onBeforeLoadAccessRequestSubscription.unsubscribe();
    this.onLoadAccessRequestSubscription.unsubscribe();
    this.onAfterLoadAccessRequestSubscription.unsubscribe();
    this.onChangeFormModeSubscription.unsubscribe();
    this.onChangeCompanySubscription.unsubscribe();
  }

  _init(): void {
    this._initData();
  }

  _initData(): void {
    var self = this;

    this.getDepartments().subscribe(result => {
      self._departments = result;
    });

    this.getSystemAccessOptions({state_status_code: 'ACTIVE'}).subscribe(result => {
      let options: any = {};
      self._systemAccessOptions.set({});
      self._workingRecord.systemAccessOptions.set({});

      for(let i: number = 0; i < result.length; i++) {
        let option: any = result[i];
        options[option.systemAccessOptionId] = {};
        options[option.systemAccessOptionId] = option;
        options[option.systemAccessOptionId]['checked'] = false;
        options[option.systemAccessOptionId]['visible'] = true;
      }

      self._systemAccessOptions.set(options);
      self._workingRecord.systemAccessOptions.set(JSON.parse(JSON.stringify(options)));
      //self._workingRecord.systemAccessOptions.set(JSON.parse(JSON.stringify(self._systemAccessOptions())));

      // console.debug('_initData: getSystemAccessOptions():');
      // console.debug(self._systemAccessOptions);
      // console.debug(self._workingRecord.systemAccessOptions);
    });

    this._initPending();
  }

  _initRadioGroups(): void {
    
    let radios: MatRadioButton[] = this.emailAddressDomainRadioGroup._radios.filter(radio => {
      radio.checked = true;
      return radio.value == this._workingRecord.emailAddressDomain

    });

    if(!radios || radios.length < 1) {
      return;
    }

    this.emailAddressDomainRadioGroup.selected = radios[0];
    this.emailAddressDomainRadioGroup.value = this._workingRecord.emailAddressDomain;
  }

  _initPending(): void {
    setTimeout(()=> {
      if(this.activeUser.astat.canWrite) {
        this._refreshPendingAlert();
      }
      else {
        this.form.pendingCount = 0;
      }
    }, 2000);
  }

  canRead(): boolean {
    return this.activeUser.astat.canRead == 'true';
  }

  canWrite(): boolean {
    return this.activeUser.astat.canWrite == 'true';
  }

  canSearch(): boolean {
    return this.activeUser.astat.canSearch == 'true';
  }

  canReview(): boolean {
    return this.activeUser.astat.canReview == 'true';
  }

  override ngAfterViewInit(): void {
    super.ngAfterViewInit();
    // DEBUG
    // console.debug('msal:');
    // console.debug(this._appStateInfo.msalAccount);
  }

  _showModal(): void {
    this._renderer.removeClass(this.animModalCloud.nativeElement, 'hide');
    this._renderer.insertBefore(document.body, this.animModalCloud.nativeElement, null);
    this._renderer.addClass(document.body, 'mode--modal')
  }

  _hideModal(): void {
    this._renderer.addClass(this.animModalCloud.nativeElement, 'hide');
    this._renderer.removeClass(document.body, 'mode--modal')
  }

  _closeDialogs(): void {
    if(this._dialogInstanceTeamMember) {
      this._dialogInstanceTeamMember.Ref.close();
    }

    if(this._dialogInstanceAccessRecord) {
      this._dialogInstanceAccessRecord.Ref.close();
    }
  }

  _resetForm(formMode: string = ''): void {
    this._resetUI();
    this._initData();
    this._resetFormFields();
    this._resetLoadedRecord();
    this._setFormMode(formMode);
    this._initPending();
  }

  _resetFormFields(): void {
    let m:any = null;
    let msalAccount: any = this.appState.state.session['msalAccount'] || null;

    msalAccount = JSON.parse(msalAccount);

    this.form.changeNameVisible = false;

    for(m in this._workingRecord) {
      if(typeof(this._workingRecord[m]) == 'string') {
        this._workingRecord[m] = '';
      }
    }

    this._workingRecord.startEffectiveDate = new Date();

    delete this._workingRecord['accessRequests'];

    this._workingRecord.accessRequests = {};

    let options: any = {},
    optionsRef = this._workingRecord.systemAccessOptions();

    options = this._systemAccessOptions();

    for(let m in options) {
      let option: any = options[m];
      if(option.systemAccessOptionId in optionsRef) {
        optionsRef[option.systemAccessOptionId]['checked'] = false;
        optionsRef[option.systemAccessOptionId]['visible'] = true;
      }
    }
    this._workingRecord.systemAccessOptions.set(optionsRef);

    if(msalAccount) {
      if('name' in msalAccount) {
        let name: string = msalAccount.name || '';
        let parts = name.split(' ');
        this._workingRecord.assignerId = msalAccount.localAccountId || '';
        this._workingRecord.assignerFirstName = parts[0];
        this._workingRecord.assignerLastName = parts.length > 0 ? parts[1] : '';
      }
    }
  }

  _resetLoadedRecord(): void {
    this._loadedRecord = JSON.parse(JSON.stringify(this._workingRecord));
  }

  _applyUI(): void {
    if(this.form.mode().indexOf('RECORD_') == 0) {
      if(this._workingRecord.stateStatusCode in this._stateStatuses) {
        this.formContainer.nativeElement.style.backgroundColor = this._stateStatuses[this._workingRecord.stateStatusCode].backgroundColor;
      }
    }
    else {
      this.formContainer.nativeElement.style.backgroundColor = 'transparent';
    }
  }

  _resetUI(): void {
    this.formContainer.nativeElement.style.backgroundColor = 'transparent';
    this._resetStyleSheet();
  }

  _resetStyleSheet(): void {
    if(!this._workingRecord['cssSheetIndex']) {
      return;
    }

    for(let j:number = 0; j < document.styleSheets[this._workingRecord['cssSheetIndex']].cssRules.length; j++) {
      document.styleSheets[this._workingRecord['cssSheetIndex']].deleteRule(j)
    }

    delete this._workingRecord['cssSheetIndex'];
  }

  setFormModeIntent(type: string): void {
    this.form.modeIntent = type;
  }

  // form mode should be set after obtaining data for a record; or resetting the form
  _setFormMode(type: string = ''): void {
    if(type!=='') {
      this.form.mode.set(type);
    }
    else {
      this.form.mode.set(this.form.modeIntent);
    }
    
    this.onChangeFormMode.emit(type);
  }

  updateRequestStack(): void {
    let exceptionFields: string[] = [
      'accessRequests', 
      'systemAccessOptions', 
      'stateStatusCode', 
      'accessRequestTypeCode', 
      'startEffectiveDate', 
      //'copyAccessRecordFromId', 
      //'copyAccessRecordFromName'
    ];

    // reset
    for(let fieldId in this._loadedRecord) {
      if(typeof this._loadedRecord[fieldId] == 'string' || typeof this._loadedRecord[fieldId] == 'number') {
        this._workingRecord[fieldId] = this._loadedRecord[fieldId];
      }
    }

    // apply changes from checked requests
    for(let requestId in this._workingRecord.accessRequests) {
      let request: any = this._workingRecord.accessRequests[requestId];

      if(request.checked) {
        for(let fieldId in request) {
          if(exceptionFields.findIndex((value: string) => value == fieldId) > -1) {
            continue;
          }
          if(typeof this._workingRecord[fieldId] == 'string' || typeof this._workingRecord[fieldId] == 'number') {
            this._workingRecord[fieldId] = request[fieldId];
          }
        }
      }
    }

    this.updateAccessRequestStyleSheets();
  }

  updateAccessRequestStyleSheets(): void {
    var self = this;
    let styleElement: any = null;
    
    if(!this._workingRecord['cssSheetIndex']) {
      styleElement = document.createElement('style');
      styleElement.title = '__narfStyleSheet';
      document.head.appendChild(styleElement);

      for(let i:number = 0; i < document.styleSheets.length; i++) {
        let styleSheet = document.styleSheets[i];
        if(styleSheet.title == '__narfStyleSheet') {
          this._workingRecord['cssSheetIndex'] = i;
          break;
        }
      }
    }
    else {
      if(this.form.mode() == 'REQUEST_CREATE') {
        for(let j:number = 0; j < document.styleSheets[this._workingRecord['cssSheetIndex']].cssRules.length; j++) {
          document.styleSheets[this._workingRecord['cssSheetIndex']].deleteRule(j)
        }
        delete this._workingRecord['cssSheetIndex'];
      }
    }

    for(let m in this._workingRecord.accessRequests) {
      let index: number = 0,
      css: string = '',
      request: any = this._workingRecord.accessRequests[m];

      if(request.checked) {
        css = '.access-request-' + request.accessRequestId + '{\n' +
        'background-color:var(--narf-access-request-' + request.accessRequestId + '-background-color, ' + self._requestTypes[request.accessRequestTypeCode].backgroundColorStyle + ');\n' +
        '}\n';
        index = document.styleSheets[this._workingRecord['cssSheetIndex']].insertRule(css);
        request['cssRuleIndex'] = index;

        console.debug('updateAccessRequestStyleSheets(): ['+ index + '] added:  ' + css);
      }
      else if(Number.isInteger(request['cssRuleIndex'])) {
        document.styleSheets[this._workingRecord['cssSheetIndex']].deleteRule(request['cssRuleIndex']);
        console.debug('updateAccessRequestStyleSheets(): [' + request['cssRuleIndex'] + '] deleted: ' + css);
        delete request['cssRuleIndex'];
      }
    }
  }

  getAccessRequestCssClassList(objectType: string, objectId: string): string {

    if(this.form.mode() == 'REQUEST_CREATE') {
      return '';
    }

    let deltas = this.getDeltaAccessRequests(objectType, objectId),
      classList: string[] = [];

    deltas.forEach((delta: any) => {
      classList.push('access-request-' + delta.accessRequestId);
    });

    return classList.join(' ');
  }

  getDeltaAccessRequests(objectType: string, objectId: string): any[] {
    let ret: any[] = [];

    // getDeltaAccessRequests('SYSTEM_ACCESS_OPTION', option.systemAccessOptionId);

    // console.debug('getDeltaAccessRequests: objectType: ' + objectType + ', objectId: ' + objectId);

    if(objectType=='SYSTEM_ACCESS_OPTION') {
      for(let requestId in this._workingRecord.accessRequests) {
        let request: any = this._workingRecord.accessRequests[requestId];
        if(request.checked) {
          for(let optionId in request.systemAccessOptions) {
            let option:any = request.systemAccessOptions[optionId];
            if(option.systemAccessOptionCode == objectId) {
                ret.push(request);
                break;
            }
          };
        }
      }
    }
    else if(objectType=='FIELD') {
        // console.debug('getDeltaAccessRequests: checking field: ' + objectId);
        for(let requestId in this._workingRecord.accessRequests) {
          let request: any = this._workingRecord.accessRequests[requestId];
          for(let fieldId in request) {
            if(fieldId == objectId) {
              // console.debug('getDeltaAccessRequests: checking field: ' + fieldId + ' value: ' + request[fieldId] + ' against working record value: ' + this._workingRecord[fieldId]);
              if(request[fieldId] != this._loadedRecord[fieldId]) {
                ret.push(request);
                break;
              }
            }
          }
        }
    }
     
    // console.debug('getDeltaAccessRequests: ret:');
    // console.debug(ret);

    return ret;
  }

  toggleChangeName(): void {
    this.form.changeNameVisible = !this.form.changeNameVisible;
  }

  setCompany(companyCode: string): void {
    this.onChangeCompany.emit(companyCode);
  }

  selectEmailDomainOption(email: any): void {
    this._workingRecord.emailAddressDomain = email.id;
  }

  onChangeEmailDomain(event: any): void {
    // alert(this._workingRecord.emailAddressDomain);

    // console.debug(this.emailAddressDomainRadioGroup)
    // console.debug(this.emailAddressDomainRadioGroup.selected);

    // this._workingRecord.emailAddressDomain = emailAddressDomain;
  }

  getTeamMemberAccessRecords(params: any): Observable<any> {
      //keywords: string = '', accessRecordId = ''
      params = params || {};

      var self = this;

      return new Observable((observer) => {
        let queryString: string = new HttpParams({ fromObject: params }).toString();

        let callbackError: Function = (err: any) => {
          console.debug(err);
          self._hideModal();
          let dialogError = this._dialog.get('INFO', null, 'Whoops, we got an error:' +  err.message);
          dialogError.Ref.afterClosed().subscribe(result => {
            if(result) {
              observer.error(err);
            }
          });
        };

        self._searches.accessRecords.results = [];
        self._searchTeamMembersResults.set([]);

        self._showModal();

        self._narfService.getRaw(environment.apiConfig.narfApiUri + 'narf/getaccessrecord?' + queryString, {}, callbackError).subscribe(resp => {
          console.debug(resp);
          self._searches.teamMembers.results = resp;
          self._searchTeamMembersResults.set(resp);

          observer.next(resp);

          setTimeout(()=> {
            self._hideModal();
          },2000);
        });
    });
  }

  getDepartments(): Observable<any> {
    var self = this;

    return new Observable((observer) => {
      let callbackError: Function = (err: any) => {
        console.debug(err);
        let dialogError = this._dialog.get('INFO', null, 'Whoops, we got an error:' +  err.message);
        dialogError.Ref.afterClosed().subscribe(result => {
          if(result) {
          }
        });
      };

      this._narfService.getRaw(environment.apiConfig.narfApiUri + 'narf/getdepartment', { headers: new HttpHeaders( { 'Authorization': 'Bearer ' + self._appState.userContext.accessToken, 'Content-Type': 'application/json' } ) }, callbackError).subscribe((resp) => {
        if(resp) {
          setTimeout(()=> {
            console.debug('Departments:');
            console.debug(resp);
            observer.next(resp);
          }, 1000);
        }
      });
    });
  }

  getSystemAccessOptions(params: any = {}): Observable<any> {

    // accessRecordId: string = '', accessRequestId: string = '', departmentId: string = ''
    params = params || {};

    var self = this;

    return new Observable((observer) => {
      let queryString: string = new HttpParams({ fromObject: params }).toString();

      let callbackError: Function = (err: any) => {
        console.debug(err);
        let dialog_error = this._dialog.get('INFO', null, 'Whoops, we got an error:' +  err.message);
        dialog_error.Ref.afterClosed().subscribe(result => {
          if(result) {
            observer.error(err);
          }
        });
      };

      this._narfService.getRaw(environment.apiConfig.narfApiUri + 'narf/getsystemaccessoptions?' + queryString, { headers: new HttpHeaders( { 'Authorization': 'Bearer ' + self._appState.userContext.accessToken, 'Content-Type': 'application/json' } ) }, callbackError).subscribe((resp) => {
        if(resp) {
          setTimeout(()=> {
            console.debug('System Access Options:');
            console.debug(resp);

            observer.next(resp);
          }, 1000);
        }
      });
    });
  }

  getAccessRequests(params: any): Observable<any> {
    // accessRecordId: string = '', accessRequestId: string = '', stateStatusCode = ''

    params = params || {};

    var self = this;

    return new Observable((observer) => {
      let queryString: string = new HttpParams({ fromObject: params }).toString();

      let callbackError: Function = (err: any) => {
        console.debug(err);
        let dialogError = this._dialog.get('INFO', null, 'Whoops, we got an error:' +  err.message);
        dialogError.Ref.afterClosed().subscribe(result => {
          if(result) {
            observer.error(err);
          }
        });
      };

      this._narfService.getRaw(environment.apiConfig.narfApiUri + 'narf/getaccessrequest?' + queryString, { headers: new HttpHeaders( { 'Authorization': 'Bearer ' + self._appState.userContext.accessToken, 'Content-Type': 'application/json' } ) }, callbackError).subscribe((resp) => {
        if(resp) {
          setTimeout(()=> {
            console.debug('Access Requests:');
            console.debug(resp);

            observer.next(resp);
          }, 1000);
        }
      });
    });
  }

  getAccessRecords(params: any): Observable<any> {
    // keywords: string = '', stateStatus = '', accessRecordId = ''
    params = params || {};

    var self = this;

    return new Observable(() => {
      let queryString: string = new HttpParams({ fromObject: params }).toString();
      
      let callbackError: Function = (err: any) => {
        console.debug(err);
        self._hideModal();
        let dialogError = this._dialog.get('INFO', null, 'Whoops, we got an error:' +  err.message);
        dialogError.Ref.afterClosed().subscribe(result => {
          if(result) {
          }
        });
      };

      self._searches.accessRecords.results = [];
      self._searchAccessRecordsResults.set([]);

      self._showModal();

      self._narfService.getRaw(environment.apiConfig.narfApiUri + 'narf/getaccessrecord?' + queryString, {}, callbackError).subscribe(resp => {
        console.debug(resp);
        self._searches.accessRecords.results = resp;
        self._searchAccessRecordsResults.set(resp);

        setTimeout(()=> {
          self._hideModal();
        }, 2000);
      });
    });
  }

  openTeamMemberSearch(modeIntent: string = ''): void {
    var self = this;

    if(modeIntent != '') {
      this.setFormModeIntent(modeIntent);
    }

    this._dialog._activeTemplate = this.dialogTemplateTeamMemberSearch;
    this._dialog.Config = { width: '80%', height: '80%' };

    this._dialogInstanceTeamMember = this._dialog.get('INFO', null, '', '', 'OK', 'Cancel');
    this._dialogInstanceTeamMember.Ref.afterClosed().subscribe(result => {
      if(result) {
        
      }
      else {
        
      }
      this._dialog.resetTemplate();
    });
  }

  openAccessRecordSearch(modeIntent: string = ''): void {
    var self = this;

    if(modeIntent != '') {
      this.setFormModeIntent(modeIntent);
    }

    this.getAccessRecords({}).subscribe(result => {
      self._searches.accessRecords.results = result;
    });

    this._dialog._activeTemplate = this.dialogTemplateAccessRecordSearch;
    this._dialog.Config = { width: '80%', height: '80%' };

    this._dialogInstanceAccessRecord = this._dialog.get('INFO', null, '', '', 'OK', 'Cancel');
    this._dialogInstanceAccessRecord.Ref.afterClosed().subscribe(result => {
      if(result) {
        
      }
      else {
        
      }
      this._dialog.resetTemplate();
    });
  }


  _refreshPendingAlert(): void {
    this.getAccessRequests({ state_status: 'OPEN' }).subscribe((resp) => {
      console.debug('_refreshPendingAlert');
      console.debug(resp);
      if(resp) {
        if('length' in resp) {
          let count: number = 0,
              bucket: any = {};
          for(let i:number = 0; i < resp.length; i++) {
            if(!(resp[i].accessRecordId in bucket)) {
              bucket[resp[i].accessRecordId] = resp[i];
              count++;
            }
          }

          console.debug('pending count: ' + count);
          console.debug('pending bucket: ');
          console.debug(bucket);

          if(!Util.isEmptyResultset(bucket) && !('undefined' in bucket)) {
            this.form.pendingCount = count;
          }
          else {
            this.form.pendingCount = 0;
          }
        }
      }
    });
  }

  // protected _initHttpOptions(): any {
  //       this._httpOptions = { headers: new HttpHeaders({ 
  //           'Accept':'*/*', 
  //           'Content-Type':'application/json',  
  //           'Authorization': 'Bearer ' + this._appState.userContext.accessToken} 
  //       )};

  //       //this._options = { headers: new HttpHeaders( { 'Accept':'*/*', 'Content-Type':'application/json' } ) };

  //       // let language = this.storage['language'];

  //       // if(language && language != '') {
  //       //     this._httpOptions.headers = this._httpOptions.headers.set('Accept-Language', language);
  //       //     this._httpOptions.headers = this._httpOptions.headers.set('Content-Language', language);
  //       // }

  //       return this._httpOptions;
  //   }

  resetPage(): void {
    this._resetForm();
    // Object.assign(this.form, this.formDefault);
    this.form = new FormState();
  }

  selectNewAccessRecord(): void {
    console.debug('selectNewAccessRecord');
    this._closeDialogs();
    this.onNewAccessRecord.emit();
  }

  selectTeamMember(record: any): void {
    var self = this;

    let callbackError: Function = (err: any) => {
      console.debug(err);
      self._hideModal();
      let dialogError = this._dialog.get('INFO', null, 'Whoops, we got an error:' +  err.message);
      dialogError.Ref.afterClosed().subscribe(result => {
        if(result) {
        }
      });
    };

    self._closeDialogs();

    self.onSelectTeamMember.emit(record); // this resets the form, and sets the intent.

    self._showModal();

    self._narfService.getRaw(environment.apiConfig.narfApiUri + 'narf/getaccessrecord?access_record_id=' + record.accessRecordId, {}, callbackError).subscribe(resp => {
      console.debug(resp);
      setTimeout(()=> {
        self._hideModal();
      }, 1500);

      let record: any = resp[0];

      self.onBeforeLoadAccessRecord.emit(record);

      for(let m in record) {
        if(m == 'startEffectiveDate') {
          self._workingRecord.startEffectiveDate = new Date(Date.now());
          // self._workingRecord.startEffectiveDate = new Date(Date.parse(record[m]));
        }
        else {
          self._workingRecord[m] = record[m];
        }
      }

      console.debug('workingRecord (select team member):');
      console.debug(self._workingRecord);

      self.onLoadAccessRecord.emit(self._workingRecord);
    });
  }

  selectAccessRecord(record: any): void {
    var self = this;

    let callbackError: Function = (err: any) => {
      console.debug(err);
      self._hideModal();
      let dialogError = this._dialog.get('INFO', null, 'Whoops, we got an error:' +  err.message);
      dialogError.Ref.afterClosed().subscribe(result => {
        if(result) {
        }
      });
    };

    self._closeDialogs();

    self.onSelectAccessRecord.emit(record);

    self._showModal();

    self._narfService.getRaw(environment.apiConfig.narfApiUri + 'narf/getaccessrecord?access_record_id=' + record.accessRecordId, {}, callbackError).subscribe(resp => {
      console.debug(resp);
      setTimeout(()=> {
        self._hideModal();
      }, 1500);

      let record: any = resp[0];

      self.onBeforeLoadAccessRecord.emit(record);

      for(let m in record) {
        if(m == 'startEffectiveDate') {
          self._workingRecord.startEffectiveDate = new Date(Date.parse(record[m]));
        }
        else {
          self._workingRecord[m] = record[m];
        }
      }

      console.debug('workingRecord (open access record):');
      console.debug(self._workingRecord);

      self.onLoadAccessRecord.emit(self._workingRecord);
    });
  }

  _getRecord(): any {
    let record: any = {},
      test = Util.clone(this._workingRecord);

    console.debug('test:');
    console.debug(test)

    for(let m in this._workingRecord) {
      if(m != 'systemAccessOptions' && m != 'accessRequests' && m != 'startEffectiveDate') {
        if(typeof this._workingRecord[m] != 'string') {
          continue;
        }
      }

      if(m == 'startEffectiveDate') {
        let seDate = new Date(Date.parse(this._workingRecord[m]));
        record[m] = (seDate.getMonth() + 1) + '/' + seDate.getDate() + '/' + seDate.getFullYear()
        // alert(record[m]);
      }
      else {
        record[m] = Util.clone(this._workingRecord[m]);
      }
    }

    console.debug('_getRecord:');
    console.debug(record);

    return record;
  }


  _validateRecord(): boolean {
    let ret: boolean = true,
      openWarning: Function = (message: string) => {
        this._dialog.Config = { width: '60%', height: '14rem' };

        let dialogWarning = this._dialog.get('INFO', null, 'You\'ll need to complete this before continuing:<p class="bold">' +  message + '</p>');
        dialogWarning.Ref.afterClosed().subscribe(result => {
          if(result) {
          }
        });
      };

      for(let m in this._workingRecord) {
        let field: any = this._workingRecord[m];

        if(typeof field == 'string' && (m in this._fieldInfo)) {
          if(this._workingRecord[m] == '' && this._fieldInfo[m].required) {
            openWarning(this._fieldInfo[m].displayName);
            ret = false;
            break;
          }
        }
      }

    return ret;
  }


  createRequest(): void {
    if(!this._validateRecord()) {
      return;
    }

    this._initHttpOptions();

    var self = this,
      systemAccessOptions: any = {}, // optional method of loading a replacement object with options
      record: any = this._getRecord(); // returns a modifiable version of our working record

      console.debug('createRequest: _workingRecord:');
      console.debug(self._workingRecord);
      console.debug('createRequest: record:');
      console.debug(record);

      let optionsRef: any = record.systemAccessOptions();

      for(let m in optionsRef) {
        let option: any = optionsRef[m];

        if(!option.checked) {
          delete optionsRef[m];
          continue;
        }

        // systemAccessOptions[option.systemAccessOptionId] = Util.clone(option);
      }

      record.systemAccessOptions = optionsRef;

      console.debug('createRequest\'s: systemAccessOptions ---');
      console.debug(record);
      console.debug(record.systemAccessOptions);
      console.debug('---');

      // record.systemAccessOptions = systemAccessOptions;

      this._dialog.Config = { width: '60%', height: '10rem' };

    let callbackError: Function = (err: any) => {
     console.debug(err);
     self._hideModal();
     let dialogError = this._dialog.get('INFO', null, 'Whoops, we got an error:' +  err.message);
     dialogError.Ref.afterClosed().subscribe(result => {
       if(result) {
       }
     });
   };

   let dialogConfirm = this._dialog.get('CONFIRM', null, 'Are you sure you want to create this request?', 'Confirm');

   dialogConfirm.Ref.afterClosed().subscribe(result => {
    if(result) {

      console.debug('createRequest: systemAccessOptions:');
      console.debug(record.systemAccessOptions);

      self._showModal();

      console.debug('createRequest: httpOptions:');
      console.debug(this._httpOptions);

      self._narfService.postRaw(environment.apiConfig.narfApiUri + 'narf/createaccessrequest', record, this._httpOptions, callbackError).subscribe(resp => {

        setTimeout(() => {
          self._hideModal();
          
          if(resp) {
            
            self.openFxStageCompleted();

            setTimeout(()=> {
              if(self.form.mode().indexOf('REQUEST_') == 0) {
                self._resetForm();
                self.form.mode.set('');
                self.closeFxStage();
              }
            }, 2000);
          }
        }, 3000);
      });
    }
  });
  }

  updateRecord(): void {
     // _workingRecord.stateStatusCode=='PENDING' // to confirm
     // _workingRecord.stateStatusCode=='ACTIVE' // to update active record

    var self = this;
    let record = this._getRecord();

      this._initHttpOptions();

    //  for(let m in record.systemAccessOptions) {
    //   let option: any = record.systemAccessOptions[m];

    //   if(!option.checked) {
    //     delete record.systemAccessOptions[m];
    //     continue;
    //   }
    // }

    let optionsRef: any = record.systemAccessOptions();
      for(let m in optionsRef) {
        let option: any = optionsRef[m];

        if(!option.checked) {
          delete optionsRef[m];
          continue;
        }
        // systemAccessOptions[option.systemAccessOptionId] = Util.clone(option);
      }

      record.systemAccessOptions = optionsRef;

     this._dialog.Config = { width: '60%', height: '10rem' };

     let callbackError: Function = (err: any) => {
      console.debug(err);
      self._hideModal();
      let dialog_error = this._dialog.get('INFO', null, 'Whoops, we got an error:' +  err.message);
      dialog_error.Ref.afterClosed().subscribe(result => {
        if(result) {
        }
      });
    };

    let dialogConfirm = this._dialog.get('CONFIRM', null, 'Are you sure you want to update this record?', 'Confirm');

    dialogConfirm.Ref.afterClosed().subscribe(result => {
      if(result) {
        self._showModal();

        this._narfService.postRaw(environment.apiConfig.narfApiUri + 'narf/updateaccessrecord', record, this._httpOptions, callbackError).subscribe(resp => {
          setTimeout(() => {
            self._hideModal();
            
            console.debug('updateRecord: response:');
            console.debug(resp);

            if(resp) {
              this.openFxStageCompleted();

              setTimeout(()=> {
                // for request records
                if(self.form.mode().indexOf('REQUEST_') == 0) {
                  self._resetForm();
                  self.form.mode.set('');
                }
                else {
                  // for record edit
                  console.debug('updateRecord: selecting access record:');
                  console.debug(record);

                  self.selectAccessRecord(record);
                  self._applyUI();
                }
                this.closeFxStage();

              }, 2000);
            }
          }, 3000);
        });
      }
    });
  }

  openFxStageCompleted(): void {
    console.debug('opening fx stage');
    this.fxStageCompleteYay.iconName.set('fa-circle-check');
    this.fxStageCompleteYay.mainCaption.set('Completed!');
    this.fxStageCompleteYay.open();
  }

  closeFxStage(): void {
    console.debug('closing fx stage');
    setTimeout(() => {
      this.fxStageCompleteYay.close();
    }, 4000);
  }

}
