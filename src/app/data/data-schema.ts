import { DataEntity } from './data-entity';
import { DataContext } from './data-context';

export class DataSchema {
  private _id: string = '';
  private _entities: DataEntity[] = [];
  private _context!: DataContext;
  private _primaryEntity!: DataEntity;

  constructor(id: string) {
    this._id = id;
  }

  public get id(): string {
    return this._id;
  }

  public set id(value: string) {
    this._id = value;
  }

  public get primaryEntity(): DataEntity {
    return this._primaryEntity;
  }

  // shortcut get to active entity
  public get entityName(): string {
    return this._primaryEntity ? this._primaryEntity.name : '';
  }

  // shortcut get to primary key of active entity
  public get primaryKey(): string {
    return this._primaryEntity ? this._primaryEntity.primaryKey : '';
  }

  public get context(): DataContext {
    return this._context;
  }

  public set context(value: DataContext) {
    this._context = value;
  }
  
  public get entities(): DataEntity[] {
    return this._entities;
  }

  public getEntityById(id: string): DataEntity | undefined {
    return this._entities.find(e => e.id === id);
  }

  public getEntityByName(name: string): DataEntity | undefined {
    return this._entities.find(e => e.name === name);
  }

  public addEntities(...items: DataEntity[]): DataEntity[] {
   for(let i:number = 0; i < items.length; i++) {
      items[i].schema = this;
      this._entities.push(items[i]);
      if (!this._primaryEntity) {
        this._primaryEntity = items[i];
      }
    }

    return items;
  }

  public addEntity(item: DataEntity): DataEntity {
    item.schema = this;
    this._entities.push(item);
    if (!this._primaryEntity) {
      this._primaryEntity = item;
    }
    return this._entities[this._entities.length - 1];
  }

  // public AddEntityByAny(item: any): DataEntity {
  //   let schemaItem: DataEntity = new DataEntity();
  //   schemaItem._schema = this;

  //   for(let key in item) {
  //     schemaItem[key] = item[key];
  //   }

  //   this._entities.push(schemaItem);
  //   return this._entities[this._entities.length - 1];
  // }
}