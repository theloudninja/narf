// FUTURE

// import { Component, Inject, inject, Input, Output, EventEmitter, OnInit, OnDestroy, AfterContentInit, AfterViewInit, ElementRef, TemplateRef, ViewChild, Renderer2, NgModule } from '@angular/core';
// import { FormGroup, FormControl } from '@angular/forms';
// import { MsalService, MsalBroadcastService } from '@azure/msal-angular';
// import { HttpHeaders, HttpErrorResponse } from '@angular/common/http';
// import { ActivatedRoute, ActivationStart, Router, RouterOutlet, NavigationEnd } from '@angular/router';

// import { VmsService } from './service/vms.service';
// import { Observable, Subscription } from 'rxjs';

// import { BaseComponent, BaseEventHub, BaseStorage } from '@baseng/base';
// // import { BaseSetting } from './base-setting';

// import { MatSnackBar } from '@angular/material/snack-bar';
// import { MatDialogModule, MatDialog } from '@angular/material/dialog';
// import { MatProgressSpinner } from '@angular/material/progress-spinner';

// import { DialogGenericComponent } from './dialog-generic/dialog-generic.component';

// import { userDefault } from './dictionary';
// import { DataContext, DataContextCollection } from './data/data-context';
// import { Util, Uuid } from './Util';
// import { ENTITY_INFO, EntityQueryInfo } from './entity';

// import { environment as env } from '../environments/environment';
// import { dataContextsDefault } from './defaults';

// import { UnsavedChanges } from './models/UnsavedChanges'

// @Component({
//     template: '',
//     standalone: true,
//     imports: [DialogGenericComponent, MatDialogModule, MatProgressSpinner],
//   providers: [
//     RouterOutlet,
//     { provide: ENTITY_INFO, useValue: new EntityQueryInfo('', {}) }
//   ]
// })
// export abstract class VmsBaseComponent extends BaseComponent implements UnsavedChanges {
//     rows: any[] = [];
//     objectDisplayName: string = '';
//     objectStateStatusCode: string = 'ACTIVE';
//     objectContext: any = {};
//     objectModel: any = {};

//     _activeForm: any;
//     _activeViewTemplate?: TemplateRef<any>;

//     _selectedDocument: any;
//     _account: any = null;
//     _accounts: any[] = [];
//     _departments: any[] = [];
//     _fieldOptions: any = {};
//     _forms: any[] = [];
//     _categories: any[] = [];

//     _hasChanges: boolean = false;

//     _msalService: MsalService = inject(MsalService);
//     _msalBroadcastService: MsalBroadcastService = inject(MsalBroadcastService);

//     _dataContexts: DataContextCollection = new DataContextCollection();
//     _dataContextsTypeless: any = Object.assign(dataContextsDefault);
//     _dataContextsPermitted: any = {
//         read: [],
//         write: [],
//         create: [],
//         delete: []
//     };

//     showingProgress: boolean = false;

//     public _activeViewConstrain: string = 'WIDE';
//     public _activeViewBorder: string = 'ALL';
//     public _activeViewTableConstrain: string = 'NARROW';
//     public _activeSortBy: string = '';
//     public _activeSortByOrder: string = 'asc';

//     onInitLayoutSubscription: Subscription = new Subscription();
//     // onRefreshViewSubscription: Subscription;

//     @Output() onInitLayout: EventEmitter<any> = new EventEmitter<any>();
//     @Output() onInitPresets: EventEmitter<any> = new EventEmitter<any>();
//     @Output() onViewUpdated: EventEmitter<any> = new EventEmitter<any>();
//     @Output() onRefreshView: EventEmitter<any> = new EventEmitter<any>();

//     @ViewChild('progressViewBase', {static: true}) progressViewBase!: MatProgressSpinner;
//     @ViewChild('loadingMockViewBase', {static: true}) loadingMockViewBase!: ElementRef;

//     mockItems: any[] = [
//         {},{},{},{},{},{},{},{},{},{}
//     ];

//     @ViewChild(DialogGenericComponent, { static: true }) _dialog!: DialogGenericComponent;

//     constructor(
//         @Inject(ENTITY_INFO) public _entityQuery: EntityQueryInfo,
//         protected _router: Router,
//         protected _renderer: Renderer2,
//         protected _snackBar: MatSnackBar,
//         protected _narfService: VmsService,
//     ) {

