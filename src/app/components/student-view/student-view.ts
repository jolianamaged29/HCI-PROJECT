import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { Router } from '@angular/router';
import { CourseService } from '../../services/course';
import { AuthService } from '../../services/auth';
import { forkJoin } from 'rxjs';

@Component({
  selector: 'app-student-view',
  standalone: false,
  templateUrl: './student-view.html',
  styleUrls: ['./student-view.css']
})
export class StudentViewComponent implements OnInit {
  allCourses: any[] = []; 
  availableCourses: any[] = []; 
  myEnrollments: any[] = [];
  categories: string[] = [];
  
  username: string = '';
  
  searchTerm: string = ''; 
  selectedCategory: string = '';

  constructor(
    private courseService: CourseService,
    private auth: AuthService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.username = this.auth.getUsername();
    this.loadData();
  }

  loadData() {
    forkJoin({
      courses: this.courseService.getCourses(),
      enrollments: this.courseService.getStudentEnrollments(this.username)
    }).subscribe(({ courses, enrollments }) => {
      this.allCourses = courses.filter(c => !c.archived);
      const uniqueCats = new Set(this.allCourses.map(c => c.category || 'General'));
      this.categories = Array.from(uniqueCats);

      this.availableCourses = [...this.allCourses];
      this.myEnrollments = enrollments;
      this.cdr.detectChanges();
    });
  }
  filterCourses() {
    const term = this.searchTerm.toLowerCase().trim();
    const cat = this.selectedCategory;

    this.availableCourses = this.allCourses.filter(course => {
      const matchesCategory = cat === '' || course.category === cat;
      const matchesTitle = term === '' || course.title.toLowerCase().includes(term);

      return matchesCategory && matchesTitle;
    });
  }

  isEnrolled(courseId: any): boolean {
    return this.myEnrollments.some(e => String(e.courseId) === String(courseId) && e.status === 'approved');
  }

  handleCourseAction(course: any) {
    if (this.isEnrolled(course.id)) {
      this.router.navigate(['/course-content', course.id]);
    } else {
      this.requestEnrollment(course);
    }
  }

  requestEnrollment(course: any) {
    const enrollment = { student: this.username, courseId: course.id, courseTitle: course.title, status: 'pending' };
    this.courseService.requestEnrollment(enrollment).subscribe(() => {
      alert('Enrollment Requested! Waiting for approval.');
      this.loadData();
    });
  }

  getCategoryColor(category: string): string {
    switch(category) {
      case 'Development': return '#3B82F6'; 
      case 'Business': return '#10B981';    
      case 'Design': return '#EC4899';      
      case 'Marketing': return '#F59E0B';   
      default: return '#6B7280';            
    }
  }
}