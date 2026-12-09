import { Injectable } from '@angular/core';
import { HttpRequest, HttpHandler, HttpEvent, HttpInterceptor } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../environments/environment';
import { AuthenticationService } from './';
import { User } from '../_model';

@Injectable()
export class BasicAuthInterceptor implements HttpInterceptor {
    constructor(private authenticationService: AuthenticationService) { }

    intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
        // add header with basic auth credentials if user is logged in and request is to the api url
        const user = this.authenticationService.userValue;
        const isApiUrl = request.url.startsWith(environment.apiApiUrl);

        console.debug('http intercept: ' + user.isLoggedIn + ' ' + isApiUrl);
        if (user.isLoggedIn && isApiUrl) {
            console.debug('http intercept: changing request');
            request = request.clone({
                setHeaders: {
                    Authorization: `${user.ticket}`
                }
            });
        }

        return next.handle(request);
    }
}
