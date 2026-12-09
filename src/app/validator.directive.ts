import { Directive, ElementRef, Renderer2, Input, Output, QueryList, ViewChildren, HostListener, EventEmitter, OnInit } from '@angular/core'
import { TimeoutInfo } from 'rxjs';
import { Uuid } from './Util';



export class ValidatorCollector {
  constructor() {

  }

  private _validators:any[] = [];

  public get Validators(): any[] {
    return this._validators;
  }

  public set Validators(value: any[]) {
    this._validators = value;
  }
}


@Directive({
  selector: '[validator]'
})
export class ValidatorDirective implements OnInit {

  lastTimeout: any;

  @Input() validatorId: string = Uuid.create();
  @Input() validatorDelay: number = 7000;
  @Input() validatorColors: any = {
    success: '#349334',
    fail: '#df455a',
    successBackground: '#d6e9d6',
    failBackground: '#f9dade',
  };
  @Input() validatorAnimate: boolean = true;
  @Input() validatorOn: string[] = [];
  @Input() validatorFormat: string = '';
  @Input() validatorFormatGuide: string = '';
  @Input() validatorHint: string = '';
  @Input() validatorRequired: boolean = false;
  @Input() validatorShowSuccess: boolean = false;
  @Input() validatorShowFail: boolean = true;

  @Input() validatorCollector: ValidatorCollector = new ValidatorCollector();

  @Input() validatorGroup: string = '';

  @Output() validatorOnInput: EventEmitter<any> = new EventEmitter<any>();
  @Output() validatorOnFail: EventEmitter<any> = new EventEmitter<any>();
  @Output() validatorOnSuccess: EventEmitter<any> = new EventEmitter<any>();

  private _action: Function = () => {};
  private _isValueCompleted: Function = () => {};
  private _isGroupCompleted: Function = () => {};
  private _iconRefs: any = {};

  constructor (
    private _ref: ElementRef, 
    private _renderer: Renderer2
    ) {

      this.validatorOnSuccess.subscribe(ref => {
        let style: any = this._ref.nativeElement.style,
          iconDiv: any =  null;

        if(!this.validatorAnimate || !style) {
          return;
        }

        if(!this.validatorShowSuccess) {
          if(this._iconRefs[ref.nativeElement.name]) {
            style.backgroundColor = '#ffffff';
            style.borderColor = 'initial';
            style.borderWidth = "0";
            style.outlineColor = 'initial';
            style.outlineWidth = "1px";
            this._iconRefs[ref.nativeElement.name].style.display = 'none';
          }
          return;
        }

        style.backgroundColor = this.validatorColors.successBackground;
        style.borderColor = this.validatorColors.success;
        style.borderWidth = "0";
        style.outlineColor = this.validatorColors.success;
        style.outlineWidth = "1px";
        style.outlineStyle = 'solid';

        if(!this._iconRefs[ref.nativeElement.name]) {
          iconDiv = document.createElement('DIV');
          this._renderer.appendChild(this._ref.nativeElement.parentElement, iconDiv);
          this._iconRefs[ref.nativeElement.name] = iconDiv;
        }
        else {
          iconDiv = this._iconRefs[ref.nativeElement.name];
          iconDiv.style.display = 'block';
          iconDiv.className = '';
        }

        iconDiv.classList.add('fa-solid');
        iconDiv.classList.add('fa-circle-check');
        
        this._ref.nativeElement.classList.remove('invalid');
        this._ref.nativeElement.classList.add('valid');

        iconDiv.style.color = this.validatorColors.success;
      });

      
      this.validatorOnFail.subscribe(ref => {
        let style: any = this._ref.nativeElement.style,
          iconDiv: any =  null;

        if(!this.validatorAnimate || !style || !this.validatorShowFail) {
          return;
        }

        if(this.validatorGroup == '') {
          style.backgroundColor = this.validatorColors.failBackground;
          style.borderColor = this.validatorColors.fail;
          style.outlineColor = this.validatorColors.fail;
          style.outlineWidth = "2px";
          style.outlineStyle = 'solid';
        }

        if(!this._iconRefs[ref.nativeElement.name]) {
          iconDiv = document.createElement('DIV');
          this._renderer.appendChild(this._ref.nativeElement.parentElement, iconDiv);
          this._iconRefs[ref.nativeElement.name] = iconDiv;
        }
        else {
          iconDiv = this._iconRefs[ref.nativeElement.name];
          iconDiv.style.display = 'block';
          iconDiv.className = '';
        }

        iconDiv.classList.add('fa-solid');
        iconDiv.classList.add('fa-circle-exclamation');

        this._ref.nativeElement.classList.add('invalid');
        this._ref.nativeElement.classList.remove('valid');

        iconDiv.style.color = this.validatorColors.fail;
      });
  }

