import { Injectable, Component, Input, Output, EventEmitter, OnInit, OnDestroy, ElementRef } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError, map, tap } from 'rxjs/operators';

import { Uuid } from './Util';
import { Util } from './Util';
import { environment } from '../environments/environment';
import { BaseService } from './base.service';

@Injectable()
export class ApiService extends BaseService {
    private urlRmd: string = environment.apiUrl + 'it/';

    getAstat(options: any = {}): Observable<any> {
      return super.getRaw(this.urlRmd + 'astat', options);
    }
}
