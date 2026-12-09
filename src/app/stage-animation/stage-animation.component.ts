import { Component, ElementRef, Input, Output, EventEmitter, ViewChild, Renderer2 } from '@angular/core';

@Component({
  selector: 'stage-animation',
  templateUrl: './stage-animation.component.html',
  styleUrls: ['./stage-animation.component.css']
})
export class StageAnimationComponent {
  _randomValue: number = Math.random();

  @Input() stageType: string = 'SPOTLIGHT';
  @Input() stageZIndex: string = '10';
  @Input() lightColor: string = '#eeeeee60';
  @Input() lightShape: string = 'circle';
  @Input() lightPosition: string = 'center center';
  @Input() backgroundColor: string = '#00000050';
  @Input() animationUrl: string = '';
  @Input() animationCssClass: string = '';
  @Input() animationPosition: string = 'center center';

  @Input() scrollSource: any = document.body;
  @Input() trackScroll: boolean = true;

  // events
  @Output() onDisplay: EventEmitter<any> = new EventEmitter<any>();

  @ViewChild('stageAnimationContainer', { static: false }) _stageAnimationContainer!: ElementRef;
  @ViewChild('stageAnimationContent', { static: false }) _stageAnimationContent!: ElementRef;
  @ViewChild('stageAnimationContentIcon', { static: false }) _stageAnimationContentIcon!: ElementRef;

  _scrollTop: number = 0; 


  // NOTES:
  // To find which element is scrolling.
  //
  // function findScroller(element) {
  //   element.onscroll = function() { console.log(element) }
  //   Array.from(element.children).forEach(findScroller);
  // }

  // findScroller(document.body);

  constructor(public ref: ElementRef, public renderer: Renderer2 ) {
    this.onDisplay.subscribe(ref => {
      let top: number = 0.0;

      if(this.animationUrl != '') {
      }
      else if(this.animationCssClass != '')
      {
        top = (window.innerHeight / 2) + this._scrollTop - (this._stageAnimationContentIcon.nativeElement.clientHeight / 2);

        // DEBUG
        // console.debug('top:' + top + ';window.outerHeight:' + window.outerHeight + ';_scrollTop:' + this._scrollTop);

        this._stageAnimationContentIcon.nativeElement.style.top = top + 'px';

        if(this.trackScroll) {
          this.scrollSource.addEventListener('scroll', (e: any) => {
            // alert(this._scrollTop);
            this._updatePositions();
          });

          window.addEventListener('resize', (e: any) => {
            // alert(this._scrollTop);
            this._updatePositions();
          });
        }

        this._updatePositions();
      }
    });
  }

  ngOnInit(): void {
    
  }

  ngAfterViewInit(): void {
    // this.renderer.setAttribute(this.ref.nativeElement, 'class', '');

    if(this.trackScroll) {
      this.scrollSource = this.scrollSource || document.body;

      this.scrollSource.addEventListener('scroll', (e: any) => {
        this._scrollTop = this.scrollSource.scrollTop;
      });
    }

    this.renderer.setAttribute(this.ref.nativeElement, 'style', 'display:none;position:absolute;top:0;left:0;width:100%;height:100%;');
  }

  private _updatePositions(): void {
    let top: number = (window.innerHeight / 2) + this._scrollTop - (this._stageAnimationContentIcon.nativeElement.clientHeight / 2);

    // DEBUG
    // console.debug('top:' + top + ';window.innerHeight:' + window.innerHeight + ';_scrollTop:' + this._scrollTop + ';scrollHeight:' + this.ref.nativeElement.scrollHeight + ';clientHeight:' + this._stageAnimationContentIcon.nativeElement.clientHeight);
    this._stageAnimationContentIcon.nativeElement.style.top = top + 'px';
  }

  public show(params: any = {}): void {
    this._randomValue = Math.random();

    if(this.stageType == 'SPOTLIGHT') {
      this.lightShape = 'circle';
    }

    // container; spotlight
    let style='top:0;left:0;backdrop-filter:blur(5px);background-image:radial-gradient(' + this.lightShape + ' farthest-side at 50% 50%, transparent, ' + this.lightColor + ',' + this.backgroundColor + '); background-position: ' + this.lightPosition + '; background-repeat: no-repeat;';
    this.renderer.setAttribute(this._stageAnimationContainer.nativeElement, 'style', style);

    // content; animation
    if(this.animationUrl != '') {
      style='min-width:25rem;max-width:40rem;background-image:url(\'' + this.animationUrl + '?_r=' + this._randomValue + '\');background-position:' + this.animationPosition + ';background-size:150%;background-repeat:no-repeat;';
      this.renderer.setAttribute(this._stageAnimationContent.nativeElement, 'style', style);
    }
    else if(this.animationCssClass != '')
    {
      style='position:absolute;font-size:25vw;max-width:20em;max-height:20em;';
      // this.renderer.addClass(this._stageAnimationContent.nativeElement, this.animationCssClass);
      this.animationCssClass.split(' ').forEach((value, index, array) => {
        this._stageAnimationContentIcon.nativeElement.classList.add(value);
      });
      this.renderer.setAttribute(this._stageAnimationContentIcon.nativeElement, 'style', style);
    }

    if('delay' in params) {
      setTimeout(() => {
        delete params['delay'];
        this.show(params);
      });
      return;
    }

    if('duration' in params) {
      this.renderer.setStyle(this.ref.nativeElement, 'display', 'flex');

      this.onDisplay.emit(this.ref);

      setTimeout(() => {
        this.hide();
      }, params.duration);
    }
  }

  public hide(): void {
    this.renderer.setStyle(this.ref.nativeElement, 'display', 'none');
  }
}
