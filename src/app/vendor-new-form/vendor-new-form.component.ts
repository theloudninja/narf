import { ViewEncapsulation, ViewChild, ViewChildren, ViewRef, ViewContainerRef, ContentChildren, QueryList, Renderer2} from '@angular/core';
import { Component, OnInit, OnDestroy, ElementRef, TemplateRef, Input, Output, EventEmitter, AfterContentInit, AfterViewInit } from '@angular/core';
import { ChildrenOutletContexts, ActivatedRoute, ActivationStart, Router, RouterOutlet, NavigationEnd } from '@angular/router';
import { first, filter, takeUntil } from 'rxjs/operators';
import { Observable, ObservableInput, Subscription, of, pipe } from 'rxjs';
import { Buffer } from 'buffer';
import { HttpClient, HttpHeaders, HttpErrorResponse, HttpEventType } from '@angular/common/http';

import { AppStateInfo } from '../app-state-info';

import { MatSnackBar } from '@angular/material/snack-bar';
import { Sort, MatSortModule } from '@angular/material/sort';

import { ApiService } from 'src/app/api.service';
import { EventHubService } from '../event-hub.service';
import { Util, Device, Uuid } from '../Util';

import { environment } from '../../environments/environment';

import { DialogGenericComponent, DialogInstance } from '../dialog-generic/dialog-generic.component';
import { BadgeSavingComponent } from '../badge-saving/badge-saving.component';
import { StageAnimationComponent } from '../stage-animation/stage-animation.component';
import { Element } from '@angular/compiler';
import { ValidatorCollector, ValidatorDirective } from '../validator.directive';

@Component({
  selector: 'app-vendor-new-form',
  templateUrl: './vendor-new-form.component.html',
  styleUrls: ['./vendor-new-form.component.css']
})
export class VendorNewFormComponent implements OnInit, AfterViewInit {

  _window: any = window;
  _document: any = document;
  _environment: any = environment;
  _appStateInfo: AppStateInfo;

  _properties: any[] = [
    {
      code: 'PRH',
      name: 'Prince Resorts Hawaii',
      image: '/assets/images/logo-prh-stacked.svg',
      cssClass: '',
      selected: false
    },
    {
      code: 'PW',
      name: 'Price Waikiki',
      image: '/assets/images/logo-pw.svg',
      cssClass: '',
      selected: false
    },
    {
      code: 'WHBR',
      name: 'Westin Hapuna Beach Resort',
      image: '/assets/images/logo-whbr-stacked.svg',
      cssClass: '',
      selected: false
    },
    {
      code: 'MKBH',
      name: 'Mauna Kea Beach Hotel',
      image: '/assets/images/logo-mkbh-stacked.svg',
      cssClass: '',
      selected: false
    },
    {
      code: 'MKRESIDENCES',
      name: 'Mauna Kea Residences',
      image: '/assets/images/logo-mkresidences-stacked.svg',
      cssClass: '',
      selected: false
    },
  ];

  _hawaiiCounties: any[] = [
    {
      code: 'COUNTY_HAWAII',
      name: 'Hawaii County'
    },
    {
      code: 'COUNTY_HONOLULU',
      name: 'Honolulu County'
    },
    {
      code: 'COUNTY_KAUAI',
      name: 'Kauai County'
    },
    {
      code: 'COUNTY_MAUI',
      name: 'Maui County'
    }
  ];


  _workingForm: any = {
    vendorRequestId: '',
    propertyCode: '',
    vendorName: '',
    vendorAddress1: '',
    vendorAddress2: '',
    vendorAddress3: '',
    vendorAddress4: '',
    vendorCity: '',
    vendorStateProvince: '',
    vendorPostalCode: '',
    vendorCountryCode: '',
    workingWithFirstName: '',
    workingWithLastName: '',
    workingWithEmailAddress: '',
    contactFirstName: '',
    contactLastName: '',
    contactTitle: '',
    contactEmailAddress: '',
    submitterFirstName: '',
    submitterLastName: '',
    submitterTitle:'',
    ceoFirstName: '',
    ceoLastName: '',
    ceoTitle:'',
    billContactSalutation: '',
    billContactFirstName: '',
    billContactLastName: '',
    billContactDepartment:'',
    billContactEmailAddress:'',
    billContactPhone:'',
    billContactFax:'',
    hqAddress1: '',
    hqAddress2: '',
    hqAddress3: '',
    hqAddress4: '',
    hqCity: '',
    hqStateProvince: '',
    hqPostalCode: '',
    hqCountryCode: '',
    salesContactFirstName: '',
    salesContactLastName: '',
    salesContactTitle: '',
    salesContactDepartment: '',
    salesContactEmailAddress: '',
    salesContactPhone: '',
    salesContactFax: '',
    is1099Required: false,
    taxIdFederal: '',
    taxIdSsn: '',
    w9Attached: false,
    codeOfConductCompleted: false,
    registeredBusinessHawaii: false,
    hawaiiGeNumber: '',
    weAreLocalBusinessHawaii: false,
    hawaiiCounty: '',
    supportEnvironmentalConservation: false,
    adhereHawaiiEnvironmentLaws: false,
    adhereToSupplierCodeConductPolicy: false
  };

