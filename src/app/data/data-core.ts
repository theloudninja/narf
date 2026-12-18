import { signal, WritableSignal, effect, inject, ChangeDetectorRef } from "@angular/core";
import { DataFormSheet } from "./data-form-sheet";

import { Validators, AbstractControl } from "@angular/forms";

import { DataLayout } from "./data-layout";
import { DataContext } from "./data-context";
import { DataEntity } from "./data-entity";
import { DataFormField } from "./data-form-field";
import { DateUtil, Util } from "../Util";
import { DataEntityAttribute } from "./data-entity-attribute";

export class DataCore extends DataContext {
    private _flow: 'ROW' | 'COLUMN' | 'TABLE' | 'UNSET' = 'COLUMN';
    private _layouts: DataLayout[] = [];
    private _sheets: DataFormSheet[] = [];
    private _styleLibrary: 'MATERIAL' | 'NATIVE' | 'UNSET' = 'UNSET';
    private _responsiveType: 'TO_COLUMN' | 'COLLAPSE' | 'UNSET' = 'TO_COLUMN';

    private _dataSource: WritableSignal<any[]> = signal<any[]>([]);

    constructor(
        id: string,
        schemaId: string,
        slug: string,
        iconName: string,
        primaryEntity: DataEntity,
        layouts: DataLayout[] = [], 
        flow: 'ROW' | 'COLUMN' | 'TABLE' | 'UNSET' = 'COLUMN',
        styleLibrary: 'MATERIAL' | 'NATIVE' | 'UNSET' = 'UNSET',
        responsiveType: 'TO_COLUMN' | 'COLLAPSE' | 'UNSET' = 'TO_COLUMN'
    ) {
        super(primaryEntity.id);
        this.id = id;
        this._flow = flow;
        this._layouts = layouts;
        this._styleLibrary = styleLibrary;
        this._responsiveType = responsiveType;

        this.iconName = iconName;
        this.slug = slug;
        this.schema.id = schemaId;
        this.schema.addEntity(primaryEntity);
        this.iconName = iconName;

        this._initLayouts();
        this._initSheets();
    }

    private _initLayouts(): void {
        for (let layout of this._layouts) {
            layout.dataCore = this;
        }
    }

    private _initSheets(): void {
        for (let sheet of this._sheets) {
            sheet.dataCore = this;
        }
    }

