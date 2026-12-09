import { Component, Input, Output, EventEmitter, OnInit, OnDestroy, AfterContentInit, AfterViewInit, ElementRef } from '@angular/core';
import { Uuid } from './Util';
import { UserAgent } from './Util';

import { EventHubService } from './event-hub.service';
import { StaticStorageService } from './static-storage.service';
import { MsalService, MsalModule, MsalBroadcastService, MSAL_INSTANCE } from '@azure/msal-angular';

@Component({
  template: ''
})
export abstract class BaseComponent implements OnInit, OnDestroy, AfterContentInit, AfterViewInit {

    _context: any;
    _eventHubService: EventHubService;
    _activeAccount: any;
    _rmdJs: any;

    constructor(private msalInstance: MsalService) {

        this._eventHubService = EventHubService.getInstance();
        this._rmdJs = window.eval('rmd');
        this._activeAccount = this.msalInstance.instance.getActiveAccount();
    }

    ngOnInit(): void {
        
    }

    ngAfterContentInit(): void {

    }

    ngAfterViewInit(): void {

    }

    ngOnDestroy(): void {
        
    }

    init(): void {
    }

    refresh(): void {
        
    }

    public get ActiveAccount(): any {
        return this._activeAccount;
    }

    public get EventHub(): EventHubService {
        return this._eventHubService;
    }

    public get RmdJs(): any {
        return this._rmdJs;
    }

    public getUserDisplayName(): string {
        return this._activeAccount ? this._activeAccount.name : '';
    }
}
