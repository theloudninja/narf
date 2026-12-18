import { FormControl, FormGroup, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { signal, WritableSignal } from '@angular/core';
import { DataSchema } from './data-schema';
import { DataEntityAttribute } from './data-entity-attribute';

export class DataEntity {
  private _id: string = '';
  private _name: string = '';
  private _primaryKey: string = '';
  private _logicalName: string = '';
  private _displayName: string = '';
  private _iconName: string = '';
  private _readOnly: boolean = false;
  private _decrypted: boolean = false;
  private _partitionKey: string = '';
  private _schema: DataSchema = new DataSchema(''); // back-reference to schema
  private _attributes: DataEntityAttribute[] = [];

  static partial(entityName: string, displayName: string, primaryKey: string, primaryKeyValue: string, attributes: DataEntityAttribute[] = []): DataEntity {
    let entity: DataEntity = new DataEntity(entityName, entityName, primaryKey, entityName, displayName);

    entity.addAttribute(new DataEntityAttribute('', primaryKey, primaryKey, primaryKey));
    let attribute = entity.attributes.find(attr => attr.name === primaryKey);

    if(attribute) {
      attribute.valueSignal = signal<string>(primaryKeyValue);
    }
    
    if(attributes.length > 0) {
      entity.addAttributes(...attributes);
    }

    return entity;
  }

  public constructor(
    id: string = '', 
    name: string = '',
    primaryKey: string = '',
    logicalName: string = '', 
    displayName: string = '',
    iconName: string = '',
    attributes: DataEntityAttribute[] = [],
    readOnly: boolean = false,
    partitionKey: string = '', 
    decrypted: boolean = false
  ) {
    this._id = id;
    this._name = name;
    this._primaryKey = primaryKey;
    this._logicalName = logicalName;
    this._displayName = displayName;
    this._iconName = iconName;
    this._attributes = attributes;
    this._readOnly = readOnly;
    this._partitionKey = partitionKey;
    this._decrypted = decrypted;
  }

  public get id(): string {
    return this._id;
  }

  public set id(value: string) {
    this._id = value;
  }

  public get primaryKey(): string {
    return this._primaryKey;
  }

  public set primaryKey(value: string) {
    this._primaryKey = value;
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

  public set partitionKey(value: string) {
    this._partitionKey = value;
  }

  public get partitionKey(): string {
    return this._partitionKey;
  }

  public get readOnly(): boolean {
    return this._readOnly;
  }

  public get decrypted(): boolean {
    return this._decrypted;
  }

  public set decrypted(value: boolean) {
    this._decrypted = value;
  }

  public set readOnly(value: boolean) {
    this._readOnly = value;
  }

  public get schema(): DataSchema {
    return this._schema;
  }

  public set schema(value: DataSchema) {
    this._schema = value;
  }

  public get attributes(): DataEntityAttribute[] {
    return this._attributes;
  }

  public get primaryKeyAttribute(): DataEntityAttribute | undefined {
    return this._attributes.find(attr => attr.name === this._primaryKey);
  }

  public getAttributeNames(prefix: string = '', includePrimaryKey: boolean = true): string[] {
    return this._attributes
      .filter(attr => includePrimaryKey || attr.name !== this._primaryKey)
      .map(attr => prefix + attr.name);
  }

  public addAttributes(...items: DataEntityAttribute[]): DataEntityAttribute[] {
    for(let i:number = 0; i < items.length; i++) {
      this._attributes.push(items[i]);
    }
    return items;
  }
  
  public addAttribute(item: DataEntityAttribute): DataEntityAttribute {
    this._attributes.push(item);
    return this._attributes[this._attributes.length - 1];
  }
}

