import { Component, OnInit, ChangeDetectorRef, NgZone } from '@angular/core';
import { FormBuilder, FormGroup, Validators, FormArray } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { CourseService } from '../../services/course';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-instructor-view',
  standalone: false,
  templateUrl: './instructor-view.html',
  styleUrls: ['./instructor-view.css']
})
export class InstructorViewComponent implements OnInit {
  myCourses: any[] = [];
  selectedCourse: any = null; 
  courseContent: any[] = []; 
  studentStats: any[] = [];
  showMonitorDialog: boolean = false;
  
  currentUser: string = '';
  role: string = '';

  showCreateDialog: boolean = false;
  isEditMode: boolean = false;
  activeTab: number = 0; 

  courseForm: FormGroup;
  videoForm: FormGroup;
  pdfForm: FormGroup;
  quizForm: FormGroup;

  constructor(
    private fb: FormBuilder, 
    private courseService: CourseService,
    private auth: AuthService,
    private cdr: ChangeDetectorRef,
    private ngZone: NgZone
  ) {
    this.courseForm = this.fb.group({
      id: [null], 
      title: ['', Validators.required],
      price: [0, Validators.required]
    });

    this.videoForm = this.fb.group({ title: ['', Validators.required], url: ['', Validators.required], duration: [0, Validators.required] });
    this.pdfForm = this.fb.group({ title: ['', Validators.required], url: ['', Validators.required], totalPages: [0, Validators.required] });
    this.quizForm = this.fb.group({ 
      title: ['', Validators.required], 
      questions: this.fb.array([ this.createQuestionGroup() ])
    });
  }

  ngOnInit(): void {
    this.currentUser = this.auth.getUsername();
    this.role = this.auth.getRole();
    this.loadCourses();
  }
  get questions(): FormArray {
    return this.quizForm.get('questions') as FormArray;
  }

  createQuestionGroup(): FormGroup {
    return this.fb.group({
      text: ['', Validators.required],
      opt1: ['', Validators.required],
      opt2: ['', Validators.required],
      opt3: ['', Validators.required],
      opt4: ['', Validators.required],
      correct: [0, Validators.required]
    });
  }

  addQuestion() {
    this.questions.push(this.createQuestionGroup());
  }

  removeQuestion(index: number) {
    if (this.questions.length > 1) {
      this.questions.removeAt(index);
    }
  }
  
  loadCourses() {
    this.courseService.getCourses().subscribe(data => {
      if (this.role === 'admin') {
        this.myCourses = data;
      } else {
        this.myCourses = data.filter(c => c.instructor === this.currentUser);
      }
      this.cdr.detectChanges();
    });
  }

  openMonitorDialog(course: any) {
    this.selectedCourse = course;
    this.studentStats = [];
    this.showMonitorDialog = true;
    this.ngZone.run(() => {
      this.fetchDetailedStats(course.id);
    });
  }

  fetchDetailedStats(courseId: number) {
    forkJoin({
      enrollments: this.courseService.getCourseEnrollments(courseId),
      content: this.courseService.getCourseContent(courseId),
      allProgress: this.courseService.getAllProgress(),
      allGrades: this.courseService.getAllGrades()
    }).subscribe(({ enrollments, content, allProgress, allGrades }) => {
      
      const quizzes = content.filter(c => c.type === 'assignment');

      const stats = enrollments.map(enroll => {
        let totalItemProgress = 0;

        content.forEach(item => {
          const itemIdStr = String(item.id);
          let itemPercent = 0;
          const progEntry = allProgress.find(p => 
            p.student === enroll.student && String(p.contentId) === itemIdStr
          );
          if (progEntry) {
              itemPercent = progEntry.percentage;
          }
          if (item.type === 'assignment') {
            const gradeEntry = allGrades.find(g => 
              g.student === enroll.student && String(g.assignmentId) === itemIdStr
            );
            if (gradeEntry) itemPercent = 100;
          }

          totalItemProgress += itemPercent;
        });
        const avgProgress = content.length > 0 ? Math.round(totalItemProgress / content.length) : 0;
        const quizDetails = quizzes.map(quiz => {
          const gradeEntry = allGrades.find(g => 
            g.student === enroll.student && String(g.assignmentId) === String(quiz.id)
          );

          let wrongAnswers: string[] = [];

          if (gradeEntry && gradeEntry.studentAnswers) {
            wrongAnswers = quiz.questions
              .map((q: any, index: number) => {
                const studentAnsIndex = Number(gradeEntry.studentAnswers[index]);
                const correctIndex = Number(q.correct);
                if (studentAnsIndex !== correctIndex) {
                  const studentText = (q.options && q.options[studentAnsIndex]) ? q.options[studentAnsIndex] : 'No Answer';
                  const correctText = (q.options && q.options[correctIndex]) ? q.options[correctIndex] : 'Unknown';
                  
                  return `Q: "${q.text}" — ❌ Student: ${studentText} | ✅ Correct: ${correctText}`;
                }
                return null;
              })
              .filter((item: any) => item !== null);
          }

          return {
            title: quiz.title,
            score: gradeEntry ? gradeEntry.percentage : 0,
            taken: !!gradeEntry,
            wrongQuestions: wrongAnswers
          };
        });

        return {
          name: enroll.student,
          status: enroll.status,
          progress: avgProgress, 
          quizzes: quizDetails
        };
      });

      this.studentStats = [...stats]; 
      this.cdr.detectChanges(); 
    });
  }

