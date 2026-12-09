import { Inject, Injectable } from '@angular/core';

// @Injectable({providedIn: 'root'})
export class EntityQueryInfo {
     constructor(public entityName: string, public queryParams: any) {
     }
}
