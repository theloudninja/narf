import { signal, inject, ViewEncapsulation, ViewChild, ViewChildren, ViewRef, ViewContainerRef, ContentChildren, Query, QueryList, Renderer2 } from '@angular/core';
import { Component, OnInit, OnDestroy, ElementRef, TemplateRef, Input, Output, EventEmitter, AfterContentInit, AfterViewInit } from '@angular/core';

import { first, filter, takeUntil } from 'rxjs/operators';

import { HttpHeaders, HttpErrorResponse } from '@angular/common/http';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';

import { ActivatedRoute, ActivationStart, Router, RouterOutlet, NavigationEnd } from '@angular/router';
import { Observable, ObservableInput } from 'rxjs';
import { Uuid, Util, Device } from './Util';

import { MatSnackBar } from '@angular/material/snack-bar';
import { MatBottomSheet } from '@angular/material/bottom-sheet';

import { NarfService } from './service/narf.service';

import { dLanguage, dDevToolsConfig, dDevToolsConfigOptions } from './dictionary';

import { MatSelect, MatOption } from '@angular/material/select';
import { MatFormField } from '@angular/material/form-field';
import { MatDialogModule } from '@angular/material/dialog';
import { MatLabel } from '@angular/material/select';
import { FormsModule } from '@angular/forms';

import { MsalService, MsalModule, MsalBroadcastService, MSAL_INSTANCE } from '@azure/msal-angular';
import { AccountInfo, IPublicClientApplication, AuthenticationResult, BrowserUtils, InteractionStatus, InteractionType, EventType, EventMessage, SilentRequest } from '@azure/msal-browser';

import { DialogGenericComponent } from './dialog-generic/dialog-generic.component';
import { FoSecurity } from './service/FoSecurity';
import { MsalLoginResult } from './models/MsalLoginResult';

import { MatRippleHoverDirective } from './mat-ripple-hover.directive';

import { EntityQueryInfo } from './entity';
import { NarfBaseComponent } from './narf-base-component';

import { environment as env } from '../environments/environment';

@Component({
  selector: 'app-root',
  imports: [MatSelect, MatOption, MatFormField, MatLabel, MatDialogModule, MatRippleHoverDirective, DialogGenericComponent, RouterOutlet, RouterModule, CommonModule, FormsModule],
  providers: [ RouterOutlet, NarfService ],
  templateUrl: './app.html',
  styleUrls: ['./app.scss'],
  standalone: true
})
export class App extends NarfBaseComponent {
  protected readonly title = signal('narf');

  _apps: any[] = [];
  _activeFindQuery: string = '';
  _activeUserMode: string = 'normal';

  private readonly msalService = inject(MsalService);
  private readonly msalBroadcastService = inject(MsalBroadcastService);

  // Site search support
  _findResults: any[] = [
    // {},{},{},{},{},
    // {},{},{},{},{},
    // {},{},{},{},{},
    // {},{},{},{},{},
    // {},{},{},{},{},
    // {},{},{},{},{}
  ];

  _util: any = Util;

  applicationsRaw: any;
  viewTemplateName: string = '';
  viewTemplate?: TemplateRef<any>;

  currentRouterOutlet: any = {};
  currentLanguage: string = 'en';

  _destroying$: ObservableInput<any> = new Observable();

  _dateInfo: any = {
    now: new Date().toDateString(),
    year: new Date().getFullYear().toString(),
  };

  private previousPath: string = '';
  private routerState: any = null;
  public routerTransitionState = 'none';
  public devToolsConfig: any = {}
  public devToolsConfigOptions: any = dDevToolsConfigOptions;

  // readonly logs = signal<string[]>([]);
  // private log = (message: string) => this.logs.update(logs => [...logs, `[${new Date().toLocaleTimeString()}] ${message}`]);

  private readonly msalState = inject<IPublicClientApplication>(MSAL_INSTANCE);
  private readonly securityService = inject(FoSecurity);

  @ViewChild('template_empty', {static: true}) template_empty!: TemplateRef<any>;
  @ViewChild('template_landing', {static: true}) template_landing!: TemplateRef<any>;
  @ViewChild('template_interior', {static: true}) template_interior!: TemplateRef<any>;
  @ViewChild('template_admin_interior', {static: true}) template_admin_interior!: TemplateRef<any>;

  @ViewChild('router_empty', {read: RouterOutlet}) router_empty!: RouterOutlet;
  @ViewChild('router_landing', {read: RouterOutlet}) router_landing!: RouterOutlet;
  @ViewChild('router_interior', {read: RouterOutlet}) router_interior!: RouterOutlet;
  @ViewChild('router_admin_interior', {read: RouterOutlet}) router_admin_interior!: RouterOutlet;

  @ViewChild('body_interior', {read: ElementRef}) body_interior!: ElementRef;

  @ViewChild('container_main', {read: ViewContainerRef}) container_main!: ViewContainerRef;
  //@ContentChildren(TemplateRef, { emitDistinctChangesOnly: false }) templates!: QueryList<TemplateRef<any>>;

  @ViewChild('userInfoButton', {read: ElementRef}) userInfoButton!: ElementRef;
  @ViewChild('userInfoDropdown', {read: ElementRef}) userInfoDropdown!: ElementRef;
  @ViewChild('languageDropdown', {read: ElementRef}) languageDropdown!: ElementRef;

  @ViewChild('megamenu_loans', {read: ElementRef}) megamenu_loans!: ElementRef;
  @ViewChild('megamenu_info', {read: ElementRef}) megamenu_info!: ElementRef;

  @ViewChild('dialogTemplateDevTools', {static: true}) dialogTemplateDevTools!: TemplateRef<any>;

