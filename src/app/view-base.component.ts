import { ViewEncapsulation, ViewChild, ViewChildren, ContentChildren, QueryList, Inject, InjectionToken } from '@angular/core';
import { Component, OnInit, OnDestroy, ElementRef, TemplateRef, Renderer2, Input, Output, EventEmitter, AfterContentInit } from '@angular/core';
import { ChildrenOutletContexts, ActivatedRoute, ActivationStart, Router, NavigationEnd } from '@angular/router';
import { MatDialog, MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { Observable, of } from 'rxjs';
import { filter } from 'rxjs/operators';
import { ENTITY_INFO } from './entity-info';

import * as $ from 'jquery';

import { MatSnackBar } from '@angular/material/snack-bar';
import { MatProgressSpinner } from '@angular/material/progress-spinner';

import { StoreService } from './store.service';
import { EntityQueryInfo } from './entity-query-info';

import { Uuid } from './_helpers/Util';

@Component({
  selector: 'app-view-base',
  template: '',
  styleUrls: [],
  providers: [
    { provide: ENTITY_INFO, useValue: new EntityQueryInfo('', {}) }
  ]
})
export abstract class ViewBaseComponent implements OnInit  {

  rows: any[] = [];
  objectDisplayName: string = '';
  objectStateStatusCode: string = 'ACTIVE';
  objectContext: any = {};
  objectModel: any = {};
  @ViewChild('progressViewBase', {static: true}) progressViewBase!: MatProgressSpinner;
  @ViewChild('loadingMockViewBase', {static: true}) loadingMockViewBase!: ElementRef;

  mockItems: any[] = [
    {},{},{},{},{},{},{},{},{},{}
  ];


  constructor(@Inject(ENTITY_INFO) public entityQuery: EntityQueryInfo,
    public route: ActivatedRoute,
    public storeService: StoreService,
    public dialog: MatDialog,
    public _snackBar: MatSnackBar,
    public _renderer: Renderer2) {
  }

  get currentModel(): any {
    return this.objectModel;
  }

  refresh(): Observable<any> {
    this.rows = [];
    var resp = this.getObject();

    resp.subscribe(res => {
      this.rows = res.value;
      this.hideProgress();
    });

    return resp;
  }

  ngOnInit(): void {
    this.refresh();
  }

  openDialogWithTemplateRef(templateRef: TemplateRef<any>, objectContext: any = null) {
    this.objectContext = objectContext;
    this.dialog.open(templateRef).afterClosed().subscribe(result => {});
  }

  getObjectContext(): any {
    return this.objectContext;
  }

  getObject(): Observable<any> {
    this.showProgress();
    return this.storeService.get(this.entityQuery.entityName, this.entityQuery.queryParams);
  }

  showProgress(): void {
    console.debug('debug loading mock');
    console.debug(this.loadingMockViewBase);

    if(this.progressViewBase) {
      this._renderer.removeClass(this.progressViewBase._elementRef.nativeElement, 'hide');
    }
    if(this.loadingMockViewBase) {
      this._renderer.removeClass(this.loadingMockViewBase.nativeElement, 'hide');
    }
  }

  hideProgress(): void {
    if(this.progressViewBase) {
      this._renderer.addClass(this.progressViewBase._elementRef.nativeElement, 'hide');
    }
    if(this.loadingMockViewBase) {
      this._renderer.addClass(this.loadingMockViewBase.nativeElement, 'hide');
    }
  }

  onFieldChanged(r: any, fieldName: string, entityName: string = ''): void {
    // DEBUG
    // alert(r[fieldName] + ': ' + fieldName);

    var entity: any = {};
    entity[fieldName] = r[fieldName];

    entityName = entityName != '' ? entityName : this.entityQuery.entityName;

    this.storeService.patch(entityName, r[entityName + 'Id'], entity).subscribe(res => {

    });
  }

  createObject(entity: any = {}): void {
    var resp: Observable<any>;

    entity[this.entityQuery.entityName + 'Id'] = Uuid.create();
    entity['StateStatusCode'] = 'StateStatusCode' in entity ? entity['StateStatusCode'] : this.objectStateStatusCode;

    resp = this.storeService.put(this.entityQuery.entityName, entity);

    resp.subscribe(res => {
      this.refresh();
      this._snackBar.open(this.entityQuery.entityName + ' created.', 'Dismiss');
    });
  }

  deleteObject(r: any): void {
    if(confirm('Are you sure you want to delete \'' + r.Contact['DisplayName'] + '\' ?')) {
      this.storeService.delete(this.entityQuery.entityName, r[this.entityQuery.entityName + 'Id']).subscribe(res => {
        this.refresh();
        this._snackBar.open(this.entityQuery.entityName + ' deleted.', 'Dismiss');
      });
    }
  }
}
