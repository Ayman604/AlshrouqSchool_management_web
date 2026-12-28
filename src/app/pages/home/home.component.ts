import { AfterViewInit,Component, DestroyRef, ElementRef, OnDestroy, OnInit, PLATFORM_ID, ViewChild, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { DatePipe, isPlatformBrowser } from '@angular/common';
import { catchError, of } from 'rxjs';
import { NewsService } from '../../services/news.service';
import { PrideService } from '../../services/pride.service';
import { NewsListItem } from '../../models/news.model';
import { PrideListItem } from '../../models/pride.model';
import { environment } from '../../../environments/environment';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { placeholderImageUrl, resolveMediaUrl } from '../../core/utils/media-url.util';
import { RevealDirective } from '../../shared/directives/reveal.directive';
import { SeoService } from '../../core/services/seo.service';
interface HeroSlide {
  image: string;
  title: string;
  subtitle: string;
}

interface FeatureStrip {
  icon: string;
  title: string;
}

interface QuickLink {
  icon: string;
  label: string;
  path: string;
}

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink, DatePipe, RevealDirective],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css'
})
export class HomeComponent implements OnInit, AfterViewInit, OnDestroy {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly isBrowser = isPlatformBrowser(this.platformId);

  private introTimeoutId?: ReturnType<typeof setTimeout>;
  private focusRafId?: number;
  private readonly newsService = inject(NewsService);
  private readonly prideService = inject(PrideService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly sanitizer = inject(DomSanitizer);
  private slideInterval?: ReturnType<typeof setInterval>;
  private readonly seo = inject(SeoService);

  
  currentSlide = signal(0);

  readonly videoPlaying = signal(false);
  private embedUrl?: SafeResourceUrl;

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
   // window.setTimeout(() => this.closeAchievementIntro(), 4000);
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

  // إعادة التركيز إلى عنوان الصفحة بعد إزالة الطبقة.
  // requestAnimationFrame(() => {
  //   this.specialTitle?.nativeElement.focus({ preventScroll: true });
  // });
  this.clearFocusRaf();
    this.focusRafId = requestAnimationFrame(() => {
      this.specialTitle?.nativeElement.focus({ preventScroll: true });
    });
}

  get videoEmbedUrl(): SafeResourceUrl {
    this.embedUrl ??= this.sanitizer.bypassSecurityTrustResourceUrl(
      'https://www.youtube-nocookie.com/embed/r5-AC0TU2bg?autoplay=1&rel=0&modestbranding=1&playsinline=1'
    );
    return this.embedUrl;
  }

  playVideo(): void {
    this.videoPlaying.set(true);
  }


  readonly slides: HeroSlide[] = [
    {
      image: '/images/hero/hero1.webp',
      title: ' مرحباً بكم في مدارس الشروق',
      subtitle: 'نحو مستقبل مشرق بالعلم والإيمان والإبداع'
    },
    {
      image: '/images/hero/hero3.webp',
      title: 'تعليم متميز لكل طفل',
      subtitle: 'نكتشف المواهب وننمّيها في بيئة آمنة ومحفّزة'
    },
    {
      image: '/images/hero/hero2.webp',
      title: 'نربي جيلاً يصنع المستقبل',
      subtitle: 'بيئة تعليمية محفّزة تجمع بين التميز الأكاديمي والقيم الأصيلة'
    }
  ];

  readonly featureStrip: FeatureStrip[] = [
    { icon: 'fa-solid fa-school', title: 'مرافق حديثة' },
    { icon: 'fa-solid fa-trophy', title: 'تحصيل وتميز' },
    { icon: 'fa-solid fa-heart', title: 'رعاية شاملة' },
    { icon: 'fa-solid fa-graduation-cap', title: 'تعليم متميز' }
  ];

  readonly quickLinks: QuickLink[] = [
    { icon: 'fa-solid fa-calendar-days', label: 'التقويم الدراسي', path: '/news' },
    { icon: 'fa-solid fa-user-plus', label: 'القبول والتسجيل', path: '/register' },
    { icon: 'fa-solid fa-money-check-dollar', label: 'الرسوم الدراسية', path: '/contact' },
    { icon: 'fa-solid fa-file-lines', label: 'اللوائح والسياسات', path: '/about' },
    { icon: 'fa-solid fa-graduation-cap', label: 'منصة التعلم', path: '/gallery' }
  ];

  newsItems = signal<NewsListItem[]>([]);
  newsLoading = signal(true);
  prideItems = signal<PrideListItem[]>([]);
  prideLoading = signal(true);

  readonly apiBaseUrl = environment.apiUrl;

  ngOnInit(): void {
    this.seo.set(
  '',
  'مدارس الشروق النموذجية في نجران: تعليم متميز، رعاية شاملة، وبرامج تربوية تجمع بين الأصالة والابتكار.',
  '/'
);
    this.newsService
      .getPage({
        pageIndex: 1,
        pageSize: 3,
        sortBy: 'createdAt',
        sortDirection: 'desc',
      })
      .pipe(
        catchError(() => of({ items: [] })),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(response => {
        this.newsItems.set(response.items);
        this.newsLoading.set(false);
      });

    this.prideService
      .getPage({
        pageIndex: 1,
        pageSize: 3,
        sortBy: 'createdAt',
        sortDirection: 'desc',
      })
      .pipe(
        catchError(() => of({ items: [] })),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(response => {
        this.prideItems.set(response.items);
        this.prideLoading.set(false);
      });

    this.startAutoPlay();
  }

  // ngOnDestroy(): void {
  //   this.stopAutoPlay();
  // }
  //override? // احذف دي - فقط للتوضيح في ngOnDestroy:
  ngOnDestroy(): void {
    this.stopAutoPlay();
    this.clearIntroTimeout();
    this.clearFocusRaf();
  }

  mediaUrl(path: string | null | undefined): string {
    return resolveMediaUrl(path, this.apiBaseUrl);
  }

  onImageError(event: Event): void {
    (event.target as HTMLImageElement).src = placeholderImageUrl();
  }

  private startAutoPlay(): void {
    if (!this.isBrowser) {
  return;
}
    this.stopAutoPlay();
    this.slideInterval = setInterval(() => {
      this.nextSlide();
    }, 10000);
  }

  private stopAutoPlay(): void {
    if (this.slideInterval) {
      clearInterval(this.slideInterval);
      this.slideInterval = undefined;
    }
  }

  goToSlide(index: number): void {
    this.currentSlide.set(index);
    this.startAutoPlay();
  }

  nextSlide(): void {
    this.currentSlide.update(v => (v + 1) % this.slides.length);
  }

  prevSlide(): void {
    this.currentSlide.update(v => (v - 1 + this.slides.length) % this.slides.length);
    this.startAutoPlay();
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


}