  constructor(private el: ElementRef,
              protected override _renderer: Renderer2,
              public override _narfService: NarfService,
              protected override _router: Router,
              private _route: ActivatedRoute,
              public override _snackBar: MatSnackBar,
              public _bottomSheet: MatBottomSheet,
              private _routerOutlet: RouterOutlet
              ) {
                super(new EntityQueryInfo('', {}), _router, _renderer, _snackBar, _narfService);


              Object.assign(this.devToolsConfig, dDevToolsConfig);

              Object.assign(this.devToolsConfig, dDevToolsConfig);

    // DEBUG
    // console.debug(JSON.stringify(this.devToolsConfig));

    this.eventHub.languageChanged$.subscribe(query => {
      this.currentLanguage = query;
      this._bottomSheet.dismiss();
      // TESTING
      // this._snackBar.open('Language changed to ' + dLanguage[this.currentLanguage].name + '', 'OK', { duration: 3000, horizontalPosition: 'center', verticalPosition: 'top'});
    });

    this.eventHub.findTyping$.subscribe(query => {
      this._activeFindQuery = query;

      if(this._activeFindQuery == '') {
        this._findResults = [];
        return;
      }
    });

    this.eventHub.findExecuted$.subscribe(query => {
        this._activeFindQuery = query;
  
        if(this._activeFindQuery == '') {
          this._findResults = [];
          return;
        }
  
        // this._narfService.getAll({ keywords: this._activeFindQuery }, { headers: new HttpHeaders( { 'Authorization': 'Bearer ' + this.activeUser.accessToken } ) }, this.callbackApiError.bind(this)).subscribe(resp => {
        //   if(Util.isEmptyResultset(resp)) {
        //     this._snackBar.open('No results were found');
        //   }
        //   else {
        //     this._findResults = resp;
        //     for(let i = 0; i < this._findResults.length; i++) {
        //       let type = this._findResults[i].ObjectType;
        //       this._findResults[i].defaultEntity = dataEntitiesDefault.find(entity => entity.logicalName.toLowerCase() === type.toLowerCase()) || {};
        //     }
        //     console.debug(this._findResults);
        //   }
        // });
      });

    // this.formGroupSearch = this.formBuilder.group({
    //     SearchQuery: ['', Validators.required],
    // }, { updateOn: 'change' });

    this._router.events.pipe().subscribe(event => {

      // DEBUG
      // console.log('router events:');
      // console.log(event);

      // console.debug('emitting router event changed:');
      // console.debug(event);
      
      this.eventHub.emitRouterEventChanged(event);

      if(event instanceof NavigationEnd) {
      }
      else if(event instanceof ActivationStart) {

        // this.baseJs.app.closeShift();

        // TESTING
        // this.appState.state.removeItem('astat', 'SESSION');

        var data = event.snapshot.data,
            path = '',
            changed = false,
            outlet = null,
            config = null,
            authOrigins = ['', 'auth'],
            origin = (event.snapshot.url.length > 0) ? event.snapshot.url[0].path : '',
            astatInfo = this.appState.state.getItem<string>('astat', 'SESSION') || null,
            settingsInfo = this.appState.state.getItem<string>('settings', 'SESSION') || null;

        if(!(authOrigins.includes(origin)) && false) {
          if(!astatInfo || astatInfo == '[]' || astatInfo == '') {
            this._narfService.getAstat({ headers: new HttpHeaders( { 'Authorization': 'Bearer ' + this.activeUser.accessToken } ) }, this.callbackApiError.bind(this)).subscribe(resp => {
              if(this.canDebug) {
                console.debug('astat:');
                console.debug(resp.roles);
              }

              if(resp && resp.roles) {
                this.activeUser.groups = resp.roles;
                this.appState.state.setItem('astat', JSON.stringify(resp.roles), 'SESSION');
                this.eventHub.emitAstatChanged(resp);
                if(this.canDebug) {
                  console.debug('astat (cached):');
                  console.debug(this.appState.state.getItem<string>('astat', 'SESSION'));
                }
              }
            });
          }
          else {
            if(this.canDebug) {
              console.debug('astat (already cached):');
              console.debug(this.appState.state.getItem<string>('astat', 'SESSION'));
            }
            // this.appState.state.removeItem('astat', 'SESSION');
            // this.eventHub.emitAstatChanged(this.appState.state.session['astat']);
          }
        }

        if((!settingsInfo || settingsInfo == '[]' || settingsInfo == '') && false) {
          this._narfService.getSettings({ headers: new HttpHeaders( { 'Authorization': 'Bearer ' + this.activeUser.accessToken } ) }, this.callbackApiError.bind(this)).subscribe(resp => {
            if(this.canDebug) {
              console.debug('settings:');
              console.debug(resp);
            }

            if(resp) {
              if(resp && Object.keys(resp).length > 0) {
                if(Array.isArray(resp) && resp.length !== 0) {
                  let row = resp.find(item => item.Key === 'DepartmentAdminObjectId');
                  // DEBUG
                  if(this.canDebug) {
                    console.debug(JSON.stringify(row));
                  }
                  env.securityConfig.adminGroup.id = row.Value;
                }
              }

              this.appState.state.setItem('settings', JSON.stringify(resp), 'SESSION');
              if(!this.eventHub.has('settingsChanged')) {
                this.eventHub.create('settingsChanged');
              }
              this.eventHub.get('settingsChanged').emit(resp);
              if(this.canDebug) {
                console.debug('settings (cached):');
                console.debug(this.appState.state.getItem<string>('settings', 'SESSION'));
              }
            }
          });
        }
        else if (false) {
          if(this.canDebug) {
            console.debug('settings (already cached):');
            console.debug(this.appState.state.getItem<string>('settings', 'SESSION'));
          }
          let row = (this.appState.state.getItem<object>('settings', 'SESSION') as any[]).find((item: any) => item.Key === 'DepartmentAdminObjectId');
          // alert(JSON.stringify(row.Value));
          env.securityConfig.adminGroup.id = row.Value;
        }

        // TESTING
        // for IT Department on current user
        // this.appState.state.setItem('astat', JSON.stringify(['5855f390-f8bd-4f1d-802d-3f8448d4efed']), 'SESSION');

        // for admin
        // this.appState.state.setItem('astat', JSON.stringify(['a6e46517-26d6-4d21-8d26-c8758eee4a08']), 'SESSION');

        // for accounting
        // this.appState.state.setItem('astat', JSON.stringify(['b3be8fdf-1830-49db-855a-b3ab99a95801']), 'SESSION');

        this._activeUserMode = 'normal';
        this.storage.setItem('activeUserMode', 'normal');

        for(let segment of event.snapshot.url) {
          // DEBUG
          // console.debug('URL segments:');
          // console.debug('url segment: ' + segment.path);
          if(segment.path == 'apply') {
            this._activeUserMode = 'apply';
            this.storage.setItem('activeUserMode', 'apply');
            break;
          }
          else if(segment.path == 'home') {
            this._activeUserMode = 'home';
            this.storage.setItem('activeUserMode', 'home');
            break;
          }
          else if(segment.path == 'log-in') {
            this._activeUserMode = 'log-in';
            this.storage.setItem('activeUserMode', 'log-in');
            break;
          }
        }

        if(event.snapshot.url.length < 1) {
          this._activeUserMode = 'home';
          this.storage.setItem('activeUserMode', 'home');
        }

        if(!this.storage.getItem<string>('devToolsConfig')) {
          this.storage.setItem('devToolsConfig', JSON.stringify(this.devToolsConfig));
          this.eventHub.emitDevToolsConfigChanged(this.devToolsConfig);
        }
        else {
          Object.assign(this.devToolsConfig, this.storage.getItem<string>('devToolsConfig'));
        }

        // if(origins.indexOf(event.snapshot.url[0].path) > -1) {
        //   this._appStateInfo.breadCrumbOrigin = '/' + event.snapshot.url[0].path;
        // }

        this.viewTemplateName = data['viewTemplate'];

        if(this.viewTemplateName == 'template_landing') {
          this.viewTemplate = this.template_landing;
          this.currentRouterOutlet = this.router_landing;
        }
        else if(this.viewTemplateName == 'template_interior') {
          this.viewTemplate = this.template_interior;
          this.currentRouterOutlet = this.router_interior;

          // DEBUG
          // console.debug('template_interior router:');
          // console.debug(this.currentRouterOutlet);
        }
        else if(this.viewTemplateName == 'template_admin_interior') {
          this.viewTemplate = this.template_admin_interior;
          this.currentRouterOutlet = this.router_admin_interior;
        }

        outlet = this.currentRouterOutlet;

        if(outlet) {
          if (outlet.isActivated) {
            config = outlet.activatedRoute.routeConfig;
            path = config.path || '';
          }
        }

        this.routerState = {
          fromPath: this.previousPath,
          toPath: path
        }

        // DEBUG
        // console.debug('from: ' + this.previousPath);
        // console.debug('to: ' + path);

        if(this.routerState.fromPath != this.routerState.toPath) {
          changed = true;
        }

        this.previousPath = path;

        if(changed) {
          this.routerTransitionState = 'forward';
        }

        this.getRouterState();

        // DEBUG
        // console.debug('set template name: ' + this.viewTemplateName);

        // DEBUG
        // console.log(this.templates);
      }
    });
  }

