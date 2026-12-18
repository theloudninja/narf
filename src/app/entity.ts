import { Inject, InjectionToken } from '@angular/core';

export const ENTITY_INFO = new InjectionToken<EntityQueryInfo>('Entity Info', {
  providedIn: 'root',
  factory: () => new EntityQueryInfo('account', {})
});

export class EntityQueryInfo {
     constructor(public entityName: string, public queryParams: any) {
     }
}

