import { Component, ViewChild, OnInit } from '@angular/core';
import { HttpHeaders } from '@angular/common/http';
import { ApiService } from '../../api.service';
import { AppStateInfo } from '../../app-state-info';
import { environment } from '../../../environments/environment';
import { DialogGenericComponent, DialogInstance } from '../../dialog-generic/dialog-generic.component';

@Component({
  selector: 'app-view-system-access-options',
  templateUrl: './view-system-access-options.component.html',
  styleUrls: ['./view-system-access-options.component.css'],
  standalone: false
})
export class ViewSystemAccessOptionsComponent implements OnInit {
  @ViewChild(DialogGenericComponent, {static: true}) _dialog!: DialogGenericComponent;

  _appStateInfo: AppStateInfo;
  _options: any[] = [];
  _workingNewOption: any = {
    displayName: ''
  }

  constructor(
    public _apiService: ApiService
  )
  {
    this._appStateInfo = new AppStateInfo();
  }

  ngOnInit(): void {
    this._initData();
  }

  _initData(): void {
    let callbackError: Function = (err: any) => {
      console.debug(err);
      alert(err.error);
    };
  
    console.debug('getOptions()');
    this._apiService.getRaw(environment.apiApiUrl + 'narf/getsystemaccessoptions', { headers: new HttpHeaders( { 'Authorization': 'Bearer ' + this._appStateInfo.accessToken } ) }, callbackError).subscribe(resp => {
      console.debug(resp);
      this._options = resp;
    });
  }

  deleteOption(option: any) {
    let dialogConfirm = this._dialog.get('INFO', null, '<p>This delete option has been disabled.</p><p>(Other objects may rely on this option)</p>');
    dialogConfirm.Ref.afterClosed().subscribe(result => {
      if(result) {
      }
    });
  }

  addOption() {
    if(this._workingNewOption.displayName === '') {
      this._dialog.get('INFO', null, 'Please enter a display name to create a new option.');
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
        let url: string = environment.apiApiUrl + 'narf/addsystemaccessoption?display_name=' + this._workingNewOption.displayName +'&sort=' + (this._options.length + 1) + '';
        this._apiService.getRaw(url, {}, callbackError).subscribe(resp => {
          this._initData();
          this._workingNewOption.displayName = '';
        });
      }
    });
  }

  updateOption(option: any, event: any): void {
    event.stopPropagation();

    let url: string = environment.apiApiUrl + 'narf/updatesystemaccessoption?system_access_option_id=' + option.systemAccessOptionId +'&sort=' + option.sort;

    let callbackError: Function = (err: any) => {
      console.debug(err);
      alert(err.error);
    };
  
    // console.debug('updateRegistration()');
    this._apiService.getRaw(url, { headers: new HttpHeaders( { 'Authorization': 'Bearer ' + this._appStateInfo.accessToken } ) }, callbackError).subscribe(resp => {
      this._initData();
    });
  }

}
