import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';
import { map } from 'rxjs/operators';

import { environment as env } from '../../environments/environment';
import { User } from '../models';

import { userDefault } from '../dictionary';
import { BaseComponent } from '@baseng/base';

@Injectable({ providedIn: 'root' })
export class AuthenticationService extends BaseComponent {

    constructor(
        private router: Router,
        private http: HttpClient
    ) {
        super();
    }

    public get userContext() {
        return this.appState.userContext ?? userDefault;
    }

    login(username: string, password: string, sessionID: string) {
      let body: any = { 
        email: username, 
        password: password,
        sessionID: sessionID,
      };

      console.debug('auth: login body');
      console.debug(JSON.stringify(body));

      return this.http.post<any>(`${env.apiConfig.narfAccountApiUri}Login`, body)
          .pipe(map(resp => {

              var headers = resp['headers'],
                  body = resp.body,
                  user_data: any = {},
                  user: User = {
                    userId: '',
                    firstName: '',
                    lastName: '',
                    displayName: '',
                    accessToken: '',
                    username: '',
                    groups: [],
                    isAuthenticated: false
                  };

              // DEBUG
              // console.debug('auth');
              // console.debug(JSON.stringify(resp));

              // store user details and basic auth credentials in local storage to keep user logged in between page refreshes
              //user.authdata = window.btoa(username + ':' + password);
              if(resp.status == 200) {
                user_data = resp;
                user = {
                  userId: user_data['userid'],
                  firstName: '',
                  lastName: '',
                  displayName: user_data['displayName'],
                  accessToken: user_data['authToken'],
                  username: username,
                  groups: [],
                  isAuthenticated: true
                };

                // DEBUG
                // console.debug(JSON.stringify(user));

                this.appState.userContext = user;
              }
              else {
                this.appState.userContext = userDefault;
              }

              // console.debug('auth: user');
              // console.debug(JSON.stringify(user));

              // this.userSubject.next(user);
              
              return resp;
          }));
    }

    // basic auth
    // login(username: string, password: string) {
    //     return this.http.post<any>(`${environment.apiVmsServiceUrl}/auth`, { username, password })
    //         .pipe(map(user => {
    //             // store user details and basic auth credentials in local storage to keep user logged in between page refreshes
    //             user.authdata = window.btoa(username + ':' + password);
    //             localStorage.setItem('user', JSON.stringify(user));
    //             this.userSubject.next(user);
    //             return user;
    //         }));
    // }

    logout() {
        // remove user from local storage to log user out
        this.appState.userContext = userDefault;
        this.router.navigate(['/']);
    }
}
