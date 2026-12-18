import { Directive, ElementRef, Renderer2, HostListener, Input, Output, EventEmitter, AfterContentInit } from '@angular/core'
import { MatRipple } from '@angular/material/core';

@Directive({
    selector: '[matRipplePulse]',
    providers: [MatRipple]})
    export class MatRipplePulseDirective implements AfterContentInit {

    rippleRef:any;
    _rippleTimeout: any = null;

    constructor(
        private _elementRef: ElementRef,
        private ripple: MatRipple
    ) {}

    @Input() matRipplePulseBlendMode: string = 'multiply';
    @Input() matRipplePulseColor: string = '#0000001a';
    @Input() matRipplePulseZIndex: string = '1';
    @Input() matRipplePulsePosition: string = 'absolute';
    @Input() matRipplePulseInterval: number = 500;
    @Input() matRipplePulseRadius: number = 100;
    @Input() matRipplePulseState: boolean = false;

    @Input() matRipplePulseEvent: Function = () => {};

    ngAfterContentInit(): void {
        var _ = this;

        this.onLoad();

        var f: Function = () => {
            // console.debug('ripple pulse');
            // console.debug(_.ripple);
            if (_.ripple) {
                if(_.matRipplePulseState == true)
                {
                    var fRipple: Function = () => {
                        _.rippleRef = this.ripple.launch({ centered: true, persistent: false, radius: _.matRipplePulseRadius });
                        _.rippleRef.element.style.position = this.matRipplePulsePosition;
                        _.rippleRef.element.style.mixBlendMode = this.matRipplePulseBlendMode;
                        _.rippleRef.element.style.backgroundColor = this.matRipplePulseColor;
                        _.rippleRef.element.style.zIndex = this.matRipplePulseZIndex;
                        _.rippleRef.element.style.left = '18%';
                    }

                    for(let i:number = 0; i < 2; i++) {
                        setTimeout(fRipple, 300 * i);
                    }
                }

                _._rippleTimeout = setTimeout(f, _.matRipplePulseInterval);
            }
        };

        this.matRipplePulseEvent = () => {
            // this.matRipplePulseState = !this.matRipplePulseState;

            if(!this.matRipplePulseState) {
                if(this._rippleTimeout) {
                    clearTimeout(this._rippleTimeout);
                }
                return;
            }

            setTimeout(f, this.matRipplePulseInterval);
        };

        this.matRipplePulseEvent();
    }

    @HostListener('click', ['$event'])
    onClick(event: any) {
        console.debug(event);
        event.preventDefault();
        this.matRipplePulseEvent();
    }

    onLoad(): void {
        if (this._elementRef && this._elementRef.nativeElement) {
            this._elementRef.nativeElement.style.overflow = 'hidden';
        }
    }
}
