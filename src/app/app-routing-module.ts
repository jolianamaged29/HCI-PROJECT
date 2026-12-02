import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from './guards/auth-guard';

import { LoginComponent } from './components/login/login';
import { RegisterComponent } from './components/register/register';
import { StudentViewComponent } from './components/student-view/student-view';
import { InstructorViewComponent } from './components/instructor-view/instructor-view';
import { AdminViewComponent } from './components/admin-view/admin-view';
import { HomeComponent } from './components/home/home';
import { CourseContentComponent } from './components/course-content/course-content';
const routes: Routes = [
  { path: '', redirectTo: 'home', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'home', component: HomeComponent },
  { 
    path: 'student', 
    component: StudentViewComponent, 
    canActivate: [AuthGuard], 
    data: { role: 'student' } 
  },
  { 
    path: 'instructor', 
    component: InstructorViewComponent, 
    canActivate: [AuthGuard], 
    data: { role: 'instructor' } 
  },
  { 
    path: 'admin', 
    component: AdminViewComponent, 
    canActivate: [AuthGuard], 
    data: { role: 'admin' } 
  },
  { path: 'course-content/:id', component: CourseContentComponent }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }