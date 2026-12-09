import { Component, Input, Renderer2, OnDestroy, OnInit, ViewChild, AfterViewInit, ViewEncapsulation, EventEmitter, ElementRef } from '@angular/core';
import { Directive, ViewContainerRef } from '@angular/core';
import { ChildrenOutletContexts, ActivatedRoute, ActivationStart, Router, RouterOutlet, NavigationEnd } from '@angular/router';
import { first, filter, takeUntil } from 'rxjs/operators';

@Component({
  selector: 'app-admin',
  templateUrl: './admin.component.html',
  styleUrls: ['./admin.component.css']
})
export class AdminComponent implements OnInit {

  currentRouterOutlet: any = {};

  _dateInfo: any = {
    now: new Date().toDateString(),
    year: new Date().getFullYear().toString(),
  };

  private previousPath: string = '';
  private routerState: any = null;
  public routerTransitionState = 'none';

  @ViewChild('body_interior', {read: ElementRef}) body_interior!: ElementRef;

  constructor(
    private renderer: Renderer2,
    private router: Router,
    private route: ActivatedRoute
  ) {
    router.events.pipe().subscribe(event => {
      if(event instanceof ActivationStart) {

        var data = event.snapshot.data,
            path = '',
            changed = false,
            outlet = null,
            config = null,
            origins = ['order', 'browse'];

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
            console.debug('from: ' + this.previousPath);
            console.debug('to: ' + path);

            if(this.routerState.fromPath != this.routerState.toPath) {
              changed = true;
            }

            this.previousPath = path;

            if(changed) {
              this.routerTransitionState = 'forward';
            }

            this.getRouterState();


      }
    });
  }


  ngOnInit(): void {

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
  }
}
