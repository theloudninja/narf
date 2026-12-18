import { Injectable } from '@angular/core';
import { HttpRequest, HttpHandler, HttpEvent, HttpInterceptor } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment as env } from '../../environments/environment';
import { AuthenticationService } from './';
import { User } from '../models';

@Injectable()
export class BasicAuthInterceptor implements HttpInterceptor {
    constructor(private authenticationService: AuthenticationService) { }

    intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
        // add header with basic auth credentials if user is logged in and request is to the api url
        const user = this.authenticationService.userContext;
        const isApiUrl = request.url.startsWith(env.apiConfig.narfApiUri);

        console.debug('http intercept: ' + user.isAuthenticated + ' ' + isApiUrl);
        if (user.isAuthenticated && isApiUrl) {
            console.debug('http intercept: changing request');
            request = request.clone({
                setHeaders: {
                    Authorization: `Bearer ${user.accessToken}`
                }
            });
        }

        return next.handle(request);
    }
}