  public get ActiveUserMode(): any {
    return this._activeUserMode;
  }
  
  override ngOnInit() {
    this.eventHub.astatChanged$.subscribe(details => {
      this.activeUser.astat = details;
    });

    this.initMsal();
  }

  override ngAfterViewInit(): void {
    // var hammer = window.eval('Hammer'),
    //   basejs = window.eval('basejs');

    // <div class="absolute absolute-top-left bg-red cover-height" style="width:2rem;opacity:0.0;--absolute-top-left-top-offset:1%;--absolute-top-left-left-offset:1%;" #swipeStripLeft>
    //   &nbsp;
    // </div>
    // <div class="absolute absolute-top-right bg-red cover-height hide" style="width:2rem;opacity:0.5;--absolute-top-right-bottom-offset:1%;--absolute-top-right-right-offset:1%;" #swipeStripRight>
    //   &nbsp;
    // </div>

    if(this.hammer && false) {
      // Swipe support
      // var swipe_strip_right = new hammer(this.swipeStripRight.nativeElement),
      //     swipe_strip_left = new hammer(this.swipeStripLeft.nativeElement);

      //   swipe_strip_left.on('swipe', (e: any)=> {
      //     basejs.app.setShift({ side: 'left' });
      //   });

      // swipe_strip_right.on('swipe', (e: any)=> {
      //   basejs.app.setShift({ side: 'right' });
      // });
    }
  }

  override ngAfterContentInit() {

  }

