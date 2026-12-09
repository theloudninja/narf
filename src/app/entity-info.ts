import { Inject, InjectionToken } from '@angular/core';
import { EntityQueryInfo } from './entity-query-info';

export const ENTITY_INFO = new InjectionToken<EntityQueryInfo>('Entity Info', {
  providedIn: 'root',
  factory: () => new EntityQueryInfo('Worker', {})
});
