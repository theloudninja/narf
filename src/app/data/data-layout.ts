import { DataCore } from "./data-core";
import { ElementFlow, ResponsiveType, StyleLibrary } from "./data-enums";
import { DataSection } from "./data-section";

export class DataLayout {
    private _id: string;
    private _displayName: string;
    private _iconName: string;
    private _flow: 'ROW' | 'COLUMN' | 'TABLE' | 'UNSET' = 'UNSET';
    private _sections: DataSection[] = [];
    private _dataCore: DataCore | undefined;
    private _styleLibrary: 'MATERIAL' | 'NATIVE' | 'UNSET' = 'UNSET';
    private _responsiveType: 'TO_COLUMN' | 'COLLAPSE' | 'UNSET' = 'TO_COLUMN';

    constructor(
        id: string,
        displayName: string = '',
        iconName: string = '',
        flow: 'ROW' | 'COLUMN' | 'TABLE' | 'UNSET' = 'UNSET',
        sections: DataSection[] = [],
        styleLibrary: 'MATERIAL' | 'NATIVE' | 'UNSET' = 'UNSET',
        responsiveType: 'TO_COLUMN' | 'COLLAPSE' | 'UNSET' = 'TO_COLUMN'
    ) {
        this._id = id;
        this._displayName = displayName;
        this._iconName = iconName;
        this._flow = flow;
        this._sections = sections;
        this._styleLibrary = styleLibrary;
        this._responsiveType = responsiveType;

        this._initSections();
    }

    private _initSections() {
        for (let section of this._sections) {
            section.dataLayout = this;
        }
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

    public get flow(): 'ROW' | 'COLUMN' | 'TABLE' | 'UNSET' {
        return this._flow;
    }

    public set flow(value: 'ROW' | 'COLUMN' | 'TABLE' | 'UNSET') {
        this._flow = value;
    }

    public get sections(): DataSection[] {
        return this._sections;
    }

    public set sections(value: DataSection[]) {
        this._sections = value;
        this._initSections();
    }

    public get dataCore(): DataCore | undefined {
        return this._dataCore;
    }

    public set dataCore(value: DataCore | undefined) {
        this._dataCore = value;
    }

    public getDataSectionById(id: string): DataSection {
        return this._sections.find(section => section.id === id) as DataSection;
    }

    public getDataSectionByName(name: string): DataSection {
        return this._sections.find(section => section.displayName === name) as DataSection;
    }

    public addSection(item: DataSection): DataSection {
        this._sections.push(item);
        item.dataLayout = this;
        return this._sections[this._sections.length - 1];
    }

    public addSections(...items: DataSection[]): DataSection[] {
        for(let i:number = 0; i < items.length; i++) {
            this._sections.push(items[i]);
            items[i].dataLayout = this;
        }
        return items;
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
}