    public init(): void {
        var _ = this;

        let fields: DataFormField[] = this.fields,
        dcDataSource = this._dataSource();

        let fFormatValue = (field: DataFormField, record: any): any => {
            let value = record[field.logicalName];
            if(field.dataType == 'DATETIME') {
                value = !Util.isEmpty(value) ? DateUtil.toISO(value) : undefined;
            }
            return value;
        }

        let fInitFormControl = (field: DataFormField, record: any) => {
            let fieldGroup = field._fieldGroup,
            formGroup = fieldGroup?.formGroup,
            value: any = record[field.logicalName],
            formControl: AbstractControl<any,any> | null = null;

            value = fFormatValue(field, record);

            // alert(field.formControlName + ' = ' + value);

            if(formGroup) {
                if(!field.formControlName) {
                    const controlName = Object.keys(formGroup.controls ?? {}).find(
                        key => formGroup.get(key) === field.formControl
                    );
                    if(controlName) {
                        field.formControlName = controlName;
                    }
                }

                formControl = formGroup.get(field.formControlName);

                if(formControl) {
                    if(!field.required) {
                    // console.debug('Clearing validators for field: ', field.formControlName);
                        formControl?.clearValidators();
                    }

                    if(field.readOnly) {
                        // console.debug('Disabling field: ', field.formControlName);
                        formControl?.disable();
                    }

                    formControl.setValue(value);
                    field.value = value;
                    formControl?.updateValueAndValidity();
                }
            }
        };

        let fDeinterpolateFields = (fields: DataFormField[], records: any[]): void => {
            let dataSource = this._dataSource();
            if(!Array.isArray(records) || dataSource.length == 0) {
                return;
            }

            for(let i = 0; i < dataSource.length; i++) {

                let currentRecord: any = dataSource[i];
                // let formControl: AbstractControl<any,any> | null = null;

                for(let field of fields) {
                    fInitFormControl(field, currentRecord);

                    if(field.controlType == 'ANCHOR') {
                        if(field.valueDataset && (field.valueDataset.url || field.valueDataset.fRef)) {
                            if(field.valueDataset.fRef) {
                                field.fRef = field.valueDataset.fRef;
                                currentRecord[`_fRef_${field.logicalName}`] = field.valueDataset.fRef;
                            }

                            field.url = field.valueDataset.url;
                            currentRecord[`_url_${field.logicalName}`] = this._deinterpolate(field.valueDataset.url, currentRecord);

                            if(field.valueDataset.urlText) {
                                // console.debug('(fDeinterpolateFields) Deinterpolating URL Text: ' + field.valueDataset.urlText);
                                field.urlText = field.valueDataset.urlText;
                                currentRecord[`_urlText_${field.logicalName}`] = this._deinterpolate(field.valueDataset.urlText, currentRecord);
                                // console.debug('(fDeinterpolateFields) Deinterpolated URL Text: ', currentRecord[`_urlText_${field.logicalName}`]);
                            }

                            if(field.valueDataset.urlTarget) {
                                // console.debug('(fDeinterpolateFields) Deinterpolating URL Target: ' + field.valueDataset.urlTarget);
                                field.urlTarget = field.valueDataset.urlTarget;
                                currentRecord[`_urlTarget_${field.logicalName}`] = this._deinterpolate(field.valueDataset.urlTarget, currentRecord);
                                // console.debug('(fDeinterpolateFields) Deinterpolated URL Target: ', currentRecord[`_urlTarget_${field.logicalName}`]);
                            }

                            if(field.valueDataset.urlTitle) {
                                // console.debug('(fDeinterpolateFields) Deinterpolating URL Title: ' + field.valueDataset.urlTitle);
                                field.urlTitle = field.valueDataset.urlTitle;
                                currentRecord[`_urlTitle_${field.logicalName}`] = this._deinterpolate(field.valueDataset.urlTitle, currentRecord);
                                // console.debug('(fDeinterpolateFields) Deinterpolated URL Title: ', currentRecord[`_urlTitle_${field.logicalName}`]);
                            }

                            // console.debug('(fDeinterpolateFields) Deinterpolated URL: ', field.displayName, '; ', field.valueDataset.url, '; URL = ', field.urlSignal(), '; URL Text = ', field.urlTextSignal());
                            // console.debug('(fDeinterpolateFields) Deinterpolated URL: ', field.urlSignal(), '; URL Text = ', field.urlTextSignal());
                        }

                        if(field.valueDataset && (field.valueDataset.urlOther || field.valueDataset.fRefOther)) {
                            if(field.valueDataset.fRefOther) {
                                // alert('(fDeinterpolateFields) Deinterpolating fRefOther: ' + field.valueDataset.fRefOther);
                                // console.debug('(fDeinterpolateFields) Deinterpolating fRefOther: ' + field.valueDataset.fRefOther);
                                field.fRefOther = field.valueDataset.fRefOther;
                                currentRecord[`_fRefOther_${field.logicalName}`] = field.valueDataset.fRefOther;
                            }

                            if(field.valueDataset.fRefParamOther) {
                                field.fRefParamOther = field.valueDataset.fRefParamOther;
                                currentRecord[`_fRefParamOther_${field.logicalName}`] = typeof field.valueDataset.fRefParamOther === 'string' ? 
                                this._deinterpolate(field.valueDataset.fRefParamOther, currentRecord) : field.valueDataset.fRefParamOther;
                                // alert(field.name + ': (fDeinterpolateFields) Deinterpolating fRefParamOther: ' + field.valueDataset.fRefParamOther + '; deinterpolated = ' + field.fRefParamOther);
                            }

                            if(field.valueDataset.urlOther) {
                                // console.debug('(fDeinterpolateFields) Deinterpolating URL Other: ' + field.valueDataset.urlOther);
                                field.urlOther = field.valueDataset.urlOther;
                                currentRecord[`_urlOther_${field.logicalName}`] = this._deinterpolate(field.valueDataset.urlOther, currentRecord);
                            }

                            if(field.valueDataset.urlTextOther) {
                                // console.debug('(fDeinterpolateFields) Deinterpolating URL Other Text: ' + field.valueDataset.urlTextOther);
                                field.urlTextOther = field.valueDataset.urlTextOther;
                                currentRecord[`_urlTextOther_${field.logicalName}`] = this._deinterpolate(field.valueDataset.urlTextOther, currentRecord);
                                // console.debug('(fDeinterpolateFields) Deinterpolated URL Other Text: ', field.urlTextOtherSignal());
                            }

                            if(field.valueDataset.urlOtherTarget) {
                                // console.debug('(fDeinterpolateFields) Deinterpolating URL Other Target: ' + field.valueDataset.urlOtherTarget);
                                field.urlOtherTarget = field.valueDataset.urlOtherTarget;
                                currentRecord[`_urlOtherTarget_${field.logicalName}`] = this._deinterpolate(field.valueDataset.urlOtherTarget, currentRecord);
                                // console.debug('(fDeinterpolateFields) Deinterpolated URL Other Target: ', field.urlOtherTargetSignal());
                            }

                            if(field.valueDataset.urlOtherTitle) {
                                // console.debug('(fDeinterpolateFields) Deinterpolating URL Other Title: ' + field.valueDataset.urlOtherTitle);
                                field.urlOtherTitle = field.valueDataset.urlOtherTitle;
                                currentRecord[`_urlOtherTitle_${field.logicalName}`] = this._deinterpolate(field.valueDataset.urlOtherTitle, currentRecord);
                                // console.debug('(fDeinterpolateFields) Deinterpolated URL Other Title: ', field.urlOtherTitleSignal());
                            }

                            // console.debug('(fDeinterpolateFields) Deinterpolated URL Other: ', field.displayName, '; ', field.valueDataset.urlOther, '; URL = ', field.urlOtherSignal(), '; URL Text = ', field.urlTextOtherSignal());
                            // console.debug('(fDeinterpolateFields) Deinterpolated URL Other: ', field.urlOtherSignal(), '; URL Text = ', field.urlTextOtherSignal());
                        }
                    }
                }
            }
        };

        let fInitSheet = () => {
            let dataSource = this._dataSource();
            if(!Array.isArray(dataSource) || dataSource.length == 0) {
                return;
            }
            fDeinterpolateFields(fields, dataSource);
        };

        let fInitLayout = () => {
            let dataSource = this._dataSource();
            let records = Array.isArray(dataSource) ? [dataSource[0]] : [dataSource];
            fDeinterpolateFields(fields, records);
        };



        // ---
        // Initialize the form controls and deinterpolate the fields based on the flow type

        if(this._flow != 'TABLE') {
            fInitLayout();
        }
        else {
            fInitSheet();
        }

        if(dcDataSource && Array.isArray(dcDataSource) && dcDataSource.length > 0) {
            let record = dcDataSource[0],
                entity = this.primaryEntity;

            if(record && entity) {
                if(!entity.primaryKeyAttribute) {
                    entity.addAttributes(new DataEntityAttribute('', entity.primaryKey, entity.primaryKey, entity.primaryKey, 'STRING'));
                }
                entity.primaryKeyAttribute!.value = record[entity.primaryKey];
                // console.debug('Set primary key attribute value for entity: ', entity.name, '; value = ', record[entity.primaryKey]);
            }
        }
    }

