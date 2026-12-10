import { ViewEncapsulation, ViewChild, ViewChildren, ViewRef, ViewContainerRef, ContentChildren, Query, QueryList, Renderer2, Inject } from '@angular/core';
import { Component, OnInit, OnDestroy, ElementRef, TemplateRef, Input, Output, EventEmitter, AfterContentInit, AfterViewInit } from '@angular/core';
import { ChildrenOutletContexts, ActivatedRoute, ActivationStart, Router, RouterOutlet, NavigationEnd } from '@angular/router';
import { first, filter, takeUntil } from 'rxjs/operators';
import { Observable, ObservableInput } from 'rxjs';
import { HttpHeaders, HttpErrorResponse } from '@angular/common/http';

import { Uuid, Util, Device } from './Util';

import { AnimationEvent } from '@angular/animations';

import { EventHubService } from './event-hub.service';

import { AuthenticationService } from './_auth';
import { AppStateInfo } from './app-state-info';

import { MsalService, MsalModule, MsalBroadcastService, MSAL_INSTANCE } from '@azure/msal-angular';
import { AuthenticationResult, BrowserUtils, InteractionStatus, InteractionType, EventType, EventMessage, SilentRequest } from '@azure/msal-browser';
import { MatSnackBar } from '@angular/material/snack-bar';

import { ApiService } from './api.service';
import { User } from './_model';

import { TemplateLiteral } from '@angular/compiler';
import { environment } from '../environments/environment';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css'],
  encapsulation: ViewEncapsulation.None,
  providers: [ RouterOutlet ]
})
export class AppComponent implements OnInit, AfterContentInit {
  _environment: any = environment;
  window: Window = window;
  _apps: any[] = [];
  _appStateInfo: AppStateInfo;
  _activeFindQuery: string = '';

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
  user?: User | null;
  activeAccount: any;
  currentRouterOutlet: any = {};

  _destroying$: ObservableInput<any> = new Observable();
  _eventHubService: EventHubService;

  _dateInfo: any = {
    now: new Date().toDateString(),
    year: new Date().getFullYear().toString(),
  };

  private previousPath: string = '';
  private routerState: any = null;
  public routerTransitionState = 'none';

  @ViewChild('template_empty', {static: true}) template_empty!: TemplateRef<any>;
  @ViewChild('template_landing', {static: true}) template_landing!: TemplateRef<any>;
  @ViewChild('template_interior', {static: true}) template_interior!: TemplateRef<any>;
  @ViewChild('template_admin_interior', {static: true}) template_admin_interior!: TemplateRef<any>;
  @ViewChild('template_rmd_interior', {static: true}) template_rmd_interior!: TemplateRef<any>;

  @ViewChild('router_empty', {read: RouterOutlet}) router_empty!: RouterOutlet;
  @ViewChild('router_landing', {read: RouterOutlet}) router_landing!: RouterOutlet;
  @ViewChild('router_interior', {read: RouterOutlet}) router_interior!: RouterOutlet;
  @ViewChild('router_admin_interior', {read: RouterOutlet}) router_admin_interior!: RouterOutlet;
  @ViewChild('router_rmd_interior', {read: RouterOutlet}) router_rmd_interior!: RouterOutlet;

  @ViewChild('body_interior', {read: ElementRef}) body_interior!: ElementRef;

  // @ViewChild(ViewContainerRef, {static: true}) container_main!: ViewContainerRef;
  @ViewChild('container_main', {read: ViewContainerRef}) container_main!: ViewContainerRef;
  //@ContentChildren(TemplateRef, { emitDistinctChangesOnly: false }) templates!: QueryList<TemplateRef<any>>;

  @ViewChild('userInfoButton', {read: ElementRef}) userInfoButton!: ElementRef;
  @ViewChild('userInfoDropdown', {read: ElementRef}) userInfoDropdown!: ElementRef;
  
