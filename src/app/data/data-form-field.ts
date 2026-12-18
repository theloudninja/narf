import { signal, effect, WritableSignal, model, ModelSignal } from '@angular/core';
import { FormControl, Validators } from '@angular/forms';
import { DataEntityAttribute } from './data-entity-attribute';
import { DataFormFieldGroup } from './data-form-field-group';
import { DataEntity } from './data-entity'
import { DataFormSheet } from './data-form-sheet';

// supports parameters or attributes
export class DataFormField extends DataEntityAttribute {

    _flow: 'ROW' | 'COLUMN' | 'TABLE' | 'UNSET' = 'ROW';
    _formControl: string | FormControl = undefined as any;
    _formControlName: string = '';
    _controlType: 'TEXT' | 'SELECT' | 'RADIO' | 'CHECKBOX' | 'DATETIME' | 'DATE' | 'SLIDER' | 'TEXTAREA' | 'ANCHOR' | 'LABEL' = 'TEXT';
    _size: string = '';
    _maxLength: string = '';
    _required: boolean = false;
    _styleLibrary: 'MATERIAL' | 'NATIVE' | 'UNSET' = 'UNSET';
    _responsiveType: 'TO_COLUMN' | 'COLLAPSE' | 'UNSET' = 'TO_COLUMN';
    _url: WritableSignal<string> = signal<string>('');
    _urlText: WritableSignal<string> = signal<string>('');
    _urlTarget: WritableSignal<string> = signal<string>('');
    _urlTitle: WritableSignal<string> = signal<string>('');
    _fRef: Function | undefined = undefined;
    _urlOther: WritableSignal<string> = signal<string>('');
    _urlTextOther: WritableSignal<string> = signal<string>('');
    _urlOtherTarget: WritableSignal<string> = signal<string>('');
    _urlOtherTitle: WritableSignal<string> = signal<string>('');
    _fRefOther: Function | undefined = undefined;
    _fRefParamOther: WritableSignal<any> = signal<any>(undefined);

    _fieldGroup: DataFormFieldGroup | undefined; // back-reference
    _sheet: DataFormSheet | undefined = undefined; // back-reference

    constructor(
        iconName: string = '', 
        name: string = '', 
        logicalName: string = '', 
        displayName: string = '', 
        dataType: 'STRING' | 'DATETIME' | 'INTEGER' | 'DECIMAL' | 'BOOLEAN' | 'BLOB' = 'STRING',
        controlType: 'TEXT' | 'SELECT' | 'RADIO' | 'CHECKBOX' | 'DATETIME' | 'DATE' | 'SLIDER' | 'TEXTAREA' | 'ANCHOR' | 'LABEL' = 'TEXT',
        maxLength: string = '',
        formControl: string | FormControl = undefined as any,
        required: boolean = false, 
        readOnly: boolean = false,
        valueDataset: any = undefined,
        styleLibrary: 'MATERIAL' | 'NATIVE' | 'UNSET' = 'UNSET',
        entityNameOverride: string = '',
        primaryKeyOverride: string = '', 
        flow: 'ROW' | 'COLUMN' | 'TABLE' | 'UNSET' = 'COLUMN',
        size: string = '',
        partitionKey: string = '', 
        valueRegEx: string = ''
    ) {
        super(iconName, name, logicalName, displayName, dataType, entityNameOverride, primaryKeyOverride, readOnly, partitionKey, valueRegEx, valueDataset);
        
        this.iconName = iconName;
        this.name = name;
        this.logicalName = logicalName;
        this.displayName = displayName;
        this.valueDataset = valueDataset;
        this.dataType = dataType;
        this.entityNameOverride = entityNameOverride;
        this.primaryKeyOverride = primaryKeyOverride;
        this._flow = flow;
        this._controlType = controlType;
        this._formControl = formControl;
        this._formControlName = typeof formControl == 'string' ? formControl : '';
        this._size = size;
        this._maxLength = maxLength;
        this._required = required;
        this._styleLibrary = styleLibrary;
        this.readOnly = readOnly;
        this.partitionKey = partitionKey;
        this.valueRegEx = valueRegEx;
        this.valueDataset = valueDataset;

        this._initField();
    }
    
    private _initField(): void {
        // console.debug(`Initializing field: ${this.displayName}`);
        this._styleLibrary = this.getAppliedStyleLibrary();
    }

    public get styleLibrary(): 'MATERIAL' | 'NATIVE' | 'UNSET' {
        return this._styleLibrary;
    }

    public set styleLibrary(value: 'MATERIAL' | 'NATIVE' | 'UNSET') {
        this._styleLibrary = value;
    }

