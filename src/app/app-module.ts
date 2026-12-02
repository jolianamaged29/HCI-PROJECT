import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { HttpClientModule } from '@angular/common/http';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';

import { AppRoutingModule } from './app-routing-module';
import { AppComponent } from './app.component';
import { LoginComponent } from './components/login/login';
import { RegisterComponent } from './components/register/register';
import { StudentViewComponent } from './components/student-view/student-view';
import { InstructorViewComponent } from './components/instructor-view/instructor-view';
import { AdminViewComponent } from './components/admin-view/admin-view';
import { HomeComponent } from './components/home/home';
import { CourseContentComponent } from './components/course-content/course-content';

// PrimeNG Modules
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { TableModule } from 'primeng/table';
import { CardModule } from 'primeng/card';
import { InputTextareaModule } from 'primeng/inputtextarea';
import { DialogModule } from 'primeng/dialog';
import { TabViewModule } from 'primeng/tabview';
import { FieldsetModule } from 'primeng/fieldset';
import { TooltipModule } from 'primeng/tooltip';
import { ProgressBarModule } from 'primeng/progressbar';
import { RadioButtonModule } from 'primeng/radiobutton';
import { PdfViewerModule } from 'ng2-pdf-viewer';

@NgModule({
  declarations: [
    AppComponent,
    LoginComponent,
    RegisterComponent,
    StudentViewComponent,
    InstructorViewComponent,
    AdminViewComponent,
    HomeComponent,
    CourseContentComponent
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    HttpClientModule,
    ReactiveFormsModule,
    FormsModule,
    BrowserAnimationsModule,
    
    // PrimeNG UI Modules
    ButtonModule,
    InputTextModule,
    TableModule,
    CardModule,
    InputTextareaModule,
    DialogModule,
    TabViewModule,
    FieldsetModule,
    TooltipModule,
    ProgressBarModule,
    RadioButtonModule,
    PdfViewerModule
  ],
  providers: [],
  bootstrap: [AppComponent]
})
export class AppModule { }