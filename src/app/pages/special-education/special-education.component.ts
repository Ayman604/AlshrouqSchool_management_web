import {
  AfterViewInit,
  Component,
  ElementRef,
  OnDestroy,
  PLATFORM_ID,
  inject,
  signal,
  ViewChild,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { RevealDirective } from '../../shared/directives/reveal.directive';
import { SeoService } from '../../core/services/seo.service';

interface InformationCard {
  icon: string;
  image?: string;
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
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly seo = inject(SeoService);
  private introTimeoutId?: ReturnType<typeof setTimeout>;
  private focusRafId?: number;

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
  if (!this.isBrowser) {
      return;
    }
  this.introSkipButton?.nativeElement.focus({ preventScroll: true });
    // Keep the page usable even if a browser does not dispatch animationend.
    //window.setTimeout(() => this.closeAchievementIntro(), 4000);
    this.clearIntroTimeout();
    this.introTimeoutId = setTimeout(() => {
      this.closeAchievementIntro();
    }, 4000);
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
  
  this.clearIntroTimeout();

    if (!this.isBrowser) {
      return;
    }

    // إعادة التركيز إلى عنوان الصفحة بعد إزالة الطبقة.
    this.clearFocusRaf();
    this.focusRafId = requestAnimationFrame(() => {
      this.specialTitle?.nativeElement.focus({ preventScroll: true });
    });
  // إعادة التركيز إلى عنوان الصفحة بعد إزالة الطبقة.
  // requestAnimationFrame(() => {
  //   this.specialTitle?.nativeElement.focus({ preventScroll: true });
  // });
}

  readonly features: InformationCard[] = [
    {
      icon: 'fa-solid fa-comments',
      image: '/images/special/illustrations/feature-communication.png',
      title: 'تخاطب',
      description: 'نطوّر مهارات التواصل والتعبير بثقة وهدوء.',
    },
    {
      icon: 'fa-solid fa-heart-pulse',
      image: '/images/special/illustrations/feature-behavior.png',
      title: 'تعديل سلوك',
      description: 'خطط عملية تساعد الطفل على بناء سلوك متوازن.',
    },
    {
      icon: 'fa-solid fa-brain',
      image: '/images/special/illustrations/feature-abilities.png',
      title: 'تنمية قدرات',
      description: 'نكتشف نقاط القوة ونحوّلها إلى مهارات يومية.',
    },
    {
      icon: 'fa-solid fa-book-open-reader',
      image: '/images/special/illustrations/feature-speech.png',
      title: 'تأهيل أكاديمي',
      description: 'دعم فردي يقرّب المفاهيم ويثبت أثر التعلم.',
    },
    {
      icon: 'fa-solid fa-people-group',
      image: '/images/special/illustrations/feature-integration.png',
      title: 'دمج',
      description: 'نهيّئ الطفل للمشاركة والتفاعل في بيئة داعمة.',
    },
  ];

  readonly integrationPaths: InformationCard[] = [
    {
      icon: 'fa-solid fa-chalkboard-user',
      image: '/images/special/illustrations/integration-full.png',
      title: 'الدمج الكلي',
      description:
        'تهيئة الطفل للمشاركة داخل الصف الدراسي مع الدعم والتكييفات المناسبة لاحتياجاته.',
    },
    {
      icon: 'fa-solid fa-people-group',
      image: '/images/special/illustrations/integration-partial.png',
      title: 'الدمج الجزئي',
      description:
        'مشاركة الطفل في حصص أو أنشطة محددة تدريجياً، بما يتوافق مع خطته الفردية.',
    },
    {
      icon: 'fa-solid fa-handshake-angle',
      image: '/images/special/illustrations/integration-social.png',
      title: 'الأنشطة المدرسية المشتركة',
      description:
        'برامج دمج اجتماعي وترفيهي لجميع الأطفال ذوي الاحتياجات الخاصة والأطفال العاديين لتعزيز التفاعل الاجتماعي.',
    },
  ];

  readonly supportServices: InformationCard[] = [
    {
      icon: 'fa-solid fa-brain',
      image: '/images/special/illustrations/service-aba.png',
      title: 'تحليل السلوك التطبيقي (ABA)',
      description:
        'برامج مبنية على تقييم احتياج الطفل لتنمية المهارات وتعزيز السلوكيات الإيجابية.',
      featured: true,
      badge: 'أول قسم بنجران',
    },
    {
      icon: 'fa-solid fa-person-walking',
      image: '/images/special/illustrations/service-physical.png',
      title: 'العلاج المائي المتخصص',
      description:
        'جسات تأهيل حركي و حسي في مسبح مائي مجهز بأحدث تقنيات الهيدروثيرابي',
    },
    {
      icon: 'fa-solid fa-ear-listen',
      image: '/images/special/illustrations/service-auditory.png',
      title: 'التأهيل السمعي',
      description:
        'دعم مهارات الانتباه السمعي والاستجابة والتواصل وفق احتياج الطفل.',
    },
    {
      icon: 'fa-solid fa-hand-holding-heart',
      image: '/images/special/illustrations/service-occupational.png',
      title: 'تقييم متخصص لحالات التوحد',
      description:
        'برنامج مكثف لتعديل وتنمية مهارات النطق والسلوك وتعديل سلوكيات الأبناء، مع تقديم جلسات علاجية للأطفال ذوي التوحد. " مما يحتاج تحديث الصور ... ارسلي الصورة السابقة بالتحديثات و الاستبدالات الجديدة.',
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
      image: '/images/special/illustrations/specialist-aba.png',
      title: 'أخصائي تحليل السلوك التطبيقي (ABA)',
      description:
        'يسهم في تنمية المهارات وبناء خطط سلوكية تناسب احتياج كل طفل.',
    },
    {
      icon: 'fa-solid fa-comments',
      image: '/images/special/illustrations/specialist-speech.png',
      title: 'أخصائي تخاطب',
      description:
        'يدعم مهارات التواصل واللغة والتعبير بما يناسب قدرات الطفل.',
    },
    {
      icon: 'fa-solid fa-heart-pulse',
      image: '/images/special/illustrations/specialist-psychologist.png',
      title: 'أخصائي نفسي',
      description:
        'يساند النمو النفسي والاجتماعي ويشارك في متابعة أهداف الطفل.',
    },
    {
      icon: 'fa-solid fa-chalkboard-user',
      image: '/images/special/illustrations/specialist-teacher.png',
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

  private clearIntroTimeout(): void {
    if (this.introTimeoutId !== undefined) {
      clearTimeout(this.introTimeoutId);
      this.introTimeoutId = undefined;
    }
  }

  private clearFocusRaf(): void {
    if (this.focusRafId !== undefined) {
      cancelAnimationFrame(this.focusRafId);
      this.focusRafId = undefined;
    }
  } 
  ngOnInit(): void {
  this.seo.set(
    'التربية الخاصة',
    'قسم التربية الخاصة في مدارس الشروق بنجران: تحليل السلوك التطبيقي (ABA)، التخاطب، العلاج المائي، وخطط دمج فردية.',
    '/special-education'
  );
}
  ngOnDestroy(): void {
    this.clearIntroTimeout();
    this.clearFocusRaf();
  }
}