    public getAppliedStyleLibrary(): 'MATERIAL' | 'NATIVE' | 'UNSET' {

        // console.debug(`here`);

        return this._styleLibrary !== 'UNSET' ? this._styleLibrary : (
            !this._fieldGroup ? this._styleLibrary : (
                this._fieldGroup._styleLibrary !== 'UNSET' ? this._fieldGroup._styleLibrary : (
                    !this._fieldGroup.dataSection ? this._fieldGroup._styleLibrary : (
                        this._fieldGroup.dataSection.styleLibrary !== 'UNSET' ? this._fieldGroup.dataSection.styleLibrary : (
                            !this._fieldGroup.dataSection.dataLayout ? this._fieldGroup.dataSection.styleLibrary : (
                                !this._fieldGroup.dataSection.dataLayout.dataCore? this._fieldGroup.dataSection.dataLayout.styleLibrary : (
                                    this._fieldGroup.dataSection.dataLayout.styleLibrary !== 'UNSET' ? this._fieldGroup.dataSection.dataLayout.styleLibrary : (
                                        !this._fieldGroup.dataSection.dataLayout.dataCore ? this._fieldGroup.dataSection.dataLayout.styleLibrary : (
                                            this._fieldGroup.dataSection.dataLayout.dataCore.styleLibrary !== 'UNSET' ? this._fieldGroup.dataSection.dataLayout.dataCore.styleLibrary : (
                                                'UNSET'
                                            )
                                        )
                                    )
                                )
                            )
                        )
                    )
                )
            )
        )
    }

    public get entity(): DataEntity | undefined {
        return this._fieldGroup?._dataSection?.dataLayout?.dataCore?.primaryEntity;
    }

    public get responsiveType(): 'TO_COLUMN' | 'COLLAPSE' | 'UNSET' {
        return this._responsiveType;
    }

    public set responsiveType(value: 'TO_COLUMN' | 'COLLAPSE' | 'UNSET') {
        this._responsiveType = value;
    }
    public get controlType(): 'TEXT' | 'SELECT' | 'RADIO' | 'CHECKBOX' | 'DATETIME' | 'DATE' | 'SLIDER' | 'TEXTAREA' | 'ANCHOR' | 'LABEL' {
        return this._controlType;
    }

    public set controlType(value: 'TEXT' | 'SELECT' | 'RADIO' | 'CHECKBOX' | 'DATETIME' | 'DATE' | 'SLIDER' | 'TEXTAREA' | 'ANCHOR' | 'LABEL') {
        this._controlType = value;
    }

    public get size(): string {
        return this._size;
    }

    public set size(value: string) {
        this._size = value;
    }

    public get maxLength(): string {
        return this._maxLength;
    }

    public set maxLength(value: string) {
        this._maxLength = value;
    }

    public get url(): string {
        return this._url();
    }

    public get urlSignal(): WritableSignal<string> {
        return this._url;
    }

    public set url(value: string) {
        this._url.set(value);
    }

    public get urlText(): string {
        return this._urlText();
    }

    public get urlTextSignal(): WritableSignal<string> {
        return this._urlText;
    }

    public set urlText(value: string) {
        this._urlText.set(value);
    }

    public get urlTarget(): string {
        return this._urlTarget();
    }

    public get urlTargetSignal(): WritableSignal<string> {
        return this._urlTarget;
    }

    public set urlTarget(value: string) {
        this._urlTarget.set(value);
    }

    public get urlTitle(): string {
        return this._urlTitle();
    }

    public get urlTitleSignal(): WritableSignal<string> {
        return this._urlTitle;
    }

    public set urlTitle(value: string) {
        this._urlTitle.set(value);
    }

    public get fRef(): Function | undefined {
        return this._fRef;
    }

    public set fRef(value: Function | undefined) {
        this._fRef = value;
    }

    public get urlOther(): string {
        return this._urlOther();
    }

    public get urlOtherSignal(): WritableSignal<string> {
        return this._urlOther;
    }

    public set urlOther(value: string) {
        this._urlOther.set(value);
    }

    public get urlTextOther(): string {
        return this._urlTextOther();
    }

    public get urlTextOtherSignal(): WritableSignal<string> {
        return this._urlTextOther;
    }

    public set urlTextOther(value: string) {
        this._urlTextOther.set(value);
    }

    public get urlOtherTarget(): string {
        return this._urlOtherTarget();
    }

    public get urlOtherTargetSignal(): WritableSignal<string> {
        return this._urlOtherTarget;
    }

    public set urlOtherTarget(value: string) {
        this._urlOtherTarget.set(value);
    }

    public get urlOtherTitle(): string {
        return this._urlOtherTitle();
    }

    public get urlOtherTitleSignal(): WritableSignal<string> {
        return this._urlOtherTitle;
    }

    public set urlOtherTitle(value: string) {
        this._urlOtherTitle.set(value);
    }

    public get fRefOther(): Function | undefined {
        return this._fRefOther;
    }

    public set fRefOther(value: Function | undefined) {
        this._fRefOther = value;
    }

    public get fRefParamOther(): any {
        return this._fRefParamOther();
    }

    public get fRefParamOtherSignal(): WritableSignal<any> {
        return this._fRefParamOther;
    }

    public set fRefParamOther(value: any) {
        this._fRefParamOther.set(value);
    }

    public get required(): boolean {
        return this._required;
    }

    public set required(value: boolean) {
        this._required = value;
    }

    public get flow(): 'ROW' | 'COLUMN' | 'TABLE' | 'UNSET' {
        return this._flow;
    }

    public set flow(value: 'ROW' | 'COLUMN' | 'TABLE' | 'UNSET') {
        this._flow = value;
    }

    public get fieldGroup(): DataFormFieldGroup | undefined {
        return this._fieldGroup;
    }


    public get formControl(): string | FormControl {
        return this._formControl;
    }

    public set formControl(value: string | FormControl) {
        this._formControl = value;
    }

    public get formControlName(): string {
        return this._formControlName;
    }

    public set formControlName(value: string) {
        this._formControlName = value;
    }
}