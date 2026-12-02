import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { tap } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private baseUrl = 'http://localhost:3000/users';
  private currentUserSubject = new BehaviorSubject<any>(this.getUserFromStorage());
  public currentUser$ = this.currentUserSubject.asObservable();

  constructor(private http: HttpClient) {}

  private getUserFromStorage() {
    const user = localStorage.getItem('currentUser');
    return user ? JSON.parse(user) : null;
  }
  login(username: string, password?: string): Observable<any[]> {
    const url = password 
      ? `${this.baseUrl}?username=${username}&password=${password}`
      : `${this.baseUrl}?username=${username}`;

    return this.http.get<any[]>(url).pipe(
      tap(users => {
        if (users.length > 0 && users[0].status !== 'pending') {
          this.saveUser(users[0]);
        }
      })
    );
  }
  register(user: any): Observable<any> {
    return this.http.post(this.baseUrl, user);
  }
  saveUser(user: any) {
    localStorage.setItem('currentUser', JSON.stringify(user));
    this.currentUserSubject.next(user);
  }
  logout() {
    localStorage.removeItem('currentUser');
    this.currentUserSubject.next(null);
  }
  getUser() {
    return this.currentUserSubject.value;
  }

  getUsername(): string {
    return this.getUser()?.username || '';
  }

  getRole(): string {
    return this.getUser()?.role || '';
  }

  isLoggedIn(): boolean {
    return !!this.getUser();
  }
}