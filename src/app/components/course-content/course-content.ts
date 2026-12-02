import { Component, OnInit, ChangeDetectorRef, ViewChild, ElementRef } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { CourseService } from '../../services/course';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-course-content',
  standalone: false,
  templateUrl: './course-content.html',
  styleUrls: ['./course-content.css']
})
export class CourseContentComponent implements OnInit {
  @ViewChild('videoPlayer') videoPlayer!: ElementRef;
  courseId!: number;
  username: string = '';
  
  course: any;
  contents: any[] = [];
  activeItem: any = null;
  safeContentUrl: SafeResourceUrl | null = null;
  
  activeProgress: any = { percentage: 0, pagesRead: 1 };
  progressMap: Map<string, number> = new Map();
  gradeMap: Map<string, number> = new Map();
  
  totalProgress: number = 0;
  averageScore: number = 0;
  showWarning: boolean = false;
  
  constructor(
    private route: ActivatedRoute,
    private courseService: CourseService,
    private auth: AuthService,
    private cdr: ChangeDetectorRef,
    private sanitizer: DomSanitizer
  ) {}

  ngOnInit(): void {
    this.courseId = Number(this.route.snapshot.paramMap.get('id'));
    this.username = this.auth.getUsername();
    this.loadData();
  }

  loadData() {
    this.courseService.getCourseById(this.courseId).subscribe(c => {
      this.course = c;
    });
    
    this.courseService.getCourseContent(this.courseId).subscribe(data => {
      this.contents = data;
      this.contents.forEach(c => this.progressMap.set(String(c.id), 0));
      this.loadInitialProgress();

      if(this.contents.length > 0 && !this.activeItem) {
         this.selectItem(this.contents[0]);
      }
      
      this.calculateAverageGrade();
    });
  }

  loadInitialProgress() {
    this.courseService.getAllStudentProgress(this.username).subscribe(allProgs => {
      if (allProgs) {
        allProgs.forEach(p => {
          if (this.progressMap.has(String(p.contentId))) {
            this.progressMap.set(String(p.contentId), p.percentage);
          }
        });
      }
      
      this.courseService.getStudentGrades(this.username).subscribe(grades => {
        grades.forEach(g => {
           this.gradeMap.set(String(g.assignmentId), g.percentage);

           if (this.progressMap.has(String(g.assignmentId))) {
             this.progressMap.set(String(g.assignmentId), 100);
           }
        });
        this.recalculateTotalLocal();
      });
    });
  }

  canAccess(targetItem: any): boolean {
    const targetIndex = this.contents.indexOf(targetItem);
    if (targetIndex <= 0) return true; 

    const prevItems = this.contents.slice(0, targetIndex);
    const prevQuizzes = prevItems.filter(i => i.type === 'assignment');

    return prevQuizzes.every(q => {
      const score = this.gradeMap.get(String(q.id)) || 0;
      return score > 50;
    });
  }

  recalculateTotalLocal() {
    if (this.contents.length === 0) {
      this.totalProgress = 0;
      return;
    }

    let sum = 0;
    this.progressMap.forEach(val => sum += val);
    const avg = Math.round(sum / this.contents.length);
    this.totalProgress = Math.min(100, Math.max(0, avg));
  }

  selectItem(item: any) {
    if (!this.canAccess(item)) {
      alert("🔒 Locked! You must score more than 50% on all previous quizzes to continue.");
      return;
    }

    this.activeItem = item;
    
    if (item.type === 'video' || item.type === 'pdf') {
      this.safeContentUrl = this.sanitizer.bypassSecurityTrustResourceUrl(item.url);
    } else {
      this.safeContentUrl = null;
    }
    this.activeProgress = { percentage: 0, pagesRead: 1 };

    this.courseService.getProgress(this.username, item.id).subscribe(p => {
      if (p) {
        this.activeProgress = p;
        if((this.activeProgress.pagesRead || 0) < 1) this.activeProgress.pagesRead = 1;
        this.progressMap.set(String(item.id), p.percentage);
        this.recalculateTotalLocal();
      } else {
        this.activeProgress = { 
          student: this.username, 
          contentId: item.id, 
          percentage: 0, 
          pagesRead: 1 
        };
      }
      this.cdr.detectChanges();
    });
  }

  prevPage() {
    if (this.activeProgress.pagesRead > 1) {
      this.activeProgress.pagesRead--;
      this.updatePdfProgress();
    }
  }

  nextPage() {
    const total = this.activeItem.totalPages || 1;
    if (this.activeProgress.pagesRead < total) {
      this.activeProgress.pagesRead++;
      this.updatePdfProgress();
    }
  }

  updatePdfProgress() {
    const total = this.activeItem.totalPages || 1;
    const newPercent = Math.round((this.activeProgress.pagesRead / total) * 100);
    this.activeProgress.percentage = newPercent;
    this.progressMap.set(String(this.activeItem.id), newPercent);
    
    this.recalculateTotalLocal();
    this.saveProgress();
  }

  onVideoTimeUpdate() {
    if (!this.videoPlayer) return;

    const video = this.videoPlayer.nativeElement;
    if (video.duration > 0) {
      const percent = Math.round((video.currentTime / video.duration) * 100);
      if (percent > this.activeProgress.percentage) {
        this.activeProgress.percentage = percent;
        this.progressMap.set(String(this.activeItem.id), percent);
        this.recalculateTotalLocal();

        if (percent % 5 === 0 || percent === 100) {
          this.saveProgress();
        }
      }
    }
  }

  saveProgress() {
    if(this.activeProgress.percentage > 100) this.activeProgress.percentage = 100;
    this.courseService.saveProgressSafe(this.activeProgress).subscribe();
  }

  submitCurrentQuiz() {
    let score = 0;
    if (this.activeItem && this.activeItem.questions) {
      for(let q of this.activeItem.questions) {
        if(q.selected == q.correct) score++; 
      }
      
      const gradeEntry = {
        student: this.username,
        assignmentId: this.activeItem.id,
        score: score,
        totalQuestions: this.activeItem.questions.length,
        percentage: (score / this.activeItem.questions.length) * 100,
        studentAnswers: this.activeItem.questions.map((q: any) => q.selected)
      };

      this.courseService.submitGrade(gradeEntry).subscribe(() => {
        alert(`Quiz Submitted! Score: ${score}/${this.activeItem.questions.length}`);
        
        this.gradeMap.set(String(this.activeItem.id), gradeEntry.percentage);

        this.activeProgress.percentage = 100;
        this.progressMap.set(String(this.activeItem.id), 100);
        this.recalculateTotalLocal();
        this.activeProgress.percentage = 100;
        this.saveProgress();
        
        this.calculateAverageGrade();
      });
    }
  }

  calculateAverageGrade() {
    this.courseService.getStudentGrades(this.username).subscribe(grades => {
      const courseGrades = grades.filter(g => this.contents.some(c => c.id === g.assignmentId));
      
      if (courseGrades.length === 0) {
        this.averageScore = 100; 
        this.showWarning = false;
        return;
      };

      let totalPercentage = 0;
      courseGrades.forEach(g => {
        totalPercentage += (g.score / g.totalQuestions);
      });

      this.averageScore = Math.round((totalPercentage / courseGrades.length) * 100);
      this.showWarning = this.averageScore < 50;
      this.cdr.detectChanges();
    });
  }
  getProgressValue(itemId: any): number {
    return this.progressMap.get(String(itemId)) || 0;
  }
}