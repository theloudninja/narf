import { Component, Input, Inject, OnDestroy, OnInit, ViewChild, Renderer2, AfterViewInit, ElementRef} from '@angular/core';

import { AppStateInfo } from '../../app-state-info';
import { EventHubService } from '../../event-hub.service';

import { MatProgressSpinner } from '@angular/material/progress-spinner';
import { MatDialog, MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { COMMA, ENTER } from '@angular/cdk/keycodes';

import { DialogGenericComponent } from '../../dialog-generic/dialog-generic.component';

@Component({
  selector: 'app-view-admin-home',
  templateUrl: './view-admin-home.component.html',
  styleUrls: ['./view-admin-home.component.css'],
})
export class ViewAdminHomeComponent implements OnInit {
  
  appStateInfo: AppStateInfo = new AppStateInfo();
  eventHubService: EventHubService =  EventHubService.getInstance();

  constructor() {
  }

  ngOnInit(): void {
  }

  ngAfterViewInit(): void {
    this.init();
  }

  public init(): void {

  }
}