  canAdmin(): boolean {
    return (
        this.activeUser.astat['narf.canAdmin'] || 
        this.activeUser.astat['narf.canReview']) ? true : false;
  }

  public getRouterState(outlet: any = null) {

    var self = this;

    // console.debug('getRouterState: ' + outlet.activatedRouteData['viewTemplate']);
    // return outlet.activatedRouteData['viewTemplate'];

    if(this.body_interior) {
      this._renderer.addClass(this.body_interior.nativeElement, 'run');

      setTimeout(() => {
        if(self.body_interior && self.body_interior.nativeElement) {
          this._renderer.removeClass(self.body_interior.nativeElement, 'run');
        }
      }, 250);
    }

    return this.routerTransitionState;
  }

initMsal(): void {
    // this.msalService.instance.enableAccountStorageEvents(); // Register the storage listener that will be emitting the events
    
    var _ = this;

    this.msalState.initialize().then(() => {
      // this.log('Security MSAL Initialized');

      const callbacks = {
        onLogin: (result: MsalLoginResult) => {
          let user = this.appState.userContext;
          let name = result.accountInfo?.name || '';

          user.isAuthenticated = result.success;
          user.accessToken = result.authenticationResult?.accessToken || '';
          user.firstName = name?.split(' ')[0] || '';
          user.lastName = name?.split(' ')[1] || '';
          user.displayName = result.accountInfo?.name || '';
          user.username = result.accountInfo?.username || '';

          console.debug('onLogin(): MSAL Login Result:');
          console.debug(result);

          this.appState.userContext = user;

          console.debug(this.isAuthenticated);

          // alert((this.appState.userContext.isAuthenticated) ? 'User is authenticated' : 'User is not authenticated');

          console.log(`Security initLogin received from msal: ${result.success}`);
          // this.isLogged.set(success);

          // this.log(`Security Login received from msal: ${result.success}`);
          // this.securityService.initToken().then(async (hasToken: boolean) => {
          //   this.log(`Security HasToken ${hasToken}`);
          //   if (hasToken) {
          //     this.log('Security HasToken: all done');
          //   }
          // });

          this.eventHub.emitUserLoggedIn(result);
        },
        onLogout: (result: MsalLoginResult) => {
          let user = this.appState.userContext;

          user.isAuthenticated = false;
          user.accessToken = '';
          user.firstName = '';
          user.lastName = '';
          user.displayName = '';
          user.username = '';

          console.debug('onLogout(): MSAL Logout Result:');
          console.debug(result);

          this.appState.userContext = user;

          this.eventHub.emitUserLoggedOut(result);
        },
        onLoginFailure: (result: MsalLoginResult) => {
          // this.eventHub.emitUserLoginFailed(result);
        }
      };

      // callbacks.onLogout(new MsalLoginResult(false));


      // this.securityService.initLogin(callbacks).then((result: MsalLoginResult) => {
      //   this.log(`Security initLogin Test : ${result.success}`);
        
      // });
    });
    
    
    
    
    // try {
        // Pop up
        // const loginResponse = this.msalService.loginPopup({
        //   scopes: [],
        //   redirectUri: "http://localhost:4200/auth/"
        // });

        this.msalBroadcastService.msalSubject$
        .pipe(
           filter(
              (msg: EventMessage) => msg.eventType === EventType.LOGIN_SUCCESS || msg.eventType === EventType.ACQUIRE_TOKEN_SUCCESS)
            ).subscribe((result: EventMessage) => {

              // Login success

              // alert('(app.component.ts) login success');

              let authenticationResult = result.payload as AuthenticationResult;

              // FIXME
              this.appState.userContext.accessToken = authenticationResult.accessToken;

              // console.debug('Access Token:');
              // console.debug(authenticationResult.accessToken);

              // FIXME: Manually building the http options for now. the httpOptions property is not pulling the access token at this stage for MSAL.

              let httpOptions = { headers: new HttpHeaders({ 
                  'Accept':'*/*', 
                  'Content-Type':'application/json', 
                  'Authorization': 'Bearer ' + authenticationResult.accessToken } 
              )};

              let account = authenticationResult.account,
              authResult = authenticationResult,
              payload: any = result.payload || {},
              record: any = {
                tenantId: account ? account.tenantId : payload.tenantId,
                homeAccountId: account ? account.homeAccountId : payload.homeAccountId,
                localAccountId: account ? account.localAccountId : payload.localAccountId,
                username: account ? account.username : payload.username,
                displayName: account ? account.name : payload.name,
                principalName: account ? account.username : payload.username,
                stateStatusCode: 'ACTIVE'
              };

              this._isAuthenticatedSignal.set(true);

              if(account) {
                // this._narfService.updateUserCache(record, httpOptions, this.callbackApiError.bind(this)).subscribe();
              }

              this.eventHub.emitUserLoggedIn({result:record});

              // DEBUG
              // console.debug('msalBroadcast.msalSubject$ (EventType.LOGIN_SUCCESS):');
              // console.debug(result.payload);

              // const payload = result.payload as AuthenticationResult;
              // this.msalService.instance.setActiveAccount(payload.account);


              // alert('login success: ' + payload.account.username);

              // this.activeUser.isAuthenticated = true;
              // this.activeUser.accessToken = (result.payload as AuthenticationResult).accessToken;
              // this.updateUser();


              // this.appState.state.storage['msalAccount'] = JSON.stringify(payload.account);

              // this.msalService.instance.acquireTokenSilent( { scopes: ['api://301afae6-1cf0-44e9-9bab-d52e5f02f600/.default']}).then((result) => {
              //   console.debug('eapi token result');
              //   console.debug(result);
              //   this._appStateInfo.accessTokenEApi = (result as AuthenticationResult).accessToken;
              // });

            });

        this.msalBroadcastService.msalSubject$
            .pipe(
              // Optional filtering of events
              filter((msg: EventMessage) => msg.eventType === EventType.ACQUIRE_TOKEN_SUCCESS|| msg.eventType === EventType.LOGOUT_SUCCESS), 
              takeUntil(this._destroying$)
            )
            .subscribe((result: EventMessage) => {

              // Account added or removed

              // alert('(app.component.ts) account added or removed');

              if (this.msalService.instance.getAllAccounts().length === 0) {
                // Account logged out in a different tab, redirect to homepage
                window.location.pathname = "/";
              } else {
                // Update UI to show user is signed in. result.payload contains the account that was logged in
                // this._appStateInfo.msalAccount = JSON.stringify(result.payload);

                // FIXME
                this.appState.state.session['msalAccount'] = JSON.stringify(this.msalService.instance.getActiveAccount());
                this._isAuthenticatedSignal.set(true);

                // DEBUG
                if(this.canDebug) {
                  console.debug('msalBroadcast.msalSubject$ (EventType.ACCOUNT_ADDED || EventType.ACCOUNT_REMOVED):');
                  console.debug(result.payload);
                }
              }
            });

         this.msalBroadcastService.inProgress$
         .pipe(
            filter(
            (status: InteractionStatus) => status === InteractionStatus.None
          ),takeUntil(this._destroying$)
         ).subscribe(async (status) => {

            // alert(`inprogress: ${status}`)

            if(status == InteractionStatus.None) {
              // this could be just a page refresh
              this.activeAccount = this.msalService.instance.getActiveAccount();
              if(this.activeAccount) {
                this._isAuthenticatedSignal.set(true);
                // alert('setting authenticated signal');
              }
            }
            else if(status == InteractionStatus.AcquireToken) {
            }
            else if(status == InteractionStatus.HandleRedirect) {
            }
            else if(status == InteractionStatus.Logout) {
            }
            else if(status == InteractionStatus.Startup) {
            }


            this.eventHub.get('msalProgress').emit(status);

           if (!this.isAuthenticated) {
            // console.debug('app.component(548): msal: authenticated');
            // await this.logIn();

            // in progress
            // alert('(app.component.ts) in progress: ' + status);

            // This triggers when the interaction status changes. e.g. Rediecting when logging out.
           }
           else {
            
           }
         });

        this.msalService.handleRedirectObservable().subscribe({
          next: (authenticationResult: AuthenticationResult | null): void => {

            let fSetUser = (account: AccountInfo, result: AuthenticationResult) => {
              // DEBUG
              // alert('fSetUser: result: ' + result);

              if (_.canDebug) {
                console.debug('fSetUser: account: ', account, 'result: ', result);
              }

              let user = this.appState.userContext,
              name = account.name || '',
              accessTokenCached = this.appState.userContext && !Util.isEmpty(this.appState.userContext.accessToken) ? this.appState.userContext.accessToken : '',
              accessToken = (result && result.accessToken) ? result.accessToken : accessTokenCached;

              user.isAuthenticated = true;
              user.accessToken = accessToken;
              user.firstName = name?.split(' ')[0] || '';
              user.lastName = name?.split(' ')[1] || '';
              user.displayName = account.name || '';
              user.username = account.username || '';
              user.userId = account.localAccountId || '';

              _.updateUser(user);

              if (authenticationResult) {
                this.appState.userContext.accessToken = authenticationResult.accessToken;
                this.appState.state.session['msalAccount'] = JSON.stringify(authenticationResult.account);
              }

              this._isAuthenticatedSignal.set(true);
            };


            if (_.canDebug) {
              console.debug('app.component: msal: handleRedirectObservable()');
              console.debug(authenticationResult);
              console.debug(this.msalService.instance.getActiveAccount());
            }
            if (!this.msalService.instance.getActiveAccount() &&             
              this.msalService.instance.getAllAccounts().length > 0) {
                if (_.canDebug) {
                  console.debug('MSAL result');
                  console.debug(authenticationResult);
                }
                if(authenticationResult) {
                  // console.debug('app.component: msal: handleRedirectObservable(): setting active account');
                  this.msalService.instance.setActiveAccount(authenticationResult.account);
                  fSetUser(authenticationResult.account, authenticationResult);
                }
              }
              else {
                console.debug('app.component: msal: handleRedirectObservable(): no result or active account');

                if(authenticationResult) {
                  // We get here upon a complete page refresh.
                  // Load the active account when it's available. The AuthenticationResult may be null.
                  let accountInfo: AccountInfo = this.msalService.instance.getActiveAccount() || {} as AccountInfo;
                  fSetUser(accountInfo, authenticationResult);
                }
              }
          },
            error: (error) => console.log(error)
          });

        // const loginResponse = this.msalService.acquireTokenSilent({
        //   scopes: [],
        //   forceRefresh: false,
        //   redirectUri: "http://localhost:4200/auth/"
        // });

    // } catch (err) {
    //     // handle error
    // }
  }

  getViewTemplate(): TemplateRef<any> {
    if(this.viewTemplate) {
      // DEBUG
      // console.debug('(getViewTemplate): ' + this.viewTemplateName);
      return this.viewTemplate;
    }
    else {
      // DEBUG
      // console.debug('(getViewTemplate): ' + 'this.template_empty');
      return this.template_empty;
      //throw "template null";
    }
  }

  logIn(): void {}

  async logOut() {
    await this.msalService.instance.logoutRedirect();
  }

  clearFind(): void {
    this.eventHub.emitFindTyping('');
  }

  // Site search support
  find(event: any): void {
    if(this._activeFindQuery.trim() == '') {
      return;
    }

    if(event.keyCode == 13) {
      this._router.navigateByUrl('/browse?q=' + this._activeFindQuery.trim());
      this.eventHub.emitFindExecuted(this._activeFindQuery.trim());
      setTimeout(()=>{
        this._findResults = [];
      }, 500);
      return;
    }
    else {
      setTimeout(()=>{
        this.eventHub.emitFindTyping(this._activeFindQuery.trim());
      }, 500);
    }
  }

  openUserInfo(): void {
    this.userInfoDropdown.nativeElement.classList.toggle('hide');

    // if(this.userInfoButton.nativeElement.style.outlineWidth != '0px') {
    //   this.renderer.setStyle(this.userInfoButton.nativeElement, 'outlineWidth', '0px');
    // }
    // else {
    //   this.renderer.setStyle(this.userInfoButton.nativeElement, 'outlineWidth', '5px');
    // }
    
  }

