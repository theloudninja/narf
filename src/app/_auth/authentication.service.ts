import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';
import { map } from 'rxjs/operators';

import { environment } from '../../environments/environment';
import { User } from '../_model';

@Injectable({ providedIn: 'root' })
export class AuthenticationService {
    private userSubject: BehaviorSubject<User | null>;
    public user: Observable<User | null>;

    public userDefault: User = {
      userId: '',
      firstName: '',
      lastName: '',
      displayName: '',
      storeNumber: '',
      storeNumberInternal: '',
      ticket: '',
      authdata: '',
      username: '',
      password: '',
      groups: [],
      isLoggedIn: false
    };

    constructor(
        private router: Router,
        private http: HttpClient
    ) {
        this.userSubject = new BehaviorSubject(JSON.parse(localStorage.getItem('user')!));
        this.user = this.userSubject.asObservable();
    }

    public get userValue() {
        // console.debug('userValue: ' + JSON.stringify(this.userSubject.value);
        return this.userSubject.value ?? this.userDefault;
    }

    login(username: string, password: string) {
      return this.http.get<any>(`${environment.apiServiceUrl}authme?u=${username}&p=${password}`)
          .pipe(map(resp => {

              var headers = resp['headers'],
                  body = resp.body,
                  user_data: any = {},
                  user: User = {
                    userId: '',
                    firstName: '',
                    lastName: '',
                    displayName: '',
                    storeNumber: '',
                    storeNumberInternal: '',
                    ticket: '',
                    authdata: '',
                    username: '',
                    password: '',
                    groups: [],
                    isLoggedIn: false
                  };

              // DEBUG
              console.debug('auth');
              console.debug(JSON.stringify(resp));

              // store user details and basic auth credentials in local storage to keep user logged in between page refreshes
              //user.authdata = window.btoa(username + ':' + password);
              if(headers['resultCode'] == '0') {
                user_data = body[0];
                user = {
                  userId: user_data['userid'],
                  firstName: '',
                  lastName: '',
                  displayName: user_data['displayName'],
                  storeNumber: user_data['storenumber'],
                  storeNumberInternal: user_data['storenumberinternal'],
                  ticket: user_data['ticket'],
                  authdata: '',
                  username: username,
                  password: '',
                  groups: user_data.groups.split(','),
                  isLoggedIn: true
                };

                // DEBUG
                // console.debug(JSON.stringify(user));

                localStorage.setItem('user', JSON.stringify(user));
              }
              else {
                localStorage.removeItem('user');
              }

              console.debug('auth: user');
              console.debug(JSON.stringify(user));

              this.userSubject.next(user);
              return user;
          }));
    }

    // login(username: string, password: string) {
    //     return this.http.post<any>(`${environment.apiRmdServiceUrl}/auth`, { username, password })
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
        localStorage.removeItem('user');
        this.userSubject.next(null);
        this.router.navigate(['/']);
    }
}