  @ViewChild(DialogGenericComponent, {static: true}) _dialog!: DialogGenericComponent;
  @ViewChild('formW9File', { static: true }) _formW9File!: ElementRef;
  @ViewChild('formSupplierCodeOfConductFile', { static: true }) _formSupplierCodeOfConductFile!: ElementRef;
  @ViewChild(BadgeSavingComponent, {static: true}) badgeSaving!: BadgeSavingComponent;
  @ViewChild(StageAnimationComponent, {static: true}) stageAnimation!: StageAnimationComponent;

  @ViewChildren(ValidatorDirective) _validators!: QueryList<ValidatorDirective>

  constructor(
    private _el: ElementRef,
    public _apiService: ApiService,
    private _router: Router,
    public _renderer: Renderer2
  ) {
    this._appStateInfo = new AppStateInfo();
  }

  ngOnInit(): void {
    this._initForm();

    // TESTING
    // setTimeout(() => {
    //   this.stageAnimation.show({ duration: 300000 });
    // }, 2000);
  }

  ngAfterViewInit(): void {
    this._initValidators();
  }

  private _initForm(): void {
    this._properties.forEach((value, index, array) => {
      this.unselectProperty(value);
    });

    for(let key in this._workingForm) {
      if(typeof this._workingForm[key] == 'string') {
        this._workingForm[key] = '';
      }
      else if(typeof this._workingForm[key] == 'boolean') {
        this._workingForm[key] = false;
      }
    }

    this._workingForm.vendorRequestId = Uuid.create();
  }

  _initValidators(): void {
    var collector = new ValidatorCollector();

    this._validators.forEach((item: ValidatorDirective, index: number, array: ValidatorDirective[]) => {
      item.validatorCollector = collector;
      collector.Validators.push(item);
      // console.debug('_initValidators(): added: ' + item.GetRef.nativeElement.name + '(has group name:' + item.validatorGroup + ')');
    });
  }

  _reset(): void {
    this.badgeSaving.hide();
  }

  _affirmForm(): boolean {
    let isValid: boolean = true;

    for(let i:number = 0; i < this._validators.length; i++) {
      let currentValidator:ValidatorDirective = this._validators.toArray()[i] || null;

      if(!currentValidator.IsValueCompleted() && currentValidator.validatorRequired) {
        console.debug('incomplete fields: ' + currentValidator.GetRef.nativeElement.name);
        isValid = false;
        currentValidator.trigger(null, 0);
      }
      else {
        console.debug('other fields: ' + currentValidator.GetRef.nativeElement.name + ' (value:' + currentValidator.GetRef.nativeElement.value + ')');
      }
    };

    if(!this._workingForm.w9Attached || !this._workingForm.codeOfConductCompleted) {
      isValid = false;
    }

    return isValid;
  }

  selectProperty(property: any): void {
    property.selected = !property.selected;
    property.cssClass = (property.selected ? 'bg-fafafa shadowed-sm-light' : '');
  }

  unselectProperty(property: any): void {
    property.selected = false;
    property.cssClass = '';
  }

  sendForm(): void {
    var self = this;
    let validationMessage: string = 'There are still some required fields left to complete.';

    if(!self._affirmForm()) {
      if(!this._workingForm.codeOfConductCompleted || !this._workingForm.w9Attached) {
        validationMessage+='<p>Also, make sure you:</p>';
      }
      if(!this._workingForm.codeOfConductCompleted) {
        validationMessage+='<p>&#149;&nbsp;Sign the Code of Conduct</p>';
      }
      if(!this._workingForm.w9Attached) {
        validationMessage+='<p>&#149;&nbsp;Upload a W-9 form</p>';
      }

      let dialog_validation = this._dialog.get('INFO', null, validationMessage);
      return;
    }

    this._dialog.Config = { width: '40em' };
  

    let hc: HTMLCollectionOf<any> = document.getElementsByClassName('invalid');

    // for(let i: number = 0;i < hc.length; i++) {
    //   let item = hc[i];

    //   if(item.tagName === 'INPUT') {
    //     alert('please correct the error on the form. length: ' + hc.length);
    //     return;
    //   }
    // }

    // return;

    let dialog_confirm = this._dialog.get('CONFIRM', null, 'Are you sure you want to submit this form?', '', 'Yes', 'No');
    dialog_confirm.Ref.afterClosed().subscribe(result => {
      if(result) {
        let properties: string[] = [];

        for(let i:number = 0; i < self._properties.length; i++) {
          if(!self._properties[i].selected) {
            continue;
          }

          properties.push(self._properties[i].code);
        }

        self._workingForm.propertyCode = properties.join(',');

        self.badgeSaving.show({ modal: true });

        let callbackError: Function = (err: any) => {
          console.debug(err);
          let dialog_error = this._dialog.get('INFO', null, 'Whoops, we got an error:' +  err.message);
          dialog_error.Ref.afterClosed().subscribe(result => {
            if(result) {
              this._reset();
            }
          });
        };

        self._apiService.postRaw(environment.apiEnterpriseApiUrl + 'pf/createvendor', self._workingForm, { headers: new HttpHeaders( { 'Authorization': 'Bearer ' + self._appStateInfo.accessToken, 'Content-Type': 'application/json' } ) }, callbackError).subscribe((resp) => {
          
          setTimeout(() => {
            self.badgeSaving.hide();
            
            if(resp) {
              this.stageAnimation.show({ duration: 4500 });

              setTimeout(()=> {
                this._initForm();
              }, 2000);
            }
          }, 5000);
        });
      }
      else {
        
      }
    });
  }

