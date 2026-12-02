import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map, switchMap, of } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class CourseService {
  private baseUrl = 'http://localhost:3000';

  constructor(private http: HttpClient) {}
  getCourses(): Observable<any[]> { return this.http.get<any[]>(`${this.baseUrl}/courses`); }
  getCourseById(id: number): Observable<any> { return this.http.get<any>(`${this.baseUrl}/courses/${id}`); }
  getCourseContent(courseId: number): Observable<any[]> { 
    return this.http.get<any[]>(`${this.baseUrl}/contents?courseId=${courseId}`).pipe(
      map(items => items.sort((a, b) => (a.index || 0) - (b.index || 0)))
    ); 
  }
  getUsers(): Observable<any[]> { return this.http.get<any[]>(`${this.baseUrl}/users`); }
  updateUser(id: string, data: any): Observable<any> { return this.http.patch(`${this.baseUrl}/users/${id}`, data); }
  deleteUser(id: string): Observable<any> { return this.http.delete(`${this.baseUrl}/users/${id}`); }
  
  getAllEnrollments(): Observable<any[]> { return this.http.get<any[]>(`${this.baseUrl}/enrollments`); }
  getStudentEnrollments(username: string): Observable<any[]> { return this.http.get<any[]>(`${this.baseUrl}/enrollments?student=${username}`); }
  requestEnrollment(data: any): Observable<any> { return this.http.post(`${this.baseUrl}/enrollments`, data); }
  updateEnrollmentStatus(id: number, status: string): Observable<any> { return this.http.patch(`${this.baseUrl}/enrollments/${id}`, { status }); }
  deleteEnrollment(id: number): Observable<any> { return this.http.delete(`${this.baseUrl}/enrollments/${id}`); }
  getCourseEnrollments(courseId: number): Observable<any[]> { return this.http.get<any[]>(`${this.baseUrl}/enrollments?courseId=${courseId}`); }

  addCourse(course: any): Observable<any> { return this.http.post(`${this.baseUrl}/courses`, course); }
  updateCourse(id: number, data: any): Observable<any> { return this.http.patch(`${this.baseUrl}/courses/${id}`, data); }
  addContent(content: any): Observable<any> { return this.http.post(`${this.baseUrl}/contents`, content); }
  
  updateContent(id: number, data: any): Observable<any> { return this.http.patch(`${this.baseUrl}/contents/${id}`, data); }
  
  deleteContent(id: number): Observable<any> { return this.http.delete(`${this.baseUrl}/contents/${id}`); }

  getAllProgress(): Observable<any[]> { return this.http.get<any[]>(`${this.baseUrl}/progress`); }
  getAllGrades(): Observable<any[]> { return this.http.get<any[]>(`${this.baseUrl}/grades`); }
  getAllStudentProgress(username: string): Observable<any[]> { return this.http.get<any[]>(`${this.baseUrl}/progress?student=${username}`); }

  getProgress(username: string, contentId: number): Observable<any> {
    return this.http.get<any[]>(`${this.baseUrl}/progress?student=${username}&contentId=${contentId}`).pipe(
      map(results => results.length > 0 ? results[0] : null)
    );
  }

  saveProgressSafe(newProgress: any): Observable<any> {
    return this.getProgress(newProgress.student, newProgress.contentId).pipe(
      switchMap(existing => {
        if (existing) {
          const safePercentage = Math.max(existing.percentage || 0, newProgress.percentage || 0);
          if (safePercentage === existing.percentage) return of(existing);
          return this.http.patch(`${this.baseUrl}/progress/${existing.id}`, {
            percentage: safePercentage,
            pagesRead: Math.max(existing.pagesRead || 0, newProgress.pagesRead || 0)
          });
        } else {
          return this.http.post(`${this.baseUrl}/progress`, newProgress);
        }
      })
    );
  }

  getStudentGrades(username: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/grades?student=${username}`);
  }

  submitGrade(grade: any): Observable<any> {
    return this.http.get<any[]>(`${this.baseUrl}/grades?student=${grade.student}&assignmentId=${grade.assignmentId}`).pipe(
      switchMap(existing => {
        if (existing.length > 0) {
          return this.http.put(`${this.baseUrl}/grades/${existing[0].id}`, grade);
        } else {
          return this.http.post(`${this.baseUrl}/grades`, grade);
        }
      })
    );
  }
}