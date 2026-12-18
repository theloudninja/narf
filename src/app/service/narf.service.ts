import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { catchError, map, tap } from 'rxjs/operators';
import { HttpEventType, HttpHeaders } from '@angular/common/http';
import { Subscription } from 'rxjs';

import { environment as env } from '../../environments/environment';
import { BaseService } from './base.service';

@Injectable()
export class NarfService extends BaseService {

    private urlNarfApi: string = env.apiConfig.narfApiUri;

    getAstat(options: any = {}, callbackError: Function = () => {}): Observable<any> {
      return super.getRaw(this.urlNarfApi + 'narf/getastat', options, callbackError);
    }

    getSettings(options: any = {}, callbackError: Function = () => {}): Observable<any> {
      return super.getRaw(this.urlNarfApi + 'narf/getSettings', options, callbackError);
    }

    getAll(body: any, options: any = {}, callback: Function = (error: any) => {}): Observable<any> {
      return super.postRaw(this.urlNarfApi + 'narf/getAll', body, options, callback);
    }

    getEntity(entityName: string, queryParams: any = {}, options: any = {}, callback: Function = (error: any) => {}): Observable<any> {
      if(env.enableDebugMode) {
        // console.debug('NarfService.getEntity: ' + entityName);
      }
      return super.postRaw(`${this.urlNarfApi}narf/get${entityName}`, queryParams, options, callback);
    }

    updateEntity(entityName: string, body: any, options: any = {}, callback: Function = (error: any) => {}): Observable<any> {
      if(env.enableDebugMode) {
        // console.debug('NarfService.updateEntity: ' + entityName);
      }
      return super.postRaw(`${this.urlNarfApi}narf/update${entityName}`, body, options, callback);
    }

    insertEntity(entityName: string, body: any, options: any = {}, callback: Function = (error: any) => {}): Observable<any> {
      if(env.enableDebugMode) {
        // console.debug('NarfService.insertEntity: ' + entityName);
      }
      return super.postRaw(`${this.urlNarfApi}narf/insert${entityName}`, body, options, callback);
    }

    updateUserCache(body: any, options: any = {}, callback: Function = (error: any) => {}): Observable<any> {
      if(env.enableDebugMode) {
        // console.debug('NarfService.updateUserCache: ' + body);
      }
      return super.postRaw(`${this.urlNarfApi}narf/updateusercache`, body, options, callback);
    }

    submitForm(body: any, options: any = {}, callback: Function = (error: any) => {}): Observable<any> {
      return super.postRaw(`${this.urlNarfApi + 'narf/submitForm'}`, body, options, callback);
    }

    postUploadFile(entityName: string, formData: FormData, options: any = {}, url: string | undefined = undefined, uploadResponse: Function = () => {}, uploadProgress: Function = () => {}, filename: string = ""): Observable<any> {
  
      url = url || (`${this.urlNarfApi}narf/insert${entityName}`);

      return new Observable<any>(obs => {
          const upload$ = super.observePostRaw(url, formData, options);
          
          // DEBUG
          // alert(Array.from(formData.entries()).length);

          let uploadSub: Subscription = upload$.subscribe(event => {
            if (event.type == HttpEventType.UploadProgress) {
              let percent: number = 0;
              percent = Math.round(100 * (event.loaded / event.total));
              uploadProgress(event, percent);
            }
            else if(event.type == HttpEventType.Response) {
              // DEBUG
              // alert('Upload complete');
              if(env.enableDebugMode) {
                console.debug('response');
                console.debug(event);
              }
              uploadResponse(event, event.status);
              if(event.status == 200) {
                // DEBUG
                // console.debug('calling upload success');
                // uploadSuccess(event.body.body);
                // http://localhost:5455/api/getfilestream?file_id=10d116de-9460-4c9e-a12b-7265ac5a7318
              }
            }
        });
      });
  }

  getFile(fileID: string, options: any = {}, callback: Function = (error: any) => {}): Observable<any> {
    let url: string = `${this.urlNarfApi}getdocumentfile?fileID=${encodeURIComponent(fileID)}`;
    return super.getRaw(url, options, callback);
  }
}

