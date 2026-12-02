import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-register',
  standalone: false,
  templateUrl: './register.html',
  styleUrls: ['./register.css']
})
export class RegisterComponent {
  registerForm: FormGroup;
  successMessage: boolean = false;
  errorMessage: string = '';

  constructor(
    private fb: FormBuilder, 
    private auth: AuthService, 
    private http: HttpClient,
    private router: Router
  ) {
    this.registerForm = this.fb.group({
      username: ['', Validators.required],
      password: ['', Validators.required],
      role: ['student', Validators.required]
    });
  }

  onRegister() {
    if (this.registerForm.invalid) return;

    this.errorMessage = '';
    const formValue = this.registerForm.value;
    this.http.get<any[]>(`http://localhost:3000/users?username=${formValue.username}`)
      .subscribe(existingUsers => {
        
        if (existingUsers.length > 0) {
          this.errorMessage = 'Username is already taken. Please choose another.';
          return;
        }
        const newUser = {
          username: formValue.username,
          password: formValue.password,
          role: formValue.role,
          status: 'pending' 
        };

        this.auth.register(newUser).subscribe({
          next: () => {
            this.successMessage = true;
            this.registerForm.reset();
            setTimeout(() => this.router.navigate(['/login']), 2000);
          },
          error: (err) => {
            console.error(err);
            this.errorMessage = 'Registration failed. Server error.';
          }
        });
      });
  }
}