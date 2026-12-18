import { Component, OnInit } from '@angular/core';

import { FormBuilder } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Renderer2, NgZone } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';

import { RouterLink } from '@angular/router';

import { Util } from '../Util';
import { NarfBaseComponent } from '../narf-base-component';
import { AuthenticationService } from '../auth';
import { NarfService } from '../service/narf.service';
import { EntityQueryInfo } from '../entity';

@Component({
  selector: 'app-view-dashboard',
  imports: [RouterLink],
  templateUrl: './view-dashboard.component.html',
  styleUrls: ['./view-dashboard.component.css'],
  standalone: true
})
export class ViewDashboardComponent extends NarfBaseComponent implements OnInit {

  _randomNumber: number = Util.randomi(1,3);

  constructor(
    protected formBuilder: FormBuilder,
    protected route: ActivatedRoute,
    private zone: NgZone,
    protected override _router: Router,
    protected override _renderer: Renderer2,
    protected _snackbar: MatSnackBar,
    protected override _narfService: NarfService,
    protected _authenticationService: AuthenticationService
  ) {
    super(new EntityQueryInfo('', {}), _router, _renderer, _snackbar, _narfService);
  }
}
