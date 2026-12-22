import {
  AfterViewInit,
  Component,
  ElementRef,
  inject,
  signal,
  ViewChild,
} from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { RevealDirective } from '../../shared/directives/reveal.directive';

interface InformationCard {
  icon: string;
  title: string;
  description: string;
  featured?: boolean;
  badge?: string;
}
interface ProcessStep {
  number: string;
  title: string;
  description: string;
}

interface VideoCard {
  title: string;
  description: string;
  youtubeId: string;
}

@Component({
  selector: 'app-special-education',
  standalone: true,
  imports: [RouterLink, RevealDirective],
  templateUrl: './special-education.component.html',
  styleUrl: './special-education.component.css',
})

export class SpecialEducationComponent implements AfterViewInit {
  private readonly sanitizer = inject(DomSanitizer);

  readonly activeVideo = signal<VideoCard | null>(null);
  readonly heroPlaying = signal(false);

  readonly heroPoster = '/images/hero/SpecialHero.jpeg';
  readonly heroYoutubeId = 'oJbIfx0v-lg';

  readonly whatsappUrl =
    'https://api.whatsapp.com/send?phone=966548437888';
    readonly showAchievementIntro = signal(true);

@ViewChild('introSkipButton')
private introSkipButton?: ElementRef<HTMLButtonElement>;

@ViewChild('specialTitle')
private specialTitle?: ElementRef<HTMLHeadingElement>;

ngAfterViewInit(): void {
  this.introSkipButton?.nativeElement.focus({ preventScroll: true });
    // Keep the page usable even if a browser does not dispatch animationend.
    window.setTimeout(() => this.closeAchievementIntro(), 4000);
}

onAchievementIntroAnimationEnd(event: AnimationEvent): void {
  // تجاهل نهاية حركة الصورة؛ نغلق الطبقة عند انتهاء حركة الخلفية فقط.
  if (event.target !== event.currentTarget) {
    return;
  }

  this.closeAchievementIntro();
}

onAchievementIntroKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape') {
    event.preventDefault();
    this.closeAchievementIntro();
    return;
  }

  // يوجد زر واحد داخل الطبقة، لذا يبقى التركيز عليه عند ضغط Tab.
  if (event.key === 'Tab') {
    event.preventDefault();
    this.introSkipButton?.nativeElement.focus();
  }
}

closeAchievementIntro(): void {
  if (!this.showAchievementIntro()) {
    return;
  }

  this.showAchievementIntro.set(false);

  // إعادة التركيز إلى عنوان الصفحة بعد إزالة الطبقة.
  requestAnimationFrame(() => {
    this.specialTitle?.nativeElement.focus({ preventScroll: true });
  });
}

  readonly features: InformationCard[] = [
    {
      icon: 'fa-solid fa-comments',
      title: 'تخاطب',
      description: 'نطوّر مهارات التواصل والتعبير بثقة وهدوء.',
    },
    {
      icon: 'fa-solid fa-heart-pulse',
      title: 'تعديل سلوك',
      description: 'خطط عملية تساعد الطفل على بناء سلوك متوازن.',
    },
    {
      icon: 'fa-solid fa-brain',
      title: 'تنمية قدرات',
      description: 'نكتشف نقاط القوة ونحوّلها إلى مهارات يومية.',
    },
    {
      icon: 'fa-solid fa-book-open-reader',
      title: 'تأهيل أكاديمي',
      description: 'دعم فردي يقرّب المفاهيم ويثبت أثر التعلم.',
    },
    {
      icon: 'fa-solid fa-people-group',
      title: 'دمج',
      description: 'نهيّئ الطفل للمشاركة والتفاعل في بيئة داعمة.',
    },
  ];

  readonly integrationPaths: InformationCard[] = [
    {
      icon: 'fa-solid fa-chalkboard-user',
      title: 'الدمج الكلي',
      description:
        'تهيئة الطفل للمشاركة داخل الصف الدراسي مع الدعم والتكييفات المناسبة لاحتياجاته.',
    },
    {
      icon: 'fa-solid fa-people-group',
      title: 'الدمج الجزئي',
      description:
        'مشاركة الطفل في حصص أو أنشطة محددة تدريجياً، بما يتوافق مع خطته الفردية.',
    },
    {
      icon: 'fa-solid fa-handshake-angle',
      title: 'الدمج الاجتماعي',
      description:
        'أنشطة ومواقف تفاعلية تعزز التواصل والانتماء وبناء العلاقات مع الأقران.',
    },
  ];

  readonly supportServices: InformationCard[] = [
    {
      icon: 'fa-solid fa-brain',
      title: 'تحليل السلوك التطبيقي (ABA)',
      description:
        'برامج مبنية على تقييم احتياج الطفل لتنمية المهارات وتعزيز السلوكيات الإيجابية.',
      featured: true,
      badge: 'أول قسم بنجران',
    },
    {
      icon: 'fa-solid fa-person-walking',
      title: 'العلاج الطبيعي',
      description:
        'تمارين وخطط تساعد على تنمية الحركة والتوازن والمهارات الجسدية.',
    },
    {
      icon: 'fa-solid fa-ear-listen',
      title: 'التأهيل السمعي',
      description:
        'دعم مهارات الانتباه السمعي والاستجابة والتواصل وفق احتياج الطفل.',
    },
    {
      icon: 'fa-solid fa-hand-holding-heart',
      title: 'العلاج الوظيفي',
      description:
        'تنمية مهارات الاستقلال والمهارات الحركية الدقيقة وأنشطة الحياة اليومية.',
    },
  ];

  readonly process: ProcessStep[] = [
    {
      number: '01',
      title: 'تقييم شامل',
      description: 'نفهم احتياجات الطفل وقدراته من جميع الجوانب.',
    },
    {
      number: '02',
      title: 'خطة فردية',
      description: 'نضع أهدافاً واضحة تناسب إيقاع الطفل وأولوياته.',
    },
    {
      number: '03',
      title: 'تنفيذ ومتابعة',
      description: 'جلسات منتظمة وتواصل مستمر مع الأسرة والفريق.',
    },
    {
      number: '04',
      title: 'قياس التقدم',
      description: 'نراجع النتائج ونطوّر الخطة مع كل خطوة جديدة.',
    },
  ];

  readonly specialists: InformationCard[] = [
    {
      icon: 'fa-solid fa-brain',
      title: 'أخصائي تحليل السلوك التطبيقي (ABA)',
      description:
        'يسهم في تنمية المهارات وبناء خطط سلوكية تناسب احتياج كل طفل.',
    },
    {
      icon: 'fa-solid fa-comments',
      title: 'أخصائي تخاطب',
      description:
        'يدعم مهارات التواصل واللغة والتعبير بما يناسب قدرات الطفل.',
    },
    {
      icon: 'fa-solid fa-heart-pulse',
      title: 'أخصائي نفسي',
      description:
        'يساند النمو النفسي والاجتماعي ويشارك في متابعة أهداف الطفل.',
    },
    {
      icon: 'fa-solid fa-chalkboard-user',
      title: 'معلم تربية خاصة',
      description:
        'يقدم دعماً تعليمياً فردياً ويساعد على تطوير المهارات الأكاديمية.',
    },
  ];

  readonly videos: VideoCard[] = [
    {
      title: 'اليوم العالمي للتوحد',
      description: 'رسالة توعوية تحتفي بالاختلاف وتدعم القبول.',
      youtubeId: 'elXBWuwAomU',
    },
    {
      title: 'تنمية المهارات',
      description: 'أنشطة عملية تساعد الطفل على اكتشاف قدراته.',
      youtubeId: 'Ny3EhIpKpQo',
    },
    {
      title: 'ورشة الهلوجرام',
      description:
        'تجربة تفاعلية تجمع بين التكنولوجيا والإبداع، وتفتح آفاقاً جديدة للاستكشاف والتعلم.',
      youtubeId: 'SBrGNuQ88Ik',
    },
    {
      title: 'خطوات نحو الدمج',
      description: 'نصنع بيئة تشجع المشاركة بثقة.',
      youtubeId: '0rbNZEoW93o',
    },
  ];

  readonly faqs = [
    {
      question: 'متى يحتاج الطفل إلى خدمات التربية الخاصة؟',
      answer:
        'عندما يحتاج إلى دعم إضافي في التواصل أو السلوك أو التعلم أو المهارات اليومية، يبدأ التقييم بوصفه خطوة آمنة لفهم احتياجه.',
    },
    {
      question: 'هل تبدأون بتقييم قبل وضع الخطة؟',
      answer:
        'نعم، يبدأ المسار بتقييم شامل يساعد الفريق والأسرة على تحديد الأولويات والأهداف المناسبة.',
    },
    {
      question: 'هل تشاركون الأسرة في المتابعة؟',
      answer:
        'نعم، التواصل مع الأسرة جزء أساسي من الخطة لضمان امتداد المهارات إلى المنزل والمواقف اليومية.',
    },
    {
      question: 'هل توجد خطة مختلفة لكل طفل؟',
      answer:
        'كل طفل له إيقاعه واحتياجاته، لذلك تُبنى الأهداف والأنشطة بطريقة فردية قابلة للمراجعة.',
    },
    {
      question: 'كيف يمكنني بدء التسجيل؟',
      answer:
        'اضغط على أي زر «سجل الآن» للانتقال مباشرة إلى صفحة تسجيل الطالب.',
    },
  ];

  playHeroVideo(): void {
    this.heroPlaying.set(true);
  }

  playVideo(video: VideoCard): void {
    this.activeVideo.set(video);
  }

  isVideoPlaying(video: VideoCard): boolean {
    return this.activeVideo() === video;
  }

  getYouTubeThumbnail(id: string): string {
    return `https://img.youtube.com/vi/${id}/maxresdefault.jpg`;
  }

  onThumbnailError(event: Event, id: string): void {
    const img = event.target as HTMLImageElement;

    if (!img.dataset['fallback']) {
      img.src = `https://img.youtube.com/vi/${id}/hqdefault.jpg`;
      img.dataset['fallback'] = 'true';
    }
  }

  getYouTubeEmbedUrl(id: string): SafeResourceUrl {
    const url =
      `https://www.youtube-nocookie.com/embed/${id}` +
      '?autoplay=1&rel=0&modestbranding=1&playsinline=1';

    return this.sanitizer.bypassSecurityTrustResourceUrl(url);
  }
}