  openCreateDialog() {
    this.isEditMode = false;
    this.courseForm.reset();
    this.showCreateDialog = true;
  }

  openEditDialog(course: any) {
    this.isEditMode = true;
    this.courseForm.patchValue(course);
    this.showCreateDialog = true;
  }

  saveCourse() {
    if (this.courseForm.invalid) return;
    const courseData = { ...this.courseForm.value, instructor: this.currentUser };
    
    if (this.isEditMode) {
      this.courseService.updateCourse(courseData.id, courseData).subscribe(() => {
        alert('Course Updated');
        this.finishSave();
      });
    } else {
      delete courseData.id;
      courseData.archived = false;
      this.courseService.addCourse(courseData).subscribe(() => {
        alert('Course Created');
        this.finishSave();
      });
    }
  }

  finishSave() {
    this.showCreateDialog = false;
    this.loadCourses();
  }

  manageCourse(course: any) {
    this.selectedCourse = course;
    this.refreshContent();
  }

  backToDashboard() {
    this.selectedCourse = null;
    this.courseContent = [];
  }

  refreshContent() {
    this.courseService.getCourseContent(this.selectedCourse.id).subscribe(data => {
      this.courseContent = data;
      this.cdr.detectChanges();
    });
  }
  moveContent(index: number, direction: 'up' | 'down') {
    if (direction === 'up' && index === 0) return;
    if (direction === 'down' && index === this.courseContent.length - 1) return;

    const swapIndex = direction === 'up' ? index - 1 : index + 1;
    
    const itemA = this.courseContent[index];
    const itemB = this.courseContent[swapIndex];

    const tempIndex = itemA.index || index;
    itemA.index = itemB.index || swapIndex;
    itemB.index = tempIndex;

    forkJoin([
      this.courseService.updateContent(itemA.id, { index: itemA.index }),
      this.courseService.updateContent(itemB.id, { index: itemB.index })
    ]).subscribe(() => {
      this.refreshContent();
    });
  }

  addVideo() {
    if(this.videoForm.invalid) return;
    const newIndex = this.courseContent.length;
    this.saveContent({ ...this.videoForm.value, type: 'video', courseId: this.selectedCourse.id, index: newIndex }, this.videoForm);
  }

  addPdf() {
    if(this.pdfForm.invalid) return;
    const newIndex = this.courseContent.length;
    this.saveContent({ ...this.pdfForm.value, type: 'pdf', courseId: this.selectedCourse.id, index: newIndex }, this.pdfForm);
  }
  addQuiz() { 
    if(this.quizForm.invalid) return; 
    const val = this.quizForm.value;
    const mappedQuestions = val.questions.map((q: any) => ({
      text: q.text,
      options: [q.opt1, q.opt2, q.opt3, q.opt4],
      correct: Number(q.correct)
    }));

    const content = { 
      title: val.title, 
      type: 'assignment', 
      courseId: this.selectedCourse.id, 
      questions: mappedQuestions,
      index: this.courseContent.length
    }; 
    
    this.saveContent(content, this.quizForm); 
  }

  saveContent(content: any, form: FormGroup) {
    this.courseService.addContent(content).subscribe(() => {
      alert('Content Added!');
      form.reset();
      if(form === this.quizForm) {
        this.questions.clear();
        this.addQuestion();
      }

      this.refreshContent();
    });
  }

  deleteContent(id: number) {
    if(confirm('Delete this item?')) {
      this.courseService.deleteContent(id).subscribe(() => this.refreshContent());
    }
  }

  archiveCourse(course: any) {
    this.courseService.updateCourse(course.id, { archived: !course.archived }).subscribe(() => this.loadCourses());
  }
}