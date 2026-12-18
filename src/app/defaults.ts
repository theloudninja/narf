
import { environment as env } from '../environments/environment';
import { DataContext } from './data/data-context';
import { DataEntity } from './data/data-entity';
import { DataEntityAttribute } from './data/data-entity-attribute';
import { DataSchema } from './data/data-schema';

export const dataContextsDefault: any = [
{
    entityName: "contact",
    primaryKey: "ContactId",
    slug: "contacts",
    slugSingular: "contact",
    displayName: "Contacts",
    displayNameSingular: "Contact",
    icon: "fa-people-group",
    permissionRequired: env.securityConfig.accessControl.contact,
    // params: { filter: {}, expand: {}, orderby: {'CreatedOn':'desc'}, query: {} },
    params: {},
    schema: {
    "_Parameters": [
        {"Parameter" : {
        "Name": "FirstName",
        "LogicalName": "FirstName",
        "DisplayName": "First Name",
        "UseType": "filter",
        "DataType": "string",
        "DefaultValue": "",
        "Value": "",
        "ValueRequired": false,
        "ValueRegEx": "",
        "Size": 20,
        "MaxLength": 30
        }},
        {"Parameter" : {
        "Name": "LastName",
        "LogicalName": "LastName",
        "DisplayName": "Last Name",
        "UseType": "filter",
        "DataType": "string",
        "DefaultValue": "",
        "Value": "",
        "ValueRequired": false,
        "ValueRegEx": "",
        "Size": 20,
        "MaxLength": 30
        }},
    ],
    "_Attributes": [
        // {"Attribute" : {
        // "Name": "CreatedOn",
        // "LogicalName": "CreatedOn",
        // "DisplayName": "CreatedOn",
        // "DataType": "datetime",
        // "Format": "M-dd-yyyy"
        // }},
        {"Attribute" : {
        "Name": "AccountName",
        "LogicalName": "AccountName",
        "DisplayName": "Vendor",
        "DataType": "string"
        }},
        {"Attribute" : {
        "Name": "FirstName",
        "LogicalName": "FirstName",
        "DisplayName": "FirstName",
        "DataType": "string"
        }},
        {"Attribute" : {
        "Name": "LastName",
        "LogicalName": "LastName",
        "DisplayName": "LastName",
        "DataType": "string"
        }},
        {"Attribute" : {
        "Name": "PhoneNumber",
        "LogicalName": "PhoneNumber",
        "DisplayName": "Phone",
        "DataType": "string"
        }},
        {"Attribute" : {
        "Name": "EmailAddress",
        "LogicalName": "EmailAddress",
        "DisplayName": "Email",
        "DataType": "string"
        }},
        {"Attribute" : {
        "Name": "StateProvince",
        "LogicalName": "StateProvince",
        "DisplayName": "State",
        "DataType": "string"
        }},
        {"Attribute" : {
        "Name": "Country",
        "LogicalName": "Country",
        "DisplayName": "Country",
        "DataType": "string"
        }}
    ]}
}];