  openLanguage(): void {
    this.languageDropdown.nativeElement.classList.toggle('hide');

    // if(this.userInfoButton.nativeElement.style.outlineWidth != '0px') {
    //   this.renderer.setStyle(this.userInfoButton.nativeElement, 'outlineWidth', '0px');
    // }
    // else {
    //   this.renderer.setStyle(this.userInfoButton.nativeElement, 'outlineWidth', '5px');
    // }
    
  }

  setLanguage(lang: string): void {
    this.currentLanguage = lang;
    this.languageDropdown.nativeElement.classList.add('hide');

    this.storage.setItem('language', lang);

    this.eventHub.emitLanguageChanged(lang);
    
  }

  loadItem(item: any): void {
    // this.ActiveStorage['breadcrumb-origin'] = '/';
    this._router.navigate(['/browse/item/' + item.ItemId]);
    this.clearFind();
  }

  loadItemById(id: string): void {
    // this.ActiveStorage['breadcrumb-origin'] = '/';
    this._router.navigate(['/browse/item/' + id]);
    this.clearFind();
  }

  showMegaMenu(id: string): void {
    var el = document.getElementById(id),
      body = document.getElementsByTagName('body')[0];

    if(el) {
      if(el.classList.contains('hide')) {
        el.classList.remove('hide');
        setTimeout(() => {
          body.classList.add('mode--megamenu-loans-open');
        }, 10);
      }
      else {
        // el.classList.add('hide');
      }
    }
  }

