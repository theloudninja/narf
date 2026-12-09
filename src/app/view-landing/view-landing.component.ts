import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Observable, ObservableInput } from 'rxjs';
import { first, filter, takeUntil } from 'rxjs/operators';

import { AuthenticationService } from '../_auth';
import { environment } from '../../environments/environment';

import { MsalService, MsalModule, MsalBroadcastService, MSAL_INSTANCE } from '@azure/msal-angular';
import { AuthenticationResult, BrowserUtils, InteractionStatus, InteractionType, EventType, EventMessage } from '@azure/msal-browser';

import { AppStateInfo } from '../app-state-info';

@Component({
  selector: 'app-view-landing',
  templateUrl: './view-landing.component.html',
  styleUrls: ['./view-landing.component.css']
})
export class ViewLandingComponent implements OnInit {
  loading = false;
  submitted = false;
  loginStatus = 'LOGIN_UNKNOWN';
  error = '';
  public _appStateInfo: AppStateInfo = new AppStateInfo();
  public loginForm!: FormGroup;

  constructor (
      private formBuilder: FormBuilder,
      private route: ActivatedRoute,
      private router: Router,
      private authenticationService: AuthenticationService,
      private msalService: MsalService,
      private msalBroadcast: MsalBroadcastService
  ) {
      // redirect to home if already logged in
      if (this.authenticationService.userValue.isLoggedIn) {
          this.router.navigate([environment.pageHomeUrl]);
      }
  }

  ngOnInit(): void {
    // DEBUG
    // console.debug(this._appStateInfo.accessToken);
    // console.debug(JSON.stringify(this._appStateInfo.msalAccount));

      this.loginForm = this.formBuilder.group({
          login_username: ['', Validators.required],
          login_password: ['', Validators.required]
      });

  }

  get f() { return this.loginForm.controls; }

  onSubmit(): void {
      this.submitted = true;

      if (this.loginForm.invalid) {
          return;
      }

      this.error = '';
      this.loading = true;
      this.authenticationService.login(this.f['login_username'].value, this.f['login_password'].value)
          .pipe(first())
          .subscribe({
              next: (user) => {
                  // get return url from route parameters or default to '/'
                  const returnUrl = this.route.snapshot.queryParams['returnUrl'] || environment.pageHomeUrl;
                  // console.debug('(landing): navigating to: ' + returnUrl);

                  if(user && user.userId != '') {
                    this.loginStatus = 'LOGIN_SUCCESS';
                    this.router.navigate([returnUrl]);
                  }
                  else {
                    this.loginStatus = 'LOGIN_FAILED';
                  }
              },
              error: error => {
                  this.error = error;
                  this.loading = false;
              }
          });
  }

  async logIn() {
    // alert((environment.authUrlUseHttps ? 'https' : 'http' ) + "://" + this._appStateInfo.hostName + ((environment.authUrlUsePort==true && this._appStateInfo.hostPort != '') ? ':' + this._appStateInfo.hostPort : '' ) + environment.authUrlPath);

    await this.msalService.instance.loginRedirect({
      // TESTING
      // scopes: ['user.read', 'openid', 'profile'],
      // scopes: ['api://69a77779-2f23-4356-a761-1bccfc11359e/AltraAPIRetail.Read.All'],
      // scopes: ['user.read', 'openid', 'profile', 'AltraAPIWholesale.Read.All'],

      scopes: environment.msalScopes,
      redirectUri: (environment.authUrlUseHttps ? 'https' : 'http' ) + "://" + this._appStateInfo.hostName + ((environment.authUrlUsePort==true && this._appStateInfo.hostPort != '') ? ':' + this._appStateInfo.hostPort : '' ) + environment.authUrlPath
   });
  }

  async logOut() {
    await this.msalService.instance.logoutRedirect();
  }
}