    private _deinterpolate(value: string, dataset: any): string {
        let result = value;
        if(!value || !dataset) {
            return value;
        }
        // console.debug('Deinterpolating value: ', value, '; dataset = ', dataset);
        result = value.replace(/\{\{(\w+)\}\}/gim, (match, p1) => {
            // console.debug(`Deinterpolating match: ${match}; key = ${p1}; value = ${dataset[p1]}`);
            return dataset[p1] ?? match;
        });

        // console.debug('Deinterpolated result: ', result);

        return result;
    }

    public get dataSource(): any[] {
        return this._dataSource();
    }

    public set dataSource(value: any[]) {
        this._dataSource.set(value);
        this.init();
    }

    public get fields(): DataFormField[] {
        let fields: DataFormField[] = [];
        for(let layout of this._layouts) {
            for(let section of layout.sections) {
                for(let fieldGroup of section.fieldGroups) {
                    if(fieldGroup && fieldGroup.fields) {
                        fields.push(...fieldGroup.fields);
                    }
                }
            }
        }

        for(let sheet of this._sheets) {
            if(sheet && sheet.fields && sheet.fields.length > 0) {
                fields.push(...sheet.fields);
            }
        }

        return fields;
    }

    public get layouts(): DataLayout[] {
        return this._layouts;
    }

    public set layouts(layouts: DataLayout[]) {
        this._layouts = layouts;
        this._initLayouts();
    }

    public get sheets(): DataFormSheet[] {
        return this._sheets;
    }

    public set sheets(sheets: DataFormSheet[]) {
        this._sheets = sheets;
        this._initSheets();
    }

    public getDataLayoutById(id: string): DataLayout {
        return this._layouts.find(layout => layout.id === id) as DataLayout;
    }

    public get primaryEntity(): DataEntity {
        return this.schema.primaryEntity;
    }

    public get flow(): 'ROW' | 'COLUMN' | 'TABLE' | 'UNSET' {
        return this._flow;
    }

    public set flow(value: 'ROW' | 'COLUMN' | 'TABLE' | 'UNSET') {
        this._flow = value;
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