import { Component, inject, OnInit } from '@angular/core';
import { RevealDirective } from '../../shared/directives/reveal.directive';
import { SeoService } from '../../core/services/seo.service';

@Component({
  selector: 'app-about',
    standalone: true,
  imports: [RevealDirective],
  templateUrl: './about.component.html',
  styleUrl: './about.component.css'
})
// export class AboutComponent {}
export class AboutComponent implements OnInit {
  private seo = inject(SeoService);

  ngOnInit(): void {
    this.seo.set(
      'عن المدرسة',
      'تعرف على مدارس الشروق النموذجية في نجران، رؤيتنا ورسالتنا وقيمنا التعليمية.',
      '/about'
    );
  }
}