  hideMegaMenu(id: string = ''): void {
    var body = document.getElementsByTagName('body')[0];

    setTimeout(() => {
      var el = document.getElementById(id)
      if(el) {
        el.classList.add('hide');
      }
    }, 500);

    body.classList.remove('mode--megamenu-loans-open');
  }

  hideAllMegaMenus(): void {
    this.hideMegaMenu('megamenu_loans');
    this.hideMegaMenu('megamenu_info');
  }

  hideElement(idOrElement: string | ElementRef | HTMLElement): void {
    if(typeof(idOrElement) == 'string') {
      var el = document.getElementById(idOrElement);

      if(el) {
        el.classList.add('hide');
      }
      else if(idOrElement in this) {
        (this as any)[idOrElement].nativeElement.classList.add('hide');
      }
    }
    else if(idOrElement instanceof ElementRef) {
      idOrElement.nativeElement.classList.add('hide');
    }
    else if(idOrElement instanceof HTMLElement) {
      idOrElement.classList.add('hide');
    }
  }

  showElement(idOrElement:  string | ElementRef | HTMLElement): void {
     if(typeof(idOrElement) == 'string') {
      var el = document.getElementById(idOrElement);

      if(el) {
        el.classList.remove('hide');
      }
      else if(idOrElement in this) {
        (this as any)[idOrElement].nativeElement.classList.remove('hide');
      }
    }
    else if(idOrElement instanceof ElementRef) {
      idOrElement.nativeElement.classList.remove('hide');
    }
    else if(idOrElement instanceof HTMLElement) {
      idOrElement.classList.remove('hide');
    }
  }

  openDevTools(): void {
    this._dialog._activeTemplate = this.dialogTemplateDevTools;
    this._dialog.Config = { width: '30em' };

    let dialog_confirm = this._dialog.get('CONFIRM', null, '', 'Dev Tools', 'Save', 'Cancel');
        dialog_confirm.Ref.afterClosed().subscribe(result => {
          
      if(result) {
        this.storage.setItem('devToolsConfig', JSON.stringify(this.devToolsConfig));
        this.eventHub.emitDevToolsConfigChanged(this.devToolsConfig);
        this._snackBar.open('Dev Tools settings applied.', 'OK', { duration: 3000, horizontalPosition: 'center', verticalPosition: 'top'});
      }
      else {
        if(this.storage.getItem('devToolsConfig')) {
          Object.assign(this.devToolsConfig, JSON.parse(this.storage.getItem('devToolsConfig')));
        }
      }

      this._dialog.resetTemplate();
    });
  }

  resetDevToolsConfig(): void {
    Object.assign(this.devToolsConfig, dDevToolsConfig);

    // DEBUG
    // alert(JSON.stringify(this.devToolsConfig));
  }
}
