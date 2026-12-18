import { Injectable, isDevMode } from '@angular/core';
import { WritableSignal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class SignalUtils {
    public appendToArray<T>(
        signal: WritableSignal<T[]>,
        items: T | T[]
    ): void {
        signal.update(current => {
            if (Array.isArray(items)) {
                return [...current, ...items];
            } else {
                return [...current, items];
            }
        });
    }

    public updateNestedProperty<T>(
        signal: WritableSignal<T>,
        path: string[],
        value: any
    ): void {
        signal.update(current => {
            const updated = JSON.parse(JSON.stringify(current)); // Deep clone
            let ref = updated;
            for (let i = 0; i < path.length - 1; i++) {
                ref = ref[path[i]];
            }
            ref[path[path.length - 1]] = value;
            return updated;
        });
    }
}