//         super();

//         this._debugMode = env.enableDebugMode || false;
//         this.storage.prefix = env.storageConfig.storagePrefix || ['vms','setting'];

//         var self = this;

//         this.eventHub.astatChanged$.subscribe(astat => {
//             this._initSecurity();
//             this._initDepartments();
//             this._initAccounts();
//             this._initCategories();
//         });

//         // alert(this.storage.local.getItem('baseng._userContext'));
//     }

//     public get hasChanges(): boolean {
//         return this._hasChanges;
//     }

//     public set hasChanges(value: boolean) {
//         this._hasChanges = value;
//     }

//     public get entityQuery(): EntityQueryInfo {
//         return this._entityQuery;
//     }

//     public set entityQuery(value: EntityQueryInfo) {
//         this._entityQuery = value;
//     }

//     override get eventHub(): BaseEventHub {
//         return this._eventHub;
//     }

//     public override get httpOptions(): any {
//         return this._initHttpOptions();
//     }

//     public get selectedDocument(): any {
//         return this._selectedDocument;
//     }

//     public get accounts(): any[] {
//         return this._accounts;
//     }

//     public get account(): any {
//         return this._account;
//     }

//     public override get activeAccount(): any {
//         return this._account;
//     }

//     public override set activeAccount(value: any) {
//         this._account = value;
//     }

//     override ngOnDestroy(): void {
//         super.ngOnDestroy();
//         this.onInitLayoutSubscription?.unsubscribe();
//     }

//     _initView(): void {
//         if(this._canDebug()) {
//             console.debug('VmsBaseComponent: Initializing view with context:');
//         }
//     }

//     _initPresets(): void {
//         var _ = this;
//         if(this._canDebug()) {
//             console.debug('VmsBaseComponent: Initializing presets with context:');
//         }
//         this._initSecurity();
//         this._initAccounts().subscribe({
//             next: () => {
//                 _._initCategories().subscribe();
//                 _._initDepartments().subscribe({
//                     next: () => {
//                         _.onInitPresets.emit({
//                             accounts: _._accounts,
//                             departments: _._departments,
//                             categories: _._categories
//                         });
//                     }
//                 });
//             }
//         });
//     }

//     _initSecurity(): void {
//         this._dataContextsPermitted.read = [];
//         this._dataContextsPermitted.write = [];
//         this._dataContextsPermitted.create = [];
//         this._dataContextsPermitted.delete = [];
//         if(this.canDebug) {
//             console.debug('Data contexts permitted:');
//             console.debug(this._dataContextsPermitted);
//         }

//         for(let i:number = 0; i < this._dataContextsTypeless.length; i++) {
//             let context = this._dataContextsTypeless[i];
//             if(this.hasPermission(context.permissionRequired.read)) {
//                 this._dataContextsPermitted.read.push(context);
//             }
//             if(this.hasPermission(context.permissionRequired.write)) {
//                 this._dataContextsPermitted.write.push(context);
//             }
//             if(this.hasPermission(context.permissionRequired.create)) {
//                 this._dataContextsPermitted.create.push(context);
//             }
//             if(this.hasPermission(context.permissionRequired.delete)) {
//                 this._dataContextsPermitted.delete.push(context);
//             }
//         }
//     }

//     _initAccounts(): Observable<any> {
//         return new Observable<any>(obs => {
//             var _ = this;
//             if(!BaseStorage.testMeta(this.storage.getItem<object>('accounts', 'APP'),'mm', 5)) {
//                 console.debug('Accounts data is stale, reinitializing...');
//                 this._vmsService.getEntity('Account', {'StateStatusCode': 'ACTIVE%'}, this.httpOptions, this.callbackApiError.bind(this)).subscribe({
//                     next(response) {
//                         _._accounts = response;
//                         _.storage.setItem('accounts', JSON.stringify(BaseStorage.wrapMeta(_._accounts)), 'APP');
//                         if(_.canDebug) {
//                             console.debug('Accounts loaded:');
//                             console.debug(_._accounts);
//                         }
//                         obs.next(_._accounts);
//                     }
//                 });
//             }
//             else {
//                 this._accounts = BaseStorage.unwrapMeta(this.storage.getItem<object>('accounts', 'APP') ?? []);
//                 obs.next(_._accounts);
//                 if(this.canDebug) {
//                     console.debug('Accounts loaded from app storage.');
//                     console.debug(JSON.stringify(this._accounts));
//                 }
//             }
//         });
//     }


