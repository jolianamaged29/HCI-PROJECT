import { Component, OnInit, ChangeDetectorRef, NgZone } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CourseService } from '../../services/course';

@Component({
  selector: 'app-admin-view',
  standalone: false,
  templateUrl: './admin-view.html',
  styleUrls: ['./admin-view.css']
})
export class AdminViewComponent implements OnInit {
  users: any[] = [];
  instructors: any[] = []; 
  courses: any[] = [];
  enrollments: any[] = []; 

  showCourseDialog: boolean = false;
  isEditMode: boolean = false;
  courseForm: FormGroup;

  constructor(
    private courseService: CourseService,
    private fb: FormBuilder,
    private cdr: ChangeDetectorRef,
    private ngZone: NgZone
  ) {
    this.courseForm = this.fb.group({
      id: [null],
      title: ['', Validators.required],
      instructor: ['', Validators.required], 
      price: [0, [Validators.required, Validators.min(0)]],
      description: [''], 
      category: ['Development'], 
      imageUrl: [''] 
    });
  }

  ngOnInit(): void {
    this.loadData();
  }

  loadData() {
    this.loadUsers();
    this.loadCourses();
    this.loadEnrollments(); 
  }
  loadUsers() {
    this.courseService.getUsers().subscribe(data => {
      this.ngZone.run(() => {
        this.users = [...data];
        this.instructors = this.users.filter(u => u.role === 'instructor');
        this.cdr.detectChanges();
      });
    });
  }

  toggleUserStatus(user: any) {
    const newStatus = user.status === 'active' ? 'pending' : 'active';
    this.courseService.updateUser(user.id, { status: newStatus }).subscribe(() => {
       user.status = newStatus;
       this.cdr.detectChanges();
    });
  }

  deleteUser(user: any) {
    if (confirm(`Delete user ${user.username}?`)) {
      this.courseService.deleteUser(user.id).subscribe(() => {
        this.users = this.users.filter(u => u.id !== user.id);
        this.cdr.detectChanges();
      });
    }
  }
  loadCourses() {
    this.courseService.getCourses().subscribe(data => {
      this.ngZone.run(() => {
        this.courses = [...data];
        this.cdr.detectChanges();
      });
    });
  }

  openCreateCourse() {
    this.isEditMode = false;
    this.courseForm.reset();
    this.courseForm.patchValue({ category: 'Development', price: 0 });
    this.showCourseDialog = true;
  }

  openEditCourse(course: any) {
    this.isEditMode = true;
    this.courseForm.patchValue(course);
    this.showCourseDialog = true;
  }

  saveCourse() {
    if (this.courseForm.invalid) return;
    const val = this.courseForm.value;

    if (this.isEditMode) {
      this.courseService.updateCourse(val.id, val).subscribe(() => {
        alert('Course Updated');
        this.showCourseDialog = false;
        this.loadCourses();
      });
    } else {
      delete val.id;
      val.archived = false;
      this.courseService.addCourse(val).subscribe(() => {
        alert('Course Created');
        this.showCourseDialog = false;
        this.loadCourses();
      });
    }
  }

  toggleArchiveCourse(course: any) {
    this.courseService.updateCourse(course.id, { archived: !course.archived }).subscribe(() => {
      course.archived = !course.archived;
      this.cdr.detectChanges();
    });
  }

  loadEnrollments() {
    this.courseService.getAllEnrollments().subscribe(data => {
      this.ngZone.run(() => {
        this.enrollments = data.filter(e => e.status === 'pending');
        this.cdr.detectChanges();
      });
    });
  }

  approveEnrollment(enrollment: any) {
    this.courseService.updateEnrollmentStatus(enrollment.id, 'approved').subscribe(() => {
      alert(`Approved ${enrollment.student}`);
      this.enrollments = this.enrollments.filter(e => e.id !== enrollment.id);
      
      this.cdr.detectChanges();
    });
  }

  rejectEnrollment(enrollment: any) {
    if(confirm('Reject this enrollment request?')) {
      this.courseService.deleteEnrollment(enrollment.id).subscribe(() => {
        this.enrollments = this.enrollments.filter(e => e.id !== enrollment.id);
        
        this.cdr.detectChanges();
      });
    }
  }
}