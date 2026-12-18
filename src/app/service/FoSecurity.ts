import { isDevMode, Injectable, inject } from "@angular/core";
import { filter, take } from 'rxjs/operators';
import { FoUtils } from "./FoUtils";

// Authentication
import { MsalService, MsalBroadcastService } from '@azure/msal-angular';
import { EventMessage, EventType, InteractionStatus, SilentRequest, AuthenticationResult, AccountInfo } from "@azure/msal-browser";
import { Router } from "@angular/router";
import { APP_CONFIG, ConfigurationSet } from "../models/ConfigurationSet";
import { MsalLoginResult } from "../models/MsalLoginResult";
import { environment as env } from "../../environments/environment.prod";

@Injectable()
export class FoSecurity extends FoUtils {

  private readonly msalService = inject(MsalService);
  private readonly msalBroadcastService = inject(MsalBroadcastService);
  private readonly router = inject(Router);
  private readonly Config: ConfigurationSet | null = inject(APP_CONFIG, { optional: true });

  constructor() {
    super();
    this.debug('Services', 'Security', 'Constructor', `${isDevMode() ? 'Development!' : 'Production!'}`);
  }

  public initLogin(callbacks: any = {}, timeoutMs = 5000): Promise<MsalLoginResult> {
    this.debug('Services', 'Security', 'initLogin', 'start');
    return new Promise((resolve) => {
      const accounts = this.msalService.instance.getAllAccounts();
       // alert('login success: ' + payload.account.username);
      
      if (accounts.length > 0) {
        this.debug('Services', 'Security', 'initLogin', true);
        resolve(new MsalLoginResult(true, this.msalService.instance.getActiveAccount() ? undefined : undefined, accounts[0]));
        return;
      }

      const timeout = setTimeout(() => {
        this.debug('Services', 'Security', 'Login timeout fallback');
        resolve(new MsalLoginResult(false));
      }, timeoutMs);

      this.msalBroadcastService.msalSubject$
        .pipe(
          filter((message: EventMessage) =>
            message.eventType === EventType.LOGIN_SUCCESS ||
            message.eventType === EventType.LOGOUT_SUCCESS ||
            message.eventType === EventType.ACQUIRE_TOKEN_SUCCESS ||
            message.eventType === EventType.ACQUIRE_TOKEN_FAILURE ||
            message.eventType === EventType.ACTIVE_ACCOUNT_CHANGED
          )
        )
        .subscribe((message: EventMessage) => {
            clearTimeout(timeout);
            const loginSuccess = message.eventType === EventType.LOGIN_SUCCESS;
            let msalLoginResult = new MsalLoginResult(loginSuccess, loginSuccess ? message.payload as AuthenticationResult : undefined, this.msalService.instance.getActiveAccount() || undefined)

            if (message.eventType === EventType.LOGIN_SUCCESS) {
                console.debug('Login successful, setting active account');
                console.debug('Login event payload:');
                console.debug(message.payload);

                const payload = message.payload as AuthenticationResult;
                this.msalService.instance.setActiveAccount(payload.account);

                if(callbacks.onLogin && message.eventType === EventType.LOGIN_SUCCESS) {
                  // EventType.LOGIN_SUCCESS signals that the user has logged in. 
                  // Its payload is now an AccountInfo
                  callbacks.onLogin(msalLoginResult);
                }
            }
            else if (message.eventType === EventType.LOGOUT_SUCCESS) {
                console.debug('Logout successful, clearing active account');
                this.msalService.instance.setActiveAccount(null);

                if(callbacks.onLogout && message.eventType === EventType.LOGOUT_SUCCESS) {
                    callbacks.onLogout(msalLoginResult);
                }
            }
            else if (message.eventType === EventType.ACQUIRE_TOKEN_SUCCESS) {
                // EventType.ACQUIRE_TOKEN_SUCCESS signals that a token was successfully acquired—possibly 
                // from cache or the network. Its payload is an AuthenticationResult, including the access token.
                if(callbacks.onLogin && message.eventType === EventType.ACQUIRE_TOKEN_SUCCESS) {
                    // callbacks.onLogin(msalLoginResult);
                }
            }
            else if (message.eventType === EventType.ACQUIRE_TOKEN_FAILURE) {
                if(callbacks.onLoginFailure && message.eventType === EventType.ACQUIRE_TOKEN_FAILURE) {
                    callbacks.onLoginFailure(msalLoginResult);
                }
            }
            else if (message.eventType === EventType.ACTIVE_ACCOUNT_CHANGED) {
                console.debug('Active account changed');
                this.msalService.instance.setActiveAccount(message.payload as AccountInfo);
            }

            console.debug('Services', 'Security', 'Login event received', message);

            resolve(msalLoginResult);
        });
    });
  }

  // Always After Authentication or Cache Login exists
  public async initToken(timeoutMs = 5000): Promise<boolean> {
    this.debug('Services', 'Security', 'initToken', 'start');
    return new Promise((resolve) => {

      const timeout = setTimeout(() => {
        this.debug('Services', 'Security', 'Token timeout fallback');
        resolve(false);
      }, timeoutMs);

      this.msalBroadcastService.inProgress$
        .pipe(filter((status: InteractionStatus) => status === InteractionStatus.None), take(1))
        .subscribe(async () => {
          clearTimeout(timeout);
            this.debug('Services', 'Security', 'Token', 'Retrieving Token...');
            await this.acquireToken();
            this.debug('Services', 'Security', 'Token', 'Token Acquired');
            this.router.navigate(['']);
            resolve(true);
        })
    })

  }

  private async acquireToken(): Promise<void> {
    if (this.Config) {
      const silentRequest: SilentRequest = {
        // scopes: [`api://${this.Config?.API_CLIENT_ID}/${this.Config?.API_CLIENT_ACCESS}`],
        // scopes: ['d2a5cc47-b1bd-49c8-b77d-4fac9867339b/openid', 'profile', 'offline_access'],
        scopes: env.msalConfig.SCOPES,
        account: this.msalService.instance.getAllAccounts()[0],
      };
      const result: AuthenticationResult = await this.msalService.instance.acquireTokenSilent(silentRequest);
      this.debug('Services', 'Security', 'acquireToken', result);
    } else {
      this.error('Services', 'Security', 'acquireToken', 'Configuration is not set');
    }
  }

  logout(popup?: boolean) {
    if (popup) this.msalService.logoutPopup({ mainWindowRedirectUri: "/" });
    else this.msalService.logoutRedirect({ postLogoutRedirectUri: location.origin });
  }

}