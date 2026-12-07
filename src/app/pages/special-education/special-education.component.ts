import {  Component, ElementRef, ViewChild, AfterViewInit, OnDestroy, signal} from '@angular/core';
import { RouterLink } from '@angular/router';

interface DepartmentFeature { icon: string; title: string; description: string; }
interface ProcessStep { number: string; title: string; description: string; }
interface VideoCard { title: string; description: string; src: string; poster: string; }

@Component({
  selector: 'app-special-education',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './special-education.component.html',
  styleUrl: './special-education.component.css',
})
export class SpecialEducationComponent implements AfterViewInit, OnDestroy{
  readonly playingVideos = signal<Set<string>>(new Set());
  readonly heroPlaying = signal(false);
  readonly heroVideo = '/videos/Intro.mp4';
  readonly heroPoster = '/images/hero/SpecialHero.jpeg';
  readonly features: DepartmentFeature[] = [
    { icon: 'fa-solid fa-comments', title: 'تخاطب', description: 'نطوّر مهارات التواصل والتعبير بثقة وهدوء.' },
    { icon: 'fa-solid fa-heart-pulse', title: 'تعديل سلوك', description: 'خطط عملية تساعد الطفل على بناء سلوك متوازن.' },
    { icon: 'fa-solid fa-brain', title: 'تنمية قدرات', description: 'نكتشف نقاط القوة ونحوّلها إلى مهارات يومية.' },
    { icon: 'fa-solid fa-book-open-reader', title: 'تأهيل أكاديمي', description: 'دعم فردي يقرّب المفاهيم ويثبت أثر التعلم.' },
    { icon: 'fa-solid fa-people-group', title: 'دمج', description: 'نهيّئ الطفل للمشاركة والتفاعل في بيئة داعمة.' },
  ];
  readonly process: ProcessStep[] = [
    { number: '01', title: 'تقييم شامل', description: 'نفهم احتياجات الطفل وقدراته من جميع الجوانب.' },
    { number: '02', title: 'خطة فردية', description: 'نضع أهدافاً واضحة تناسب إيقاع الطفل وأولوياته.' },
    { number: '03', title: 'تنفيذ ومتابعة', description: 'جلسات منتظمة وتواصل مستمر مع الأسرة والفريق.' },
    { number: '04', title: 'قياس التقدم', description: 'نراجع النتائج ونطوّر الخطة مع كل خطوة جديدة.' },
  ];
  readonly roles = ['أخصائي تخاطب', 'أخصائي نفسي', 'معلم تربية خاصة'];
  readonly videos: VideoCard[] = [
    { title: 'اليوم العالمي للتوحد', description: 'رسالة توعوية تحتفي بالاختلاف وتدعم القبول.', src: '/videos/Autismday.mp4', poster: '/images/video-posters/autism-day.webp' },
    { title: 'تنمية المهارات', description: 'أنشطة عملية تساعد الطفل على اكتشاف قدراته.', src: '/videos/ChildrenActivity2.mp4', poster: '/images/video-posters/children-activity-2.webp' },
    { title: 'التعلم باللعب', description: 'كل لعبة فرصة جديدة للتعلم والنمو.', src: '/videos/ChildrenActivity.mp4', poster: '/images/video-posters/children-activity.webp' },
    { title: 'خطوات نحو الدمج', description: 'نصنع بيئة تشجع المشاركة بثقة.', src: '/videos/Speaker.mp4', poster: '/images/video-posters/speaker.webp' },
  ];
  readonly faqs = [
    { question: 'متى يحتاج الطفل إلى خدمات التربية الخاصة؟', answer: 'عندما يحتاج إلى دعم إضافي في التواصل أو السلوك أو التعلم أو المهارات اليومية، يبدأ التقييم بوصفه خطوة آمنة لفهم احتياجه.' },
    { question: 'هل تبدأون بتقييم قبل وضع الخطة؟', answer: 'نعم، يبدأ المسار بتقييم شامل يساعد الفريق والأسرة على تحديد الأولويات والأهداف المناسبة.' },
    { question: 'هل تشاركون الأسرة في المتابعة؟', answer: 'نعم، التواصل مع الأسرة جزء أساسي من الخطة لضمان امتداد المهارات إلى المنزل والمواقف اليومية.' },
    { question: 'هل توجد خطة مختلفة لكل طفل؟', answer: 'كل طفل له إيقاعه واحتياجاته، لذلك تُبنى الأهداف والأنشطة بطريقة فردية قابلة للمراجعة.' },
    { question: 'كيف يمكنني بدء التسجيل؟', answer: 'اضغط على أي زر «سجل الآن» للانتقال مباشرة إلى صفحة تسجيل الطالب.' },
  ];

@ViewChild('heroVideoElement') heroVideoEl?: ElementRef<HTMLVideoElement>;
private heroObserver?: IntersectionObserver;

ngAfterViewInit(): void {
  const el = this.heroVideoEl?.nativeElement;
  if (!el) return;
  el.muted = true;
  this.heroObserver = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) el.play().catch(() => undefined);
    else el.pause();
  }, { threshold: 0.4 });
  this.heroObserver.observe(el);
}

ngOnDestroy(): void { this.heroObserver?.disconnect(); }

  playHeroVideo(element: HTMLVideoElement): void { void element.play().then(() => this.heroPlaying.set(true)).catch(() => undefined); }
  onHeroPlay(): void { this.heroPlaying.set(true); }
  onHeroPause(): void { this.heroPlaying.set(false); }

  playVideo(video: VideoCard, element: HTMLVideoElement): void {
    void element.play().then(() => this.onVideoPlay(video)).catch(() => undefined);
  }

  onVideoPlay(video: VideoCard): void { this.playingVideos.update((playing) => new Set(playing).add(video.src)); }

  onVideoPause(video: VideoCard): void {
    this.playingVideos.update((playing) => { const next = new Set(playing); next.delete(video.src); return next; });
  }

  isVideoPlaying(video: VideoCard): boolean { return this.playingVideos().has(video.src); }

  onVideoError(event: Event): void {
    const video = event.target as HTMLVideoElement;
    video.pause();
  }

readonly heroMuted = signal(true);

toggleHeroSound(): void {
  const el = this.heroVideoEl?.nativeElement;
  if (!el) return;
  el.muted = !el.muted;
  this.heroMuted.set(el.muted);
  if (!el.muted) el.play().catch(() => undefined);
}
}
