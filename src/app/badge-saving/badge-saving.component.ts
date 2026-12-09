import { Component, OnInit, AfterViewInit, ElementRef, Renderer2 } from '@angular/core';

@Component({
  selector: 'badge-saving',
  templateUrl: './badge-saving.component.html',
  styleUrls: ['./badge-saving.component.css']
})
export class BadgeSavingComponent implements OnInit {

  private _modalOverlay: any = null;

  constructor(public _ref: ElementRef, public _renderer: Renderer2 ) {

  }

  ngOnInit(): void {
  }

  ngAfterViewInit(): void {
    this._renderer.setAttribute(this._ref.nativeElement, 'class', 'badge-saving notifier-badge absolute absolute-bottom-right absolute-center-for-medium-down anim-size-pulse run no-shadow no-margin');
    this._renderer.setAttribute(this._ref.nativeElement, 'style', 'top:unset;left:unset;width:15%;height:15%;max-width:10rem;max-height:10rem;min-width:10rem;min-height:10rem;aspect-ratio:1;opacity:0.8;--absolute-center-left-offset:5rem;');
  }

  public show(config: any = null): void {
    config = config || {};
    if('modal' in config) {
      if(!document.getElementById('badge_saving_modal_overlay')) {
        this._initModalOveral();
      }

      if(config.modal) {
        this._renderer.setStyle(this._modalOverlay, 'display', 'block');
      }
      else {
        this._renderer.setStyle(this._modalOverlay, 'display', 'none');
      }
    }

    this._renderer.setStyle(this._ref.nativeElement, 'display', 'block');
  }

  public hide(): void {
    this._renderer.setStyle(this._ref.nativeElement, 'display', 'none');

    if(this._modalOverlay) {
      this._renderer.setStyle(this._modalOverlay, 'display', 'none');
    }
  }

  private _initModalOveral(): void {
    this._modalOverlay = document.createElement('DIV');
    let body = this._ref.nativeElement.parentElement;

    console.debug(body);

    this._renderer.setAttribute(this._modalOverlay, 'id', 'badge_saving_modal_overlay');
    this._renderer.setAttribute(this._modalOverlay, 'class', 'absolute cover opacity-7');
    this._renderer.setAttribute(this._modalOverlay, 'style', 'top:0;left:0;z-index:5;background-color:#fff;');
    this._renderer.appendChild(body, this._modalOverlay);
  }
}
