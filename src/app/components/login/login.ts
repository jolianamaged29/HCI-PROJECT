import { Component, ChangeDetectorRef } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-login',
  standalone: false,
  templateUrl: './login.html',
  styleUrls: ['./login.css']
})
export class LoginComponent {
  username = '';
  password = '';
  errorMessage = '';

  constructor(
    private auth: AuthService, 
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  onLogin() {
    this.errorMessage = '';

    this.auth.login(this.username, this.password).subscribe({
      next: (users: any[]) => {
        
        if (users.length > 0) {
          const user = users[0];
          if (user.status === 'pending') {
            this.errorMessage = 'Account pending approval. Please contact Admin.';
            this.cdr.detectChanges();
            return;
          }
          if (user.status && user.status !== 'active') {
            this.errorMessage = 'Your account is disabled.';
            this.cdr.detectChanges();
            return;
          }
          this.auth.saveUser(user);
          
          if (user.role === 'admin') {
            this.router.navigate(['/admin']);
          } else if (user.role === 'instructor') {
            this.router.navigate(['/instructor']);
          } else {
            this.router.navigate(['/student']);
          }

        } else {
          this.errorMessage = 'Invalid username or password';
          this.cdr.detectChanges();
        }
      },
      error: () => {
        this.errorMessage = 'Login failed. Server error.';
        this.cdr.detectChanges();
      }
    });
  }
}