//     _initDepartments(): Observable<any> {
//         return new Observable<any>(obs => {
//             var _ = this;
//             let objectIds: string[] = (Array.isArray(this.departmentObjectIds) && this.departmentObjectIds !== null) ? this.departmentObjectIds : [],
//                 params: any = { 'DepartmentObjectIds': objectIds.join(',') };

//             if(!BaseStorage.testMeta(this.storage.getItem<object>('departments', 'SESSION'), 'mm', 5)) {
//                 console.debug('Departments data is stale, reinitializing...')
//                 this._vmsService.getEntity('Department', params, this.httpOptions, this.callbackApiError.bind(this)).subscribe(resp => {
//                     _._departments = resp;
//                     _.storage.setItem('departments', JSON.stringify(BaseStorage.wrapMeta(_._departments)), 'SESSION');
//                     if(this.canDebug) {
//                         console.debug('_departments');
//                         console.debug(this._departments);
//                     }
//                     obs.next(_._departments);
//                 });
//             }
//             else {
//                 this._departments = BaseStorage.unwrapMeta(this.storage.getItem<object>('departments', 'SESSION') ?? []);
//                 if(this.canDebug) {
//                     console.debug('Departments loaded from session storage.');
//                     console.debug(JSON.stringify(this._departments));
//                 }
//                 obs.next(_._departments);
//             }
//         });
//     }

//     _initCategories(): Observable<any> {
//         return new Observable<any>(obs => {
//             var _ = this;
//             if(!BaseStorage.testMeta(this.storage.getItem<object>('categories', 'SESSION'), 'mm', 5)) {
//                 this._vmsService.getEntity('Category', {}, this.httpOptions, this.callbackApiError.bind(this)).subscribe(resp => {
//                     console.debug('Categories data is stale, reinitializing...');
//                     _._categories = resp;
//                     _.storage.setItem('categories', JSON.stringify(BaseStorage.wrapMeta(_._categories)), 'SESSION');
//                     if(this.canDebug) {
//                         console.debug('_categories');
//                         console.debug(this._categories);
//                     }
//                     obs.next(_._categories);
//                 });
//             } 
//             else {
//                 this._categories = BaseStorage.unwrapMeta(this.storage.getItem<object>('categories', 'SESSION') ?? []);
//                 if(this.canDebug) {
//                     console.debug('Categories loaded from session storage.');
//                     console.debug(JSON.stringify(this._categories));
//                 }
//                 obs.next(_._categories);
//             }
//         });
//     }

//     // _initForms(): void {
//     //     var _ = this;

//     //     this._vmsService.getEntity('Form').subscribe({
//     //         next(response) {
//     //         _._forms = response;
//     //         console.debug('Forms loaded:');
//     //         console.debug(_._forms);
//     //         }
//     //     });
//     // }

//     setModal(modeType: string): void {
//         if(modeType === 'modal') {
//             this._renderer.addClass(document.body, 'mode--modal');
//         }
//         else if(modeType === 'normal' || modeType === '' || modeType === null || modeType === undefined || modeType === 'default' || modeType === 'none') {
//             this._renderer.removeClass(document.body, 'mode--modal');
//         }
//     }

//     setWorking(workingType: string): void {
//         if(workingType === 'working' || workingType === 'modal') {
//             this._renderer.addClass(document.body, 'mode--working');
//         }
//         else if(workingType === 'normal' || workingType === '' || workingType === null || workingType === undefined || workingType === 'default' || workingType === 'none') {
//             this._renderer.removeClass(document.body, 'mode--working');
//         }
//     }

//     isModal(): boolean {
//         return document.body.classList.contains('mode--modal');
//     }

//     isWorking(): boolean {
//         return document.body.classList.contains('mode--working');
//     }

//     toggleConstrainView(): void {
//         this._activeViewConstrain = (this._activeViewConstrain == 'WIDE' ? 'NARROW' : 'WIDE');
//         this.storage.setItem('recordViewConstrain', this._activeViewConstrain);
//     }