  public get GetRef(): ElementRef {
    return this._ref;
  }

  public IsValueCompleted(): boolean {
    let isGroupCompleted: boolean = this.IsGroupCompleted(),
          hasValue: boolean = false,
          hasGroup: boolean = false,
          isCheckable: boolean = false,
          isChecked: boolean = false,
          result: boolean = false;
      
      // DEBUG
      // if(this._ref.nativeElement.type == 'radio') {
      //   console.debug('isValueCompleted: ' + this._ref.nativeElement.name);
      // }

      if('value' in this._ref.nativeElement) {
        hasValue = this._ref.nativeElement.value != '' ? true : false;
      }

      if(this._ref.nativeElement.type == 'radio' || this._ref.nativeElement.type == 'checkbox') {
        isCheckable = true;
        if(this._ref.nativeElement.checked == true) {
          isChecked = true;
        }
        result = this.validatorGroup != '' ? isGroupCompleted : isChecked;
      }
      else if(this._ref.nativeElement.type == 'text') {
        isCheckable = false;
        result = this.validatorGroup != '' ? isGroupCompleted : hasValue;
      }

      // if(this._ref.nativeElement.type == 'radio') {
      //   console.debug('isValueCompleted (isGroupCompleted): ' + isGroupCompleted);
      //   console.debug('isValueCompleted (result): ' + result);
      // }

      return result;
  }

  public IsGroupCompleted(): boolean {
    
    let ret = false;
      
    // console.debug('_isGroupCompleted: ' + self._ref.nativeElement.name + '; ' + self.validatorGroup);

    if(this.validatorGroup === '') {
      return ret;
    }

    for(let i=0; i < this.validatorCollector.Validators.length; i++) {
      let currentValidator = this.validatorCollector.Validators[i],
          currentRef: ElementRef = currentValidator.GetRef,
          hasValue: boolean = false,
          isCheckable: boolean = false,
          isChecked: boolean = false;

      if(currentValidator.validatorGroup != this.validatorGroup) {
        continue;
      }

      // console.debug('isGroupCompleted: looking for other input elements for: ' + self.validatorGroup);

      if('value' in currentRef.nativeElement) {
        hasValue = currentRef.nativeElement.value != '' ? true : false;
      }

      if(currentRef.nativeElement.type == 'radio' || currentRef.nativeElement.type == 'checkbox') {
        isCheckable = true;
        if(currentRef.nativeElement.checked == true) {
          isChecked = true;
        }
      }
      else if(currentRef.nativeElement.type == 'text') {
        isCheckable = false;
      }
      else {
        continue;
      }

      if(isCheckable && isChecked) {
        ret = true;
        break;
      }
      else if(!isCheckable && hasValue) {
        ret = true;
        break;
      }
    }

    console.debug('isGroupCompleted (processing result for ' + this.validatorGroup + '): ' + ret);

    return ret;
  }

  ngOnInit(): void {
    var self = this;

    this._action = (event: any) => {
      self.validatorOnInput.emit(event);

      let regex: RegExp;

      // DEBUG
      // console.debug('_action: ' + self._ref.nativeElement.name);

      // DEBUG
      // console.debug('total collected validators: ' + this.validatorCollector.Validators.length);

      if(!('value' in self._ref.nativeElement)) {
        console.debug(self._ref.nativeElement.name + ' didnt have a value property');
        return;
      }

      if(self.validatorFormat !== '') {
        regex = new RegExp(self.validatorFormat, 'gim');
        if(regex.test(self._ref.nativeElement.value)) {
          if(self.validatorRequired && !self.IsValueCompleted) {
            self.validatorOnFail.emit(self._ref);
            self._ref.nativeElement.title = 'Wrong format and the value is empty, use: ' + (this.validatorHint === '' ? self.validatorFormat : this.validatorHint);
            return;
          }
          else {
            self.validatorOnSuccess.emit(self._ref);
            self._ref.nativeElement.title = '';
          }
        }
        else {
          // DEBUG
          // console.debug('_action (wrong format): ' + self._ref.nativeElement.name + '; group: ' + self.validatorGroup);

          self.validatorOnFail.emit(self._ref);
          self._ref.nativeElement.title = 'Wrong format, use: ' + (this.validatorHint === '' ? self.validatorFormat : this.validatorHint);
        }
      }
      else {
        // DEBUG
        // console.debug('_action (no format): ' + self._ref.nativeElement.name + '; group: ' + self.validatorGroup);

        if(self.validatorRequired && !self.IsValueCompleted()) {
          // console.debug('_action (required field): ' + self._ref.nativeElement.name + '; group: ' + self.validatorGroup);
          self.validatorOnFail.emit(self._ref);
          self._ref.nativeElement.title = 'Required field';
        }
        else {
          if(self.IsValueCompleted()) {
          // DEBUG
          // console.debug('_action (success): ' + self._ref.nativeElement.name + '; group: ' + self.validatorGroup);

            self.validatorOnSuccess.emit(self._ref);
            self._ref.nativeElement.title = '';
          }
        }
      }
    };
  }

