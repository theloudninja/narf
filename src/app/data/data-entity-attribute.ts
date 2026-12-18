import { signal, effect, Signal,WritableSignal, model, ModelSignal, Input } from '@angular/core';
import { DataSchema } from './data-schema';

export class DataEntityAttribute {
  private _entityNameOverride: string = '';
  private _primaryKeyOverride: string = '';
  private _name: string = '';
  private _logicalName: string = '';
  private _displayName: string = '';
  private _dataType: 'STRING' | 'DATETIME' | 'INTEGER' | 'DECIMAL' | 'BOOLEAN' | 'BLOB' = 'STRING';
  private _value: WritableSignal<string> = signal(''); // The last value or stashed value for this attribute.
  private _valueRegEx: string = '';
  private _valueDataset: any;
  private _format: string = '';
  private _confidential: boolean = false;
  private _readOnly: boolean = false;
  private _decrypted: boolean = false;
  private _iconName: string = '';
  private _partitionKey: string = '';
  private _schema: DataSchema = undefined as any;
  private _entity: any = undefined as any;

  public constructor(
    iconName: string = '', 
    name: string = '', 
    logicalName: string = '', 
    displayName: string = '', 
    dataType: 'STRING' | 'DATETIME' | 'INTEGER' | 'DECIMAL' | 'BOOLEAN' | 'BLOB' = 'STRING', 
    entityNameOverride: string = '', 
    primaryKeyOverride: string = '', 
    readOnly: boolean = false, 
    partitionKey: string = '', 
    valueRegEx: string = '', 
    valueDataset: any = undefined) {
      
    this._iconName = iconName;
    this._name = name;
    this._logicalName = logicalName;
    this._displayName = displayName;
    this._dataType = dataType;
    this._entityNameOverride = entityNameOverride;
    this._primaryKeyOverride = primaryKeyOverride;
    this._readOnly = readOnly;
    this._partitionKey = partitionKey;
    this._valueRegEx = valueRegEx;
    this._valueDataset = valueDataset;
  }

  public get entityNameOverride(): string {
    if(this._entityNameOverride == '') {
      return this._schema.entityName;
    }
    else {
      return this._entityNameOverride;
    }
  }

  public set entityNameOverride(value: string) {
    this._entityNameOverride = value;
  }

  public get primaryKeyOverride(): string {
    if(this._primaryKeyOverride == '') {
      return this._schema.primaryKey;
    }
    else {
      return this._primaryKeyOverride;
    }
  }

  public set primaryKeyOverride(value: string) {
    this._primaryKeyOverride = value;
  }

  public get name(): string {
    return this._name;
  }

  public set name(value: string) {
    this._name = value;
  }

  public get iconName(): string {
    return this._iconName;
  }

  public set iconName(value: string) {
    this._iconName = value;
  }

  public get logicalName(): string {
    return this._logicalName;
  }

  public set logicalName(value: string) {
    this._logicalName = value;
  }

  public get displayName(): string {
    return this._displayName;
  }

  public set displayName(value: string) {
    this._displayName = value;
  }

  public get dataType(): 'STRING' | 'DATETIME' | 'INTEGER' | 'DECIMAL' | 'BOOLEAN' | 'BLOB' {
    return this._dataType;
  }

  public set dataType(value: 'STRING' | 'DATETIME' | 'INTEGER' | 'DECIMAL' | 'BOOLEAN' | 'BLOB') {
    this._dataType = value;
  }

  public get value(): string {
    return this._value();
  }

  public get valueSignal(): WritableSignal<string> {
    return this._value;
  }

  public set value(value: string) {
    this._value.set(value);
  }

  public set valueSignal(value: WritableSignal<string>) {
    this._value = value;
  }

  public get valueRegEx(): string {
    return this._valueRegEx;
  }

  public set valueRegEx(value: string) {
    this._valueRegEx = value;
  }

  public get valueDataset(): any {
    return this._valueDataset;
  }

  public set valueDataset(value: any) {
    this._valueDataset = value;
  }

  public get format(): any {
    return this._format;
  }

  public set format(value: any) {
    this._format = value;
  }

  public set partitionKey(value: any) {
    this._partitionKey = value;
  }

  public get partitionKey(): any {
    return this._partitionKey;
  }

  public get confidential(): any {
    return this._confidential;
  }

  public set confidential(value: any) {
    this._confidential = value;
  }

  public get readOnly(): any {
    return this._readOnly;
  }

  public set readOnly(value: any) {
    this._readOnly = value;
  }

  public get decrypted(): any {
    return this._decrypted;
  }

  public set decrypted(value: any) {
    this._decrypted = value;
  }

  public get schema(): DataSchema {
    return this._schema;
  }

  public set schema(value: DataSchema) {
    this._schema = value;
  }
}