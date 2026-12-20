import { signal, effect, WritableSignal, Component, Inject, model, Input, input, Output, Renderer2, ChangeDetectorRef, EventEmitter, AfterViewInit, AfterViewChecked } from '@angular/core';
import { ReactiveFormsModule, FormsModule, FormControl, FormGroup } from '@angular/forms';
import { NgIf, KeyValue, CommonModule } from '@angular/common';
import { DataCore } from '../data/data-core';
import { RouterModule, Router, ParamMap, ActivatedRoute, ActivationStart, ActivationEnd, NavigationEnd, Data } from '@angular/router';


import { DateUtil, Util } from '../Util';


@Component({
  selector: 'narf-fx-stage',
  standalone: true,
  templateUrl: './narf-fx-stage.component.html',
  styleUrls: ['./narf-fx-stage.component.scss'],
  imports: [RouterModule, CommonModule],
})
export class NarfFxStageComponent {

  iconPack = model<string>('fa-sharp-duotone');
  iconStyle = model<string>('fa-solid');
  iconName = model<string>('fa-store');
  iconColor = model<string>('var(--basecss-primary-color)');
  iconSize = model<string>('15rem');
  iconCssClass = model<string>('hide');
  iconCssStyle = model<string>('');

  iconSecondaryPack = model<string>('fa-sharp-duotone');
  iconSecondaryStyle = model<string>('fa-solid');
  iconSecondaryName = model<string>('fa-sparkles');
  iconSecondaryColor = model<string>('var(--basecss-primary-color)');
  iconSecondarySize = model<string>('7rem');
  iconSecondaryCssClass = model<string>('');
  iconSecondaryCssStyle = model<string>('');

  modal: boolean = true;

  stageType: string = 'SPOTLIGHT';
  stageZIndex: string = '25000';
  stageCssClass = model<string>('absolute flex flow-column justify-center align-items-center hide');
  stageCssStyle = model<string>('width:100vw;height:100vh;top:0;left:0;z-index:1000;');
  lightColor = model<string>('#eeeeee60');
  lightShape = model<'CIRCLE'|'SOLID'|'UNSET'>('CIRCLE');
  lightPosition = model<string>('center center');
  backgroundColor = model<string>('#777777cc');

  mainCaption = model<string>('Good job!');

  public _util: any = Util;
  public _dateUtil: any = DateUtil;

  constructor() {

  }

  public ngOnInit() {
    this._initUI();
  }

  private _initUI() {
    if(this.stageType == 'SPOTLIGHT') {
      this.lightShape.set('CIRCLE');
      this.stageCssStyle.set('top: 0; left: 0;width:100vw;height:100vh;top:0;left:0;z-index:1000; backdrop-filter: blur(5px); background-image: radial-gradient(' + this.lightShape().toLowerCase() + ' farthest-side at 50% 50%, transparent, ' + this.lightColor() + ',' + this.backgroundColor() + '); background-position: ' + this.lightPosition() + '; background-repeat: no-repeat;');
    }
    else if(this.stageType == 'SOLID') {
      this.lightShape.set('SOLID');
      this.stageCssStyle.set('top: 0; left: 0;width:100vw;height:100vh;top:0;left:0;z-index:1000; backdrop-filter: blur(5px); background-color:' + this.lightColor() + ';');
    }
    else {
      this.lightShape.set('UNSET');
      this.stageCssStyle.set('top: 0; left: 0;width:100vw;height:100vh;top:0;left:0;z-index:1000; backdrop-filter: blur(5px); background-image: radial-gradient(' + this.lightShape().toLowerCase() + ' farthest-side at 50% 50%, transparent, ' + this.lightColor() + ',' + this.backgroundColor() + '); background-position: ' + this.lightPosition() + '; background-repeat: no-repeat;');
    }
  }

  open() {
    let css = this.stageCssClass();
    this.stageCssClass.set(css.replace('hide', ''));

    css = this.iconCssClass();
    this.iconCssClass.set(css.replace('hide', ''));
  }
  
  close() {
    if(!this.stageCssClass().split(' ').includes('hide')) {
      this.stageCssClass.set(this.stageCssClass() + ' hide');
    }
    if(!this.iconCssClass().split(' ').includes('hide')) {
      this.iconCssClass.set(this.iconCssClass() + ' hide');
    }
  }
}
