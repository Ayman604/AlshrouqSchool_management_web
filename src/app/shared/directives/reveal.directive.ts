// import {
//   AfterViewInit,
//   Directive,
//   ElementRef,
//   OnDestroy,
//   Renderer2,
//   inject,
// } from '@angular/core';

// @Directive({
//   selector: '[appReveal]',
//   standalone: true,
// })
// export class  RevealDirective implements AfterViewInit, OnDestroy {
//   private readonly elementRef = inject(ElementRef<HTMLElement>);
//   private readonly renderer = inject(Renderer2);

//   private observer?: IntersectionObserver;

//   ngAfterViewInit(): void {
//     const element = this.elementRef.nativeElement;

//     if (this.prefersReducedMotion()) {
//       this.showImmediately(element);
//       return;
//     }

//     if (!('IntersectionObserver' in window)) {
//       this.showImmediately(element);
//       return;
//     }

//     const rect = element.getBoundingClientRect();
//     const viewportHeight =
//       window.innerHeight || document.documentElement.clientHeight;

//     const isAlreadyVisible =
//       rect.top < viewportHeight && rect.bottom > 0;

//     // العناصر الظاهرة عند فتح الصفحة تظهر فوراً بدون Animation
//     if (isAlreadyVisible) {
//       this.showImmediately(element);
//       return;
//     }

//     // العناصر الموجودة أسفل الشاشة تبدأ مخفية
//     this.renderer.addClass(element, 'reveal-hidden');

//     this.observer = new IntersectionObserver(
//       ([entry]) => {
//         if (!entry.isIntersecting) {
//           return;
//         }

//         this.renderer.removeClass(element, 'reveal-hidden');
//         this.renderer.addClass(element, 'reveal-visible');

//         this.observer?.unobserve(element);
//         this.observer?.disconnect();
//       },
//       {
//         threshold: 0.15,
//         rootMargin: '0px 0px -40px 0px',
//       }
//     );

//     this.observer.observe(element);
//   }
  
// // ngAfterViewInit(): void {
// //   const element = this.elementRef.nativeElement;

// //   const delay = Number(element.getAttribute('data-reveal-delay') ?? 0);
// //   element.style.setProperty('--reveal-delay', `${Math.min(delay, 300)}ms`);

// //   requestAnimationFrame(() => {
// //     if (this.prefersReducedMotion() || !('IntersectionObserver' in window)) {
// //       this.showImmediately(element);
// //       return;
// //     }

// //     const rect = element.getBoundingClientRect();
// //     const viewportHeight =
// //       window.innerHeight || document.documentElement.clientHeight;

// //     const isAlreadyVisible = rect.top < viewportHeight && rect.bottom > 0;

// //     if (isAlreadyVisible) {
// //       this.showImmediately(element);
// //       return;
// //     }

// //     this.renderer.addClass(element, 'reveal-hidden');

// //     this.observer = new IntersectionObserver(
// //       ([entry]) => {
// //         if (!entry.isIntersecting) return;

// //         this.renderer.removeClass(element, 'reveal-hidden');
// //         this.renderer.addClass(element, 'reveal-visible');

// //         this.observer?.unobserve(element);
// //         this.observer?.disconnect();
// //       },
// //       { threshold: 0.15, rootMargin: '0px 0px -40px 0px' }
// //     );

// //     this.observer.observe(element);
// //   });
// // }
//   ngOnDestroy(): void {
//     this.observer?.disconnect();
//   }

//   private showImmediately(element: HTMLElement): void {
//     this.renderer.removeClass(element, 'reveal-hidden');
//     this.renderer.addClass(element, 'reveal-visible');
//   }

//   private prefersReducedMotion(): boolean {
//     return window.matchMedia(
//       '(prefers-reduced-motion: reduce)'
//     ).matches;
//   }
// }

// import { Directive, ElementRef, Input, OnDestroy, OnInit } from '@angular/core';

// @Directive({
//   selector: '[appReveal]',
//   standalone: true
// })
// export class RevealDirective implements OnInit, OnDestroy {
//   @Input('data-reveal-delay') revealDelay: string | number = 0;

//   private observer?: IntersectionObserver;

//   constructor(private el: ElementRef<HTMLElement>) {}

//   ngOnInit(): void {
//     const host = this.el.nativeElement;

//     // 1) الحالة الابتدائية
//     host.classList.add('reveal-hidden');
//     host.style.transitionDelay = `${Number(this.revealDelay) || 0}ms`;

//     // 2) إجبار المتصفح يرسم الحالة دي فعليًا
//     void host.offsetWidth; // force reflow

//     // 3) استنى frame واحد قبل ما تبدأ المراقبة
//     requestAnimationFrame(() => {
//       if (typeof IntersectionObserver === 'undefined') {
//         host.classList.add('reveal-visible');
//         return;
//       }

//       this.observer = new IntersectionObserver(
//         (entries) => {
//           for (const entry of entries) {
//             if (entry.isIntersecting) {
//               // 4) تأجيل إضافة الكلاس لـ frame جديد
//               //    عشان الـ transition يلحق يشتغل
//               requestAnimationFrame(() => {
//                 entry.target.classList.add('reveal-visible');
//               });
//               this.observer?.unobserve(entry.target);
//             }
//           }
//         },
//         {
//           threshold: 0.15,
//           rootMargin: '0px 0px -40px 0px'
//         }
//       );

//       this.observer.observe(host);
//     });
//   }

//   ngOnDestroy(): void {
//     this.observer?.disconnect();
//   }
// }
import {
  Directive,
  ElementRef,
  Inject,
  OnDestroy,
  OnInit,
  PLATFORM_ID,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

@Directive({
  selector: '[appReveal]',
  standalone: true,
})
export class RevealDirective implements OnInit, OnDestroy {
  private observer?: IntersectionObserver;

  constructor(
    private el: ElementRef<HTMLElement>,
    @Inject(PLATFORM_ID) private platformId: object,
  ) {}

  ngOnInit(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    const host = this.el.nativeElement;

    host.classList.add('reveal-hidden');
    host.style.transitionDelay = '0ms';

    requestAnimationFrame(() => {
      if (typeof IntersectionObserver === 'undefined') {
        host.classList.add('reveal-visible');
        return;
      }

      this.observer = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            requestAnimationFrame(() => {
              entry.target.classList.add('reveal-visible');
            });

            this.observer?.unobserve(entry.target);
          }
        }
      });

      this.observer.observe(host);
    });
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
  }
}