import { Directive, ElementRef, Renderer2, Input, Output, HostListener, EventEmitter, OnInit } from '@angular/core'
import { HttpClient, HttpHeaders, HttpErrorResponse } from '@angular/common/http';
import { formatCurrency, formatNumber } from '@angular/common'
import { TimeoutInfo } from 'rxjs';

import { ApiService } from 'src/app/api.service';
import { StaticStorageService } from 'src/app/static-storage.service';

@Directive({
  selector: '[valueStream]'
})
export class ValueStreamDirective implements OnInit {

    @Input() valueStreamDelay: number = 30000;
    @Input() valueStreamPoll: boolean = false;
    @Input() valueStreamColor: string = '#45df5a';
    @Input() valueStreamAnimate: boolean = true;

    @Input() entityName: string = '';
    @Input() entityNameRaw: string = '';
    @Input() entityParamFilter: any;
    @Input() entityParamCount: any;
    @Input() entityValueName: string = '';
    @Input() entityAuthorization: string = '';
    @Input() entityValueDataType: string = 'string';

    @Input() entityUseCount: boolean = false;

    @Output() valueStreamOnUpdate: EventEmitter<any> = new EventEmitter<any>(); //() => void = () => {};

    _resultSet:any[] = [];
    _activeStorage: any = {};

    constructor(
        private ref: ElementRef, 
        private renderer: Renderer2,
        private apiService: ApiService
    ) {
        this._activeStorage = StaticStorageService.getInstance();
    }

    get ActiveStorage(): any {
        return this._activeStorage;
    }

    ngOnInit(): void {
        this.refreshView();
    }

    refreshView(): void {
        if(this.entityName == '' && this.entityNameRaw == '') {
            return;
        }

        this.renderer.removeClass(this.ref.nativeElement, 'run');

        let callbackError: Function = (error: any) => {
            this.renderer.addClass(this.ref.nativeElement, 'run');

            this.ref.nativeElement.innerHTML = '<span class=\'font-md italic\'>' + error.statusText + '</span>';
            this.ActiveStorage[this.entityName] = '<span class=\'font-md italic\'>' + error.statusText + '</span>';
        };

        if(this.entityName !='') {

            if((this.entityName in this.ActiveStorage)) {
                this.ref.nativeElement.innerHTML = this.ActiveStorage[this.entityName];
            }


            this.apiService.get(this.entityName, { filter: this.entityParamFilter, count: this.entityParamCount }, { headers: new HttpHeaders( { 'Authorization': 'Bearer ' + this.entityAuthorization } ) }, callbackError).subscribe(resp => {
                this._resultSet = resp.value;

                if(this.entityUseCount) {
                    this.ref.nativeElement.innerHTML = resp["@odata.count"];
                    this.ActiveStorage[this.entityName] = resp["@odata.count"];
                }
                else if(this.entityValueName != '') {
                    this.ref.nativeElement.innerHTML = this._resultSet[0][this.entityValueName];
                    this.ActiveStorage[this.entityName] = this._resultSet[0][this.entityValueName];
                }

                if(this.valueStreamPoll) {
                    setTimeout(() => {
                        this.refreshView();
                    }, this.valueStreamDelay);
                }

                this.renderer.addClass(this.ref.nativeElement, 'run');

                console.debug('valueStream');
                console.debug(resp);
            });
        }
        else if(this.entityNameRaw != '') {
            this.apiService.getRaw(this.entityNameRaw, { headers: new HttpHeaders( { 'Authorization': 'Bearer ' + this.entityAuthorization } ) }, callbackError).subscribe(resp => {
                let value = '';
                this._resultSet = resp.body;

                if(this.entityValueName != '' && this._resultSet) {
                    value = this._resultSet[0][this.entityValueName];
                    if(this.entityValueDataType == 'money') {
                        value = formatCurrency(parseFloat(value), 'en-US', '$');
                    }
                    else if(this.entityValueDataType == 'decimal') {
                        value = formatNumber(parseFloat(value), 'en-US');
                    }

                    this.renderer.addClass(this.ref.nativeElement, 'run');

                    this.ref.nativeElement.innerHTML = value;
                    this.ActiveStorage[this.entityName] = value;

                    if(this.valueStreamPoll) {
                        setTimeout(() => {
                            this.refreshView();
                        }, this.valueStreamDelay);
                    }
                }
            });
        }
    }
}

