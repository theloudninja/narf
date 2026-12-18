import { DataSchema } from './data-schema';

export class DataContext {
  private _id: string = '';
  private _displayName: string = '';
  private _iconName: string = '';
  private _slug: string = ''; // our context signature
  private _queryParams: any = {};
  private _schema: DataSchema;

  constructor(id: string) {
    this._schema = new DataSchema(id);
    this._schema.context = this;
    this._id = id;
  }

  public get id(): string {
    return this._id;
  }

  public set id(value: string) {
    this._id = value;
  }

  public get displayName(): string {
    return this._displayName;
  }

  public set displayName(value: string) {
    this._displayName = value;
  }

  public get iconName(): string {
    return this._iconName;
  }

  public set iconName(value: string) {
    this._iconName = value;
  }

  public get slug(): string {
    return this._slug;
  }

  public set slug(value: string) {
    this._slug = value;
  }

  public get queryParams(): any {
    return this._queryParams;
  }

  public set queryParams(value: any) {
    this._queryParams = value;
  }

  public get schema(): DataSchema {
    return this._schema;
  }

  public set schema(value: DataSchema) {
    this._schema = value;
  }
}

export class DataContextCollection {
  [name: string|number]: DataContext;
}

