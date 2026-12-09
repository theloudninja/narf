import { StaticStorageService } from "./static-storage.service";

export interface Storager {
    _storageService: StaticStorageService;
    get ActiveStorage(): any;
}