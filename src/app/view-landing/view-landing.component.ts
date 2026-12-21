import { inject, Component, OnInit, Renderer2, NgZone, signal, AfterContentInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { FormControl, FormGroup, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Observable, ObservableInput } from 'rxjs';
import { take, first, filter, takeUntil } from 'rxjs/operators';

import { MsalService, MsalModule, MsalBroadcastService, MSAL_INSTANCE } from '@azure/msal-angular';
import { AccountInfo, AuthenticationResult, BrowserUtils, InteractionStatus, InteractionType, EventType, EventMessage } from '@azure/msal-browser';


import { MatSnackBar } from '@angular/material/snack-bar';

import { AuthenticationService } from '../auth';
import { environment as env } from '../../environments/environment';

import { NarfLogIn } from '../narf-log-in/narf-log-in';
import { NarfBaseComponent } from '../narf-base-component';
import { NarfService } from '../service/narf.service';
import { C } from '@angular/cdk/keycodes';
import { EntityQueryInfo } from '../entity';
import { userDefault } from '../dictionary';
import { Util as _Util } from '../Util';

@Component({
  selector: 'app-view-landing',
  templateUrl: './view-landing.component.html',
  styleUrls: ['./view-landing.component.css'],
  imports: [NarfLogIn, CommonModule, ReactiveFormsModule, RouterLink],
  standalone: true
})
export class ViewLandingComponent extends NarfBaseComponent implements AfterContentInit {
  loading = false;
  submitted = false;
  loginStatus = 'LOGIN_UNKNOWN';
  error = '';
  public loginForm!: FormGroup;

  private readonly msalService = inject(MsalService);
  private readonly msalBroadcastService = inject(MsalBroadcastService);

  constructor (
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
      // redirect to home if already logged in
      // if (this._authenticationService.userContext.isAuthenticated) {
      //     // this.router.navigate([environment.pageHomeUrl]);
      // }

      var self = this;

      this.loginForm = this.formBuilder.group({
          login_username: ['', Validators.required],
          login_password: ['', Validators.required]
      });

    this.eventHub.userLoggedIn$.subscribe(result => {
      console.debug('ViewLandingComponent: User logged in event received:');
      // this.isAuthenticatedSignal.set(this._authenticationService.userContext.isAuthenticated);
      // alert(self._msalService.instance.getActiveAccount());
      self._isAuthenticatedSignal.set(true);


      let fSetUser = (account: AccountInfo, result: AuthenticationResult) => {
          // DEBUG
          // alert('fSetUser: result: ' + result);

          if (self.canDebug) {
            console.debug('fSetUser: account: ', account, 'result: ', result);
          }

          let user = this.appState.userContext,
          name = account.name || '',
          accessTokenCached = this.appState.userContext && !_Util.isEmpty(this.appState.userContext.accessToken) ? this.appState.userContext.accessToken : '',
          accessToken = (result && result.accessToken) ? result.accessToken : accessTokenCached;

          user.isAuthenticated = true;
          user.accessToken = accessToken;
          user.firstName = name?.split(' ')[0] || '';
          user.lastName = name?.split(' ')[1] || '';
          user.displayName = account.name || '';
          user.username = account.username || '';
          user.userId = account.localAccountId || '';

          // alert(`setting user: ${JSON.stringify(user)}`);

          self.updateUser(user);
          self._activeUserSignal.set(user);

          if (result) {
            this.appState.userContext.accessToken = result.accessToken;
            this.appState.state.session['msalAccount'] = JSON.stringify(result.account || account);
          }

          this._isAuthenticatedSignal.set(true);
      };


      // alert(self._msalService.instance.getAllAccounts().length);
      if(self._msalService.instance.getAllAccounts().length > 0) {
        self._msalService.instance.setActiveAccount(self._msalService.instance.getAllAccounts()[0]);
        fSetUser(self._msalService.instance.getAllAccounts()[0], result);
      }
      // alert(self._isAuthenticatedSignal());
      console.debug(result);
    });

    this.eventHub.userLoggedOut$.subscribe(result => {
      console.debug('ViewLandingComponent: User logged out event received:');
      // this._isAuthenticatedSignal.set(false);
      // this.isAuthenticatedSignal.set(this._authenticationService.userContext.isAuthenticated);
      console.debug(result);
    });

    this.msalProgressSubscription = this.eventHub.get('msalProgress').observable$.subscribe({
        next: (status) => {
            if(this._canDebug()) {
                console.debug('ViewLandingComponent: msalProgress event received: ' + JSON.stringify(status));
            }
            // this._isAuthenticatedSignal.set(this._msalService.instance.getActiveAccount()!=null);
        }
    });
  }

  override ngOnInit(): void {
    // DEBUG
    // console.debug(this._appStateInfo.accessToken);
    // console.debug(JSON.stringify(this._appStateInfo.msalAccount));
    super.ngOnInit();
    // console.debug('ActiveUser:');
    // console.debug(this.activeUser);
    // console.debug('IsAuthenticated: ' + this.isAuthenticated);
  }

  override ngAfterContentInit(): void {
    super.ngAfterContentInit();
    // this._isAuthenticatedSignal.set(this.msalService.instance.getActiveAccount()!=null);
  }

  override ngAfterViewInit(): void {
    super.ngAfterViewInit();
    if(this.msalService.instance.getActiveAccount()) {
      this._isAuthenticatedSignal.set(this.msalService.instance.getActiveAccount()!=null);
    }
  }

  public initAuthenticatedSignal(): void {
    // this._isAuthenticatedSignal.set(this.msalService.instance.getActiveAccount()!=null);
  }

  // override get isAuthenticated(): boolean {
  //   alert('isAuthenticated: ' + this.activeUser);
  //   return this.activeUser.isAuthenticated;
  // }

  get f() { return this.loginForm.controls; }

  onSubmit(): void {
      this.submitted = true;

      if (this.loginForm.invalid) {
          return;
      }

      this.error = '';
      this.loading = true;
      this._authenticationService.login(this.f['login_username'].value, this.f['login_password'].value, 'SESSION123')
          .pipe(first())
          .subscribe({
              next: (user) => {
                  // get return url from route parameters or default to '/'
                  const returnUrl = this.route.snapshot.queryParams['returnUrl'] || env.msalConfig.REDIRECT_URI_AFTER_LOGIN;
                  // console.debug('(landing): navigating to: ' + returnUrl);

                  if(user && user.userId != '') {
                    this.loginStatus = 'LOGIN_SUCCESS';
                    this._router.navigate([returnUrl]);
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
      // DEBUG
      // alert((environment.authUrlUseHttps ? 'https' : 'http' ) + "://" + this._appStateInfo.hostName + ((environment.authUrlUsePort==true && this._appStateInfo.hostPort != '') ? ':' + this._appStateInfo.hostPort : '' ) + environment.authUrlPath);
      // alert('log in redirect');

        await this.msalBroadcastService.inProgress$
        .pipe(
          filter((status: InteractionStatus) => status === InteractionStatus.None),
        )
        .subscribe(async () => {
          // Redirects after clicking the "Sign In" button.

          // console.debug('(landing) redirecting to login page');

          let url = (env.msalConfig.AUTH_URI_USE_HTTPS ? 'https' : 'http' ) + "://" + this.appState.hostName + ((env.msalConfig.AUTH_URI_USE_PORT==true && this.appState.hostPort != '') ? ':' + this.appState.hostPort : '' ) + env.msalConfig.AUTH_URI;

          // DEBUG
          // alert('(landing) redirect: ' + url);
          // alert(JSON.stringify(env.msalConfig.SCOPES));
          this.msalService.instance.loginRedirect({
            // TESTING
            // scopes: ['user.read', 'openid', 'profile'],
            // scopes: ['api://69a77779-2f23-4356-a761-1bccfc11359e/VMS.Read.All'],
            // scopes: ['user.read', 'openid', 'profile', 'VMS.Read.All'],

            scopes: env.msalConfig.SCOPES,
            redirectUri: url
          });
        });
  }

  async logOut() {
    try {
      delete this.appState.state.session['astat'];
    }
    catch
    {

    }
    this.updateUser(userDefault);

    let url = (env.msalConfig.AUTH_URI_USE_HTTPS ? 'https' : 'http' ) + "://" + this.appState.hostName + ((env.msalConfig.AUTH_URI_USE_PORT==true && this.appState.hostPort != '') ? ':' + this.appState.hostPort : '' ) + env.msalConfig.REDIRECT_URI_AFTER_LOGOUT;

    // DEBUG
    //alert('(landing) logout redirect: ' + url);

    await this.msalService.instance.logoutRedirect({
      postLogoutRedirectUri: url
    });
  }
}
