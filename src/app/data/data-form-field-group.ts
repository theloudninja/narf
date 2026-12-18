import { signal } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { EventEmitter } from '@angular/core';
import { DataFormField } from './data-form-field';
import { DataSection } from './data-section';
import { DataEntityAttribute } from './data-entity-attribute';

export class DataFormFieldGroup {
    _iconName: string = 'fa-circle-info';
    _displayName: string = '';
    _fields: DataFormField[] = [];
    _flow: 'ROW' | 'COLUMN' | 'TABLE' | 'UNSET' = 'COLUMN';
    _formGroup: FormGroup = undefined as any;
    _formGroupName: string = '';
    _styleLibrary: 'MATERIAL' | 'NATIVE' | 'UNSET' = 'UNSET';
    _responsiveType: 'TO_COLUMN' | 'COLLAPSE' | 'UNSET' = 'TO_COLUMN';
    _dataSection: DataSection | undefined; // back-reference

    _onSave: EventEmitter<any> = new EventEmitter<any>();
    _onCancel: EventEmitter<any> = new EventEmitter<any>();

  constructor(
    iconName: string = 'fa-circle-info',
    displayName: string = '', 
    flow: 'ROW' | 'COLUMN' | 'TABLE' | 'UNSET' = 'COLUMN', 
    fields: DataFormField[] = [], 
    formGroup: FormGroup = undefined as any, 
    formGroupName: string = '', 
    styleLibrary: 'MATERIAL' | 'NATIVE' | 'UNSET' = 'UNSET',
    responsiveType: 'TO_COLUMN' | 'COLLAPSE' | 'UNSET' = 'TO_COLUMN') {
    this._iconName = iconName;
    this._displayName = displayName;
    this._flow = flow;
    this._fields = fields;
    this._formGroup = formGroup;
    this._formGroupName = formGroupName;
    this._styleLibrary = styleLibrary;
    this._responsiveType = responsiveType;

    this._initFields();
  }

  private _pushAttribute(attribute: DataEntityAttribute): void {
    if(!this._dataSection?.dataLayout?.dataCore?.primaryEntity?.attributes.includes(attribute)) {
      this._dataSection?.dataLayout?.dataCore?.primaryEntity?.attributes.push(attribute);
    }
  }

  private _initFields(): void {
    for(let field of this._fields) {
      field._fieldGroup = this;
      this._pushAttribute(field as DataEntityAttribute);
    }
  }

  public get iconName(): string {
    return this._iconName;
  }

  public get displayName(): string {
    return this._displayName;
  }

  public get fields(): DataFormField[] {
    return this._fields;
  }

  public set fields(value: DataFormField[]) {
    this._fields = value;
    this._initFields();
  }

  public get flow(): 'ROW' | 'COLUMN' | 'TABLE' | 'UNSET' {
    return this._flow;
  }

  public get formGroup(): FormGroup {
    return this._formGroup;
  }

  public get formGroupName(): string {
    return this._formGroupName;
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

  public set dataSection(value: DataSection | undefined) {
      this._dataSection = value;
  }

  public get dataSection(): DataSection | undefined {
      return this._dataSection;
  }
  
  public get onSave(): EventEmitter<any> {
    return this._onSave;
  }

  public get onCancel(): EventEmitter<any> {
    return this._onCancel;
  }
}