  readyForCodeOfConduct(): boolean {
    if(this._workingForm.billContactEmailAddress !== '' 
        && this._workingForm.submitterFirstName !== ''
        && this._workingForm.submitterLastName !== ''
        && this._workingForm.vendorName !== ''
        && this._workingForm.submitterTitle !== '') {
          return true;
        }

    return false;
  }

  openCodeOfConduct(): void {
    var self = this;

    this._window.docuSignClick.Clickwrap.render({
      environment: 'https://demo.docusign.net',
      // accountId: '843a3289-bc7c-4a6c-9303-d68876ecab30', // gerick
      // clickwrapId: 'e38d5c5f-160f-4d02-9007-c1180de46f7e',    
      accountId: '235467f6-49c7-4dec-a05a-418b7625f1e3', // greg@greggreene.net
      clickwrapId: '434cbac1-19c3-417b-bc7c-ffbee0fb8fbc',
      clientUserId: self._workingForm.billContactEmailAddress,
      documentData: {
          fullName: self._workingForm.submitterFirstName + ' ' + self._workingForm.submitterLastName,
          email: self._workingForm.billContactEmailAddress,
          company: self._workingForm.vendorName,
          title: self._workingForm.submitterTitle,
          date: new Date().toDateString()
      },onAgreed: function() {
        self._workingForm.codeOfConductCompleted = true;
      }
    }, '#ds-clickwrap');
  }

  selectW9Form(): void {
    const file = this._formW9File.nativeElement;
    const event = new MouseEvent("click");
    file.dispatchEvent(event);
  }

  onFileSelected(event: any, fileUseType: string) {
    const file:File = event.target.files[0];

    var _ = this;
  
    if (file) {
        let filename: string = file.name;
        // this._storeImageState = 'UPLOADING';
        this.uploadFile(file,  environment.apiEnterpriseApiUrl + 'pf/uploadfilemultipart', fileUseType,
        (event: any, status: number) => {
          if(status == 200) {
            // event.body.body[0].FileId;
          }
        }, 
        (event: any, percent: number) => {
    
        }, filename).subscribe((r) => {
  
        });
    }
}

uploadFile(blob: Blob, uploadUrl: string, fileUseType: string, uploadResponse: Function, uploadProgress: Function, filename: string = ""): Observable<any> {
  return new Observable<any>(obs => {
    var self = this;
    let formData = new FormData();

    blob.arrayBuffer().then((buffer: ArrayBuffer) => {
      let blobTransmit: Blob = new Blob([Buffer.from(buffer).toString('base64')], { type: 'application/octetstream' });

      // console.debug(blob);

      if(filename == '') {
        filename = Util.randomi(1000, 99999999999) + '.jpg';
      }

      formData.append('file_' + filename, blobTransmit, filename);
      formData.append('vendorRequestId_' + filename, this._workingForm.vendorRequestId);
      formData.append('useType_' + filename, fileUseType);

      const upload$ = this._apiService.observePostRaw(uploadUrl, formData,  { 
          reportProgress: true, 
          observe: 'events', 
          headers: new HttpHeaders( { 'Authorization': 'Bearer ' + this._appStateInfo.accessToken } ) 
      });

      self.badgeSaving.show({ modal: false });

      let uploadSub: Subscription = upload$.subscribe(event => {
        if (event.type == HttpEventType.UploadProgress) {
          let percent: number = 0;
          percent = Math.round(100 * (event.loaded / event.total));
          uploadProgress(event, percent);
        }
        else if(event.type == HttpEventType.Response) {
          // DEBUG
          // console.debug('response');
          // console.debug(event);

          self.badgeSaving.hide();

          uploadResponse(event, event.status);
          if(event.status == 200 || event.status == 201) {

            if(fileUseType=='W9') {
              self._workingForm.w9Attached = true;
            }
            else if(fileUseType=='SUPPLIER_CODE_OF_CONDUCT') {
              self._workingForm.supplierCodeOfConductAttached = true;
            }

            // DEBUG
            // console.debug('calling upload success');
            // uploadSuccess(event.body.body);
            // http://localhost:5455/api/qa/getfilestream?file_id=10d116de-9460-4c9e-a12b-7265ac5a7318
          }
        }
    });
    });
  });
  }

}