//     toggleTableConstrainView(): void {
//         this._activeViewTableConstrain = (this._activeViewTableConstrain == 'WIDE' ? 'NARROW' : 'WIDE');
//         this.storage.setItem('recordViewTableConstrain', this._activeViewTableConstrain);
//     }

//     toggleBorderView(): void {
//         this._activeViewBorder = (this._activeViewBorder == 'NONE' ? 'ALL' : 'NONE');
//         this.storage.setItem('recordViewBorder', this._activeViewBorder);
//   }

//     override refresh(): Observable<any> {
//         this.rows = [];
//         var get = this.getObject();

//         get.subscribe(response => {
//         this.rows = response.value;
//         setTimeout(()=> {
//             if(this.canDebug) {
//                 console.log('Hiding progress. Rows length: ' + this.rows?.length);
//             }
//             this.hideProgress();
//         }, 1500)
//         });

//         return get;
//     }

//     getObjectContext(): any {
//         return this.objectContext;
//     }

//     getObject(): Observable<any> {
//         this.showProgress();
//         if(this.canDebug) {
//             console.debug('ViewBase:');
//             console.debug(this._entityQuery.entityName);
//             console.debug(this._entityQuery.queryParams);
//         }
//         return this._vmsService.getEntity(this._entityQuery.entityName, this._entityQuery.queryParams, this.httpOptions, this.callbackApiError.bind(this));
//     }

//     public get activeTemplateRef(): TemplateRef<any> | undefined {
//         return this._activeViewTemplate;
//     }

//     public getFormControl(formGroup: FormGroup, controlName: string): FormControl | null {
//         return formGroup.get(controlName) as FormControl | null;
//     }

//     public setFormControlValue(formGroup: FormGroup, controlName: string, value: any): void {
//         const control = this.getFormControl(formGroup, controlName);
//         if(control) {
//             control.setValue(value);
//         }

//         return value;
//     }

//     public isFormControlInvalid(formGroup: FormGroup, controlName: string): boolean {
//         const control = this.getFormControl(formGroup, controlName);
//         return control ? control.invalid && (control.dirty || control.touched) : false;
//     }

//     public formControlHasError(formGroup: FormGroup, controlName: string, errorName: string): boolean {
//         const control = this.getFormControl(formGroup, controlName);
//         return control ? control.hasError(errorName) && (control.dirty || control.touched) : false;
//     }

//     public noWhitespaceValidator(control: FormControl) {
//         return (control.value || '').trim().length? null : { 'whitespace': true };       
//     }

//     showProgress(): void {
//         if(this.canDebug) {
//             console.debug('debug loading mock');
//             console.debug(this.loadingMockViewBase);
//         }

//         this.showingProgress = true;

//         if(this.progressViewBase) {
//             this._renderer.removeClass(this.progressViewBase._elementRef.nativeElement, 'hide');
//         }
//         if(this.loadingMockViewBase) {
//             this._renderer.removeClass(this.loadingMockViewBase.nativeElement, 'hide');
//         }
//     }

//     hideProgress(): void {
//         this.showingProgress = false;

//         // alert(this.showingProgress);

//         if(this.progressViewBase) {
//             this._renderer.addClass(this.progressViewBase._elementRef.nativeElement, 'hide');
//         }
//         if(this.loadingMockViewBase) {
//             this._renderer.addClass(this.loadingMockViewBase.nativeElement, 'hide');
//         }
//     }

//     onFieldChanged(item: any, fieldName: string, entityName: string = '', entityPrimaryKey: string = ''): void {
//         // DEBUG
//         // alert(fieldName + ': ' + item[fieldName] + '; entityName:' + entityName + '; entityPrimaryKey:' + entityPrimaryKey);

//         var record: any = {};
//         record[entityPrimaryKey != '' ? entityPrimaryKey : (this._entityQuery.entityName + 'Id')] = item[entityPrimaryKey != '' ? entityPrimaryKey : (this._entityQuery.entityName + 'Id')];
//         record[fieldName] = item[fieldName];

//         entityName = entityName != '' ? entityName : this._entityQuery.entityName; // get the current entity name if one is not given.

