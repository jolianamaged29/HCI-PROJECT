import { Injectable } from '@angular/core';
import { CanActivate, Router, ActivatedRouteSnapshot } from '@angular/router';
import { AuthService } from '../services/auth';

@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate {
  
  constructor(private auth: AuthService, private router: Router) {}

  canActivate(route: ActivatedRouteSnapshot): boolean {
    const userRole = this.auth.getRole();
    const expectedRole = route.data['role'];
    if (userRole === expectedRole || userRole === 'admin') { 
      return true; 
    }
    alert('Access Denied: You do not have permission.');
    this.router.navigate(['/login']);
    return false;
  }
}