import { Component } from '@angular/core';
import { FormControl, FormGroup, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Observable } from 'rxjs';
import { Router } from '@angular/router';
import { AuthenticationService } from '../auth';
import { BaseComponent } from '@baseng/base';

@Component({
  imports: [ReactiveFormsModule],
  providers: [AuthenticationService],
  selector: 'narf-log-in',
  templateUrl: './narf-log-in.html',
  styleUrls: ['./narf-log-in.css'],
  standalone: true,
})
export class NarfLogIn extends BaseComponent {
  _resultMessage: string = '';
  formGroupLogin!: FormGroup;

 constructor(
  private formBuilder: FormBuilder,
  private authenticationService: AuthenticationService,
  private router: Router
) {
  super();
  //  this.formGroupLogin = this.formBuilder.group({
  //    loginId: ['app-test-1@outlook.com', [Validators.required]],
  //    password: ['Testtest!123', [Validators.required]]
  //  });

   this.formGroupLogin = this.formBuilder.group({
     loginId: ['', [Validators.required]],
     password: ['', [Validators.required]]
   });

   // carcamoa1@yopmail.com 
   // StrongP@ssw0rd!
 }

 public get ResultMessage(): string {
   return this._resultMessage;
 }

 public onSubmit(): void {
    if (!this.formGroupLogin.valid) {
      return;
    }

    let loginId = this.formGroupLogin.get('loginId')?.value;
    let password = this.formGroupLogin.get('password')?.value;

    this.authenticationService.login(loginId, password, this.sessionId).subscribe({
      next: (user) => { // 200 and 300 series
        console.debug('Login successful for user: ' + JSON.stringify(user));
        this.router.navigate(['/home']);
      },
      error: (errorResponse) => { // 400 and 500 series
        console.error('Login failed: ');
        console.error(errorResponse);
        this._resultMessage = 'Login failed:\n' + (errorResponse.error.Details || errorResponse.error.details || 'Unknown error occurred.');
      }
    });
  }
}