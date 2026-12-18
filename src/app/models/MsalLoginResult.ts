import { AuthenticationResult, AccountInfo } from "@azure/msal-browser";

export class MsalLoginResult {
    success: boolean;
    authenticationResult?: AuthenticationResult;
    accountInfo?: AccountInfo;

    constructor(success: boolean, authenticationResult?: AuthenticationResult | undefined, accountInfo?: AccountInfo | undefined) {
        this.success = success;
        this.authenticationResult = authenticationResult;
        this.accountInfo = authenticationResult?.account || accountInfo || undefined;
    }
  }