  @HostListener('keydown', ['$event'])
    onKeyDown(event: any) {

      let e = this._ref.nativeElement,
        pos: number = this._ref.nativeElement.value.length,
        posNext: number = pos + 1,
        guideCode: number = -1,
        guideCodeNext: number = -1,
        isNumberPad: boolean = false,
        isNumber: boolean = false,
        isLetter: boolean = false,
        isLetterCapital: boolean = false;

      if(this.validatorFormatGuide === '') {
        return;
      }

      e.placeholder = this.validatorFormatGuide.replaceAll('n', '1');

      if(event.keyCode == 8 || event.keyCode == 9) {
        return;
      }

      if(pos >= this.validatorFormatGuide.length) {
        event.preventDefault();
        return;
      }

      guideCode = this.validatorFormatGuide.charCodeAt(pos);
      guideCodeNext = this.validatorFormatGuide.charCodeAt(posNext);

      // console.debug('guideCode:' + guideCode + ';event.keyCode:' + event.keyCode);
      // console.debug('event.key:' + event.key + ';this.validatorFormatGuide[pos]:' + this.validatorFormatGuide[pos]);
      // console.debug(event);

      isNumberPad = (Number.isInteger(parseInt(event.key)) && (event.keyCode >= 96 && event.keyCode <= 105));
      isNumber = (event.keyCode >= 48 && event.keyCode <= 57);
      isLetterCapital = (event.keyCode >= 65 && event.keyCode <= 90);
      isLetter = (event.keyCode >= 97 && event.keyCode <= 122);

      if(guideCode == 110 && !isNumber && !isNumberPad) {  // n
        event.preventDefault();
        return;
      }

      if(guideCode == 99 && !isLetter && !isLetterCapital) { // c
        event.preventDefault();
        return;
      }

      if(guideCode != 110 && guideCode != 99) { // not 'n' or 'c'
        for(let i: number = pos; i < this.validatorFormatGuide.length; i++) {
          if(!(this.validatorFormatGuide.charCodeAt(i) == 110 || this.validatorFormatGuide.charCodeAt(i) == 99)) {
            this._ref.nativeElement.value += this.validatorFormatGuide[i];
          }
          else {
            break;
          }
        }
      }

      // alert(event.key == this.validatorFormatGuide[pos]);

      if(
        !isNumberPad
        && !isNumber
        && (isLetter || isLetterCapital)
        || (  
          event.keyCode == guideCode || event.key == this.validatorFormatGuide[pos]
        )) {
        event.preventDefault();
        return;
      }

      // if((
      //     !(
      //       (event.keyCode >= 48 && event.keyCode <= 57) || Number.isInteger(parseInt(event.key)) // 0 to 9  -- we don't have a number?
      //     ) 
      //     || (event.keyCode >= 97 && event.keyCode <= 122 && !Number.isInteger(parseInt(event.key)))  // a to z -- it's a letter and we don't have a number?
      //     || (event.keyCode >= 65 && event.keyCode <= 90) // A to Z
      //   ) 
      //   && (  
      //     event.keyCode != guideCode && event.key != this.validatorFormatGuide[pos]
      //   )) {
      //   event.preventDefault();
      //   return;
      // }



      // TODO: pattern enforcement
      // console.debug(event);
      // for(let i: number = 0; i < this.validatorOn.length; i++) {
      //   if(event.keyCode == this.validatorOn[i].charCodeAt(0)) {
      //     clearTimeout(this.lastTimeout);
      //     this._action(event);
      //     event.preventDefault();
      //     return;
      //   }
      // }
    }

  @HostListener('input', ['$event'])
    onInput(event: any) {
      // console.debug(event);
      // alert(event.inputType);

      this.trigger(event);
    }

    @HostListener('focusout', ['$event'])
    onFocusOut(event: any) {
      // console.debug(event);
      // alert(event.inputType);

      this.trigger(event, 0);
    }
  
  @HostListener('change', ['$event'])
    onChange(event: any) {
      this.trigger(event, 0);
    }

    trigger(event: any, delayOverride: number = -1) {
      clearTimeout(this.lastTimeout);
      this.lastTimeout = setTimeout(() => {
        this._action(event);
      }, (delayOverride > -1 ? delayOverride : this.validatorDelay));
    }
}