//         console.debug('calling updateEntity');
//         console.debug(item);
//         console.debug(record);

//         this._vmsService.updateEntity(entityName, record, {}).subscribe(resp => {
//             console.debug(resp);
//         });

//         // FUTURE - Odata PATCH support
//         // this._vmsService.patch(entityName, item[entityId], record, {}, this.callbackApiError).subscribe(response => {
//         //     console.debug(response);
//         // });
//     }

//     createObject(entity: any = {}): void {
//         var resp: Observable<any>;

//         entity[this._entityQuery.entityName + 'Id'] = Uuid.create();
//         entity['StateStatusCode'] = 'StateStatusCode' in entity ? entity['StateStatusCode'] : this.objectStateStatusCode;

//         resp = this._vmsService.put(this._entityQuery.entityName, entity);

//         resp.subscribe(res => {
//             this.refresh();
//             this._snackBar.open(this._entityQuery.entityName + ' created.', 'Dismiss');
//         });
//     }

//     deleteObject(r: any): void {
//         if(confirm('Are you sure you want to delete \'' + r.Contact['DisplayName'] + '\' ?')) {
//             this._vmsService.delete(this._entityQuery.entityName, r[this._entityQuery.entityName + 'Id']).subscribe(res => {
//             this.refresh();
//             this._snackBar.open(this._entityQuery.entityName + ' deleted.', 'Dismiss');
//             });
//         }
//     }

//     openDialogAccessDenied(message: string | null = null): void {
//         let dialogMessage: string = message || `
//         <p class='text-center'><i class="fa-sharp-duotone fa-solid fa-table-cells-row-lock font-xxxxlg"></i></p>
//         <p>You do not have permission to view this record.</p>
//         `;

//         this._dialog.get('INFO', null, dialogMessage, 'Access denied');
//     }

//     openDialogConfirm(message: string, callback: any = {}, modal: boolean = true): void {
//         this.openDialog('CONFIRM', message, callback, modal);
//     }

//     openDialogInfo(message: string, callback: any = {}, modal: boolean = false): void {
//         this.openDialog('INFO', message, callback, modal);
//     }

//     openDialog(dialogTyoe: string, message: string, callback: any = {}, modal: boolean = false): void {
//         callback = callback || {};
        
//         let htmlMessage: string = `<div class="padding-tb-lg"><span class="bold font-xlg">${message}</span></div>`;

//         if(modal) {
//             this.setModal('modal');
//         }

//         this._dialog.resetTemplate();
//         this._dialog.Config = { width: '50%' };

//         let dialog = this._dialog.get(dialogTyoe, null, htmlMessage, '', 'OK', 'Cancel');
//         dialog.Ref.afterClosed().subscribe(result => {
//             if(result) {
//             if(modal) {
//                 this.setModal('none');
//             }
//             if(callback.confirm) {
//                 callback.confirm();
//             }
//             }
//             else {
//             if(callback.cancel) {
//                 callback.cancel();
//             }
//             }
//         });
//     }

//     public hasPermission(permissionRequired: string): boolean {
//         // NOTE: "roles" in the token are Azure group object IDs for departments.
//         let astat: string[] = this.appState.state.getItem<string[]>('astat', 'SESSION') || [];
//         let roles: string[] = astat;

//         // DEBUG
//         // alert(env.securityConfig.adminGroup.id.toLowerCase());

//         return permissionRequired === '*' || 
//         roles.includes(env.securityConfig.adminGroup.id.toLowerCase()) || 
//         roles.includes(permissionRequired) ||
//         (permissionRequired == 'admin' && roles.includes(env.securityConfig.adminGroup.id.toLowerCase()));
//     }

//     public get departmentObjectIds(): string[] {
//         // NOTE: "roles" in the token are Azure group object IDs for departments.
//         // Somehow, appState become undefined in production deployment.
//         let appState = this.appState,
//             astat: string[] = [];

//         if(appState && appState.state && appState.state.session) {
//             astat = this.appState.state.getItem<string[]>('astat', 'SESSION') || [];
//         }

//         return astat;
//     }

//     callbackApiError(error: any): void {
//         if (!error) {
//             return;
//         }
        
//         if(this.canDebug) {
//             console.debug(error);
//         }