  constructor(private el: ElementRef,
              private renderer: Renderer2,
              public apiService: ApiService,
              private contexts: ChildrenOutletContexts,
              private router: Router,
              private route: ActivatedRoute,
              private authenticationService: AuthenticationService,
              private msalService: MsalService,
              private msalBroadcast: MsalBroadcastService,
              public _snackBar: MatSnackBar,
              private routerOutlet: RouterOutlet
              ) {

              this._eventHubService = EventHubService.getInstance();
              this._eventHubService.init();
              this._appStateInfo = new AppStateInfo(environment.storageId);

              this._eventHubService.findTyping$.subscribe(query => {
                this._activeFindQuery = query;
          
                if(this._activeFindQuery == '') {
                  this._findResults = [];
                  return;
                }
          
                // this.apiService.getOrdersItems(query, '', { headers: new HttpHeaders( { 'Authorization': 'Bearer ' + this._appStateInfo.accessToken } ) }).subscribe(resp => {
                //   if(Util.isEmptyResultset(resp)) {
                //     this._snackBar.open('No results were found');
                //   }
                //   else {
                //     this._findResults = resp;
                //   }
                // });
              });

              router.events.pipe().subscribe(event => {
                if(event instanceof ActivationStart) {
                  // DEBUG
                  // console.log('router events:');
                  // console.log(event);

                  if(Object.keys(this._appStateInfo.astat).length < 1 || true) {
                    this.apiService.getAstat({ headers: new HttpHeaders( { 'Authorization': 'Bearer ' + this._appStateInfo.accessToken } ) }).subscribe(resp => {
                      console.debug('astat:');
                      console.debug(resp);
                      this._appStateInfo.astat = resp;
                      this._eventHubService.emitAstatChanged(resp);
                    });
                  }
                  else {
                    console.debug('astat (cached):');
                    console.debug(this._appStateInfo.astat);
                    // this._eventHubService.emitAstatChanged(this._appStateInfo.astat);
                  }

                  this._appStateInfo.msalAccount = this.msalService.instance.getActiveAccount();

                  // DEBUG
                  console.debug('activeAccount (app.component: router.event)');
                  console.debug(this.msalService.instance.getActiveAccount(), this._appStateInfo);

                  var data = event.snapshot.data,
                      path = '',
                      changed = false,
                      outlet = null,
                      config = null,
                      origins = ['order', 'browse'];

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
                  else if(this.viewTemplateName == 'template_rmd_interior') {
                    this.viewTemplate = this.template_rmd_interior;
                    this.currentRouterOutlet = this.router_rmd_interior;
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

  public get ActiveStorage(): any {
    return this._appStateInfo.Instance.Storage;
  }

  ngOnInit() {
    this._eventHubService.astatChanged$.subscribe(details => {
      this._appStateInfo.astat = details;
    });

    this.initMsal();
    // this.initApps();
  }

  ngAfterViewInit(): void {
    var hammer = window.eval('Hammer'),
      basejs = window.eval('basejs');

    // <div class="absolute absolute-top-left bg-red cover-height" style="width:2rem;opacity:0.0;--absolute-top-left-top-offset:1%;--absolute-top-left-left-offset:1%;" #swipeStripLeft>
    //   &nbsp;
    // </div>
    // <div class="absolute absolute-top-right bg-red cover-height hide" style="width:2rem;opacity:0.5;--absolute-top-right-bottom-offset:1%;--absolute-top-right-right-offset:1%;" #swipeStripRight>
    //   &nbsp;
    // </div>

    if(hammer && false) {
      // var swipe_strip_right = new hammer(this.swipeStripRight.nativeElement),
      //     swipe_strip_left = new hammer(this.swipeStripLeft.nativeElement);

      //   swipe_strip_left.on('swipe', (e: any)=> {
      //     rmd.app.setShift({ side: 'left' });
      //   });

      // swipe_strip_right.on('swipe', (e: any)=> {
      //   rmd.app.setShift({ side: 'right' });
      // });
    }
  }

  ngAfterContentInit() {

  }

  //ngAfterContentInit() {
    // // Current Path:  company
    // this.route.url.subscribe(
    //   url => console.log('url: ' + url[0].path)
    // );

    // // Data:  { title: 'Company' }
    // this.route.data.subscribe(
    //   data => {
    //     this.viewTemplateName = data['viewTemplate'];
    //     const t = this.templates.find((template: any) => template.name === this.viewTemplateName);
    //     console.log('data: ' + JSON.stringify(data));

    //     if(!t) {
    //       throw 'template not found: \'' + this.viewTemplateName + '\' for: ';
    //     }

    //     this.viewTemplate = t!;
    //     console.log('data: ' + data);
    //   }
    // );

    // // Siblings
    // console.log(this.router.config);

    // const t = this.templates.find((template: any) => template.name === this.viewTemplateName);

    // console.log(this.templates);
    // console.log(this.template_interior);

    // if(!t) {
    //   throw 'template not found: \'' + this.viewTemplateName + '\' for: ';
    // }
    // else {
    //   console.log('template found: ' + this.viewTemplateName);
    // }

    // this.viewTemplate = t!;

  //}

  canAdmin(): boolean {
    return (
        this._appStateInfo.astat['workplace.canAdmin'] || 
        this._appStateInfo.astat['qa.canAdmin'] || 
        this._appStateInfo.astat['stores.canAdmin'] || 
        this._appStateInfo.astat['cigmap.canAdmin'] || 
        this._appStateInfo.astat['cigmap.canReview']) ? true : false;
  }

  onAnimationEvent(event: AnimationEvent) {
    // openClose is trigger name in this example
    console.warn(`Animation Trigger: ${event.triggerName}`);

    // phaseName is "start" or "done"
    console.warn(`Phase: ${event.phaseName}`);

    // in our example, totalTime is 1000 (number of milliseconds in a second)
    console.warn(`Total time: ${event.totalTime}`);

    // in our example, fromState is either "open" or "closed"
    console.warn(`From: ${event.fromState}`);

    // in our example, toState either "open" or "closed"
    console.warn(`To: ${event.toState}`);

    // the HTML element itself, the button in this case
    console.warn(`Element: ${event.element}`);
  }

  public getRouterState(outlet: any = null) {

    // console.debug('getRouterState: ' + outlet.activatedRouteData['viewTemplate']);
    // return outlet.activatedRouteData['viewTemplate'];

    if(this.body_interior) {
      if(typeof this.body_interior.nativeElement != 'undefined') {
        this.renderer.addClass(this.body_interior.nativeElement, 'run');

        setTimeout(() => {
          if(typeof this.body_interior.nativeElement != 'undefined') {
            this.renderer.removeClass(this.body_interior.nativeElement, 'run');
          }
        }, 250);
      }
    }

    return this.routerTransitionState;

    // // [@router-transition]="getRouterState(o)"
    // // [@router-transition]="routerTransitionState"
    // if(this.routerState.fromPath != this.routerState.toPath) {
    //   return 'forward';
    // }

    // return 'none';

    //return outlet.activatedRouteData.state;

    // var outlet: RouterOutlet = this.currentRouterOutlet,
    //     config = null;

    // if(!this.routerState) {
    //   return 'none';
    // }

    // this.routerState = null;

    // if(outlet) {
    //   if (outlet.isActivated) {
    //     config = outlet.activatedRoute.routeConfig;
    //   }
    // }

    // console.debug('returning: ' + this.routerTransitionState);

    // return this.routerTransitionState;

    // var path: string = '';

    // // console.debug('getPageTransition event:');
    // // console.debug(event);

    // // console.debug('container_main:');
    // // console.debug(this.container_main);

    // if(!this.container_main) {
    //   return this.routerTransitionState;
    // }

    // // this.container_main.get(0);

    // // for(var i=0; i < this.container_main.length; i++) {
    // //   console.debug('view from container:');
    // //   console.debug(this.container_main.get(i));
    // //   // var r: ViewRef = this.container_main.get(i);
    // // }

    // if(this.container_main) {
    //   if(this.container_main.length > 0) {
    //     for(var i=0; i < this.container_main.length; i++) {
    //         var ref = this.container_main.get(i);

    //         if(ref == null) {
    //           continue;
    //         }

    //         console.debug('view from container:');
    //         console.debug(this.container_main.get(i));

    //         // alert(ref.);
    //     }
    //   }
    // }

    // var routerOutlet: RouterOutlet = this.currentRouterOutlet;

    // if(!routerOutlet) {
    //   return this.routerTransitionState;
    // }

    // // console.debug('routerOutlet (class)');
    // // console.debug(this.routerOutlet);

    // console.debug('routerOutlet');
    // console.debug(routerOutlet);
    // console.debug(routerOutlet.isActivated);

    // if (routerOutlet.isActivated) {
    //   var config = routerOutlet.activatedRoute.routeConfig;

    //   if(!config){
    //     return;
    //   }

    //   path = config.path || '';

    //   console.debug(routerOutlet.activatedRoute.routeConfig);
    //   console.debug(path + ' == ' + this.previousPath);

    //   const isSame = this.previousPath == path;
    //   const isBackward = this.previousPath.startsWith(path);
    //   const isForward = path.startsWith(this.previousPath);

    //   if (isSame) {
    //     this.routerTransitionState = 'forward';
    //   } else if (isBackward && isForward) {
    //     this.routerTransitionState = 'initial';
    //   } else if (isBackward) {
    //     this.routerTransitionState = 'backward';
    //   } else if (isForward) {
    //     this.routerTransitionState = 'forward';
    //   }

    //   console.debug(path);
      
    // }

    // console.debug('transition: ' + this.routerTransitionState);
    // this.previousPath = path;
    // return this.routerTransitionState;
  }

  initMsal(): void {
    this.msalService.instance.enableAccountStorageEvents(); // Register the storage listener that will be emitting the events
    // try {
        // Pop up
        // const loginResponse = this.msalService.loginPopup({
        //   scopes: [],
        //   redirectUri: "http://localhost:4200/auth/"
        // });

        this.msalBroadcast.msalSubject$
        .pipe(
           filter(
              (msg: EventMessage) => msg.eventType === EventType.LOGIN_SUCCESS || msg.eventType === EventType.SSO_SILENT_SUCCESS)
            ).subscribe((result: EventMessage) => {

              // DEBUG
              console.debug('msalBroadcast.msalSubject$ (EventType.LOGIN_SUCCESS):');
              console.debug(result.payload);

              const payload = result.payload as AuthenticationResult;
              this.msalService.instance.setActiveAccount(payload.account);
              this._appStateInfo.accessToken = (result.payload as AuthenticationResult).accessToken;
              this._appStateInfo.msalAccount = payload.account;

              // this.msalService.instance.acquireTokenSilent( { scopes: ['api://301afae6-1cf0-44e9-9bab-d52e5f02f600/.default']}).then((result) => {
              //   console.debug('eapi token result');
              //   console.debug(result);
              //   this._appStateInfo.accessTokenEApi = (result as AuthenticationResult).accessToken;
              // });

            });

        this.msalBroadcast.msalSubject$
            .pipe(
              // Optional filtering of events
              filter((msg: EventMessage) => msg.eventType === EventType.ACCOUNT_ADDED || msg.eventType === EventType.ACCOUNT_REMOVED), 
              takeUntil(this._destroying$)
            )
            .subscribe((result: EventMessage) => {
              if (this.msalService.instance.getAllAccounts().length === 0) {
                // Account logged out in a different tab, redirect to homepage
                window.location.pathname = "/";
              } else {
                // Update UI to show user is signed in. result.payload contains the account that was logged in
                // this._appStateInfo.msalAccount = result.payload;

                // DEBUG
                console.debug('msalBroadcast.msalSubject$ (EventType.ACCOUNT_ADDED):');
                console.debug(result.payload);
              }
            });

         this.msalBroadcast.inProgress$
         .pipe(
            filter(
            (status: InteractionStatus) => status === InteractionStatus.None
          ),takeUntil(this._destroying$)
         ).subscribe(async () => {
           if (!this.authenticated) {
             // await this.logIn();
           }
         });

        this.msalService.handleRedirectObservable().subscribe({
          next: (result: AuthenticationResult) => {
            if (!this.msalService.instance.getActiveAccount() &&             
              this.msalService.instance.getAllAccounts().length > 0) {
                // console.debug('MSAL result');
                // console.debug(result);
                // console.debug('MSAL access token');
                // console.debug(result);

                this.msalService.instance.setActiveAccount(result.account);
                this._appStateInfo.accessToken = result.accessToken;
                this._appStateInfo.msalAccount = result.account;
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

  initApps() {

    let owningCompanyId = '';

    if(this._appStateInfo.hostName != 'workplace.richmondmaster.com' && this._appStateInfo.hostName.indexOf('localhost') < 0) {
      owningCompanyId = '1C812438-B299-4604-BC4B-36DC9A9F2D0B';
    }
    else {
      owningCompanyId = '05016F53-5F81-43F8-95B2-FE920DCAF9D6';
    }

    let filter = { 'StateStatusCode': '\'ACTIVE\'', 'OwningCompanyId': owningCompanyId },
        orderby = { 'ApplicationTypeCode': 'asc' };

    this.apiService.get('Application', { filter: filter, orderby: orderby }).subscribe(resp => {
      this._apps = resp.value;
    });
  }

  async logIn() {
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

  get authenticated(): boolean {
    // console.debug(this.msalService.instance.getActiveAccount());
    this.activeAccount = this.msalService.instance.getActiveAccount();
    return this.activeAccount ? true : false;
  }

  getUserDisplayName(): string {
    var ret = this.activeAccount ? this.activeAccount.name : '';
    return ret;
  }

  isLoggedIn(): boolean {
    return this.authenticated ? true : false;
  }

  isInUserGroup(groups: string[]): boolean {
    return (this.user?.groups.find(g => g == (groups.find(passed_g => passed_g == g))) ? true : false);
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

  clearFind(): void {
    this._eventHubService.emitFindTyping('');
  }

  find(event: any): void {
    if(this._activeFindQuery.trim() == '') {
      return;
    }

    if(event.keyCode == 13) {
      this.router.navigateByUrl('/browse?q=' + this._activeFindQuery.trim());
      this._eventHubService.emitFindExecuted(this._activeFindQuery.trim());
      setTimeout(()=>{
        this._findResults = [];
      }, 500);
      return;
    }
    else {
      setTimeout(()=>{
        this._eventHubService.emitFindTyping(this._activeFindQuery.trim());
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

  loadItem(item: any): void {
    // this.ActiveStorage['breadcrumb-origin'] = '/';
    this.router.navigate(['/browse/item/' + item.ItemId]);
    this.clearFind();
  }

  loadItemById(id: string): void {
    // this.ActiveStorage['breadcrumb-origin'] = '/';
    this.router.navigate(['/browse/item/' + id]);
    this.clearFind();
  }
}
