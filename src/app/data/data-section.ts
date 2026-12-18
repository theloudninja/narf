import { FormControl, FormGroup } from '@angular/forms';
import { DataFormFieldGroup } from './data-form-field-group'; 
import { DataContext } from './data-context';
import { EventEmitter } from '@angular/core';
import { DataLayout } from './data-layout';

export class DataSection extends DataContext {
  private _fieldGroups: DataFormFieldGroup[] = [];
  private _formGroup: FormGroup = undefined as any;
  private _formGroupName: string = '';
  private _styleLibrary: 'MATERIAL' | 'NATIVE' | 'UNSET' = 'UNSET';
  private _responsiveType: 'TO_COLUMN' | 'COLLAPSE' | 'UNSET' = 'TO_COLUMN';

  private _dataLayout: DataLayout | undefined;

  private _onSave: EventEmitter<any> = new EventEmitter<any>();
  private _onCancel: EventEmitter<any> = new EventEmitter<any>();

  constructor(
    id: string, 
    displayName: string = '', 
    iconName: string = '', 
    fieldGroups: DataFormFieldGroup[] = [],
    formGroup: FormGroup = undefined as any,
    formGroupName: string = '',
    styleLibrary: 'MATERIAL' | 'NATIVE' | 'UNSET' = 'UNSET',
    responsiveType: 'TO_COLUMN' | 'COLLAPSE' | 'UNSET' = 'TO_COLUMN',
    onSave: EventEmitter<any> = new EventEmitter<any>(),
    onCancel: EventEmitter<any> = new EventEmitter<any>()
  ) {
    super(id);

    this.displayName = displayName;
    this.iconName = iconName;
    this._fieldGroups = fieldGroups;
    this._formGroup = formGroup;
    this._formGroupName = formGroupName;
    this._styleLibrary = styleLibrary;
    this._responsiveType = responsiveType;

    this._onSave = onSave;
    this._onCancel = onCancel;

    this._initFieldGroups();
  }

  private _initFieldGroups() {
    for (let fg of this._fieldGroups) {
      fg.dataSection = this;
    }
  }

  public save() {
    this._onSave.emit(this._formGroup);
  }

  public cancel() {
    this._onCancel.emit(this._formGroup);
  }

  public get dataLayout(): DataLayout | undefined {
    return this._dataLayout;
  }

  public set dataLayout(value: DataLayout | undefined) {
    this._dataLayout = value;
  }

  public get fieldGroups(): DataFormFieldGroup[] {
    return this._fieldGroups;
  }
  
  public set fieldGroups(value: DataFormFieldGroup[]) {
    this._fieldGroups = value;
    for (let fg of this._fieldGroups) {
      fg.dataSection = this;
    }
  }

  public get formGroup(): FormGroup {
    return this._formGroup;
  }

  public set formGroup(value: FormGroup) {
    this._formGroup = value;
  }

  public get formGroupName(): string {
    return this._formGroupName;
  }

  public set formGroupName(value: string) {
    this._formGroupName = value;
  }

  public get styleLibrary(): 'MATERIAL' | 'NATIVE' | 'UNSET' {
      return this._styleLibrary;
  }

  public set styleLibrary(value: 'MATERIAL' | 'NATIVE' | 'UNSET') {
      this._styleLibrary = value;
  }

  public get responsiveType(): 'TO_COLUMN' | 'COLLAPSE' | 'UNSET' {
      return this._responsiveType;
  }

  public set responsiveType(value: 'TO_COLUMN' | 'COLLAPSE' | 'UNSET') {
      this._responsiveType = value;
  }

  public addFieldGroup(item: DataFormFieldGroup): DataFormFieldGroup {
    this._fieldGroups.push(item);
    item.dataSection = this;
    return this._fieldGroups[this._fieldGroups.length - 1];
  }

  public addFieldGroups(...items: DataFormFieldGroup[]): DataFormFieldGroup[] {
    for(let i:number = 0; i < items.length; i++) {
      this._fieldGroups.push(items[i]);
      items[i].dataSection = this;
    }
    return items;
  }

  public get onSave(): EventEmitter<any> {
    return this._onSave;
  }

  public get onCancel(): EventEmitter<any> {
    return this._onCancel;
  }
}