//         if(error instanceof HttpErrorResponse && (error.status >= 400 && error.status < 600 || error.status == 0)) {
//             let httpError = error as HttpErrorResponse;

//             if(httpError.status == 401) {
//                 this.updateUser(userDefault);
//                 delete this.appState.state.session['astat'];
//                 this.appState.state.removeItem('astat', 'SESSION');
//                 this._msalService.logoutRedirect({
//                     onRedirectNavigate: (url) => {
//                         // Return false if you would like to stop navigation after local logout
//                         return false;
//                     }
//                 });

//                 this._snackBar.open('Your session has expired. Please log in again.', 'Close', {
//                     duration: 3000,
//                     verticalPosition: 'top'
//                 });

//                 setTimeout(() => {
//                     this._router.navigate(['/']);
//                 }, 3000);

//                 // this.openDialogInfo('Your session has expired. Please log in again.', {
//                 //     confirm: () => {
//                 //         this._router.navigate(['/']);
//                 //     }
//                 // });
//             }
//             else if(httpError.status == 0) {
//                 this._snackBar.open('Unable to connect to the server. Please check your network connection.', 'Close', {
//                     duration: 3000,
//                     verticalPosition: 'top'
//                 });
//             }
//             else {
//                 this._snackBar.open('An error occurred while processing your request.', 'Close', {
//                     duration: 3000,
//                     verticalPosition: 'top'
//                 });
//             }
            
//             // Need HTTP interceptor for this

//             // if(httpError.headers.has('Www-Authenticate')) {
//             //     let authHeader = httpError.headers.get('Www-Authenticate') || '';
//             //     console.error('Authentication error: ' + authHeader);

//             //     this.ActiveUser.isLoggedIn = false;
//             //     this.UpdateUser();

//             //     this.openDialogInfo('Your session has expired. Please log in again.', {
//             //         confirm: () => {
//             //             this._router.navigate(['/log-in']);
//             //         }
//             //     });
//             // }
//         }
//      }

//     // This processes the internal (application-defined) status codes from the API responses.
//     processApiResponse(response: any, fallback: any = {}): void {
//         var self = this;

//         // DEBUG
//         // console.debug('processApiResponse(): ' + JSON.stringify(response));

//         if(!('status' in response) && !('Status' in response)) {
//             return;
//         }

//         let status = response.status || response.Status || undefined,
//             type: string = response.type || response.Type || '',
//         __processRedirect: Function = function(resp: any) {
//             if(!('type' in response) && !('Type' in response)) {
//                 return;
//             }

//             // DEBUG
//             if(self._debugMode && (self._logLevel === 'verbose' || self._logLevel === 'debug')) {
//                 console.debug('Redirecting to ' + response.type);
//             }

//             let pageId: string = decodeURIComponent(response.type || response.Type || undefined).replace(/\s+/gim, '');

//             if(self._debugMode && (self._logLevel === 'verbose' || self._logLevel === 'debug')) {
//                 console.debug('Navigating to ' + pageId);
//             }

//             // self.navigateTo(pageId);
//         };


//         if(status >= 300 && status < 400) {
//             if(!('type' in response) && !('Type' in response)) {
//                 return;
//             }

//             if('redirect' in fallback) {
//                 fallback.redirect(response);
//             }

//             __processRedirect(response);
//         }
//         else if(status >= 200 && status < 300) {
//             if('success' in fallback) {
//                 fallback.success(response);
//             }
//         }
//         else if(status >= 400 && status < 600) {
//             if('failure' in fallback) {
//                 fallback.failure(response);
//             }
//         }
//         // __processRedirect(response);   // the "type" changes to an error message.
//     }

//     protected _deinterpolate(value: string, dataset: any): string {
//         let result = value;
//         if(!value || !dataset) {
//             return value;
//         }
//         // console.debug('Deinterpolating value: ', value, '; dataset = ', dataset);
//         result = value.replace(/\{\{(\w+)\}\}/gim, (match, p1) => {
//             // console.debug(`Deinterpolating match: ${match}; key = ${p1}; value = ${dataset[p1]}`);
//             return dataset[p1] ?? match;
//         });

//         // console.debug('Deinterpolated result: ', result);

//         return result;
//     }
// }
