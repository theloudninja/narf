import { Component, OnInit } from '@angular/core';

import { Util } from '../Util';

import { AppStateInfo } from '../app-state-info';

@Component({
  selector: 'app-view-dashboard',
  templateUrl: './view-dashboard.component.html',
  styleUrls: ['./view-dashboard.component.css']
})
export class ViewDashboardComponent implements OnInit {
  _appStateInfo: AppStateInfo;

  _randomNumber: number = Util.randomi(1,3);

  constructor(
    
  ) {
    this._appStateInfo = new AppStateInfo();
  }

  ngOnInit(): void {
    // alert(this._randomNumber);
  }

}
