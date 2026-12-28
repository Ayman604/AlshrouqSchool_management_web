import { Component, inject } from '@angular/core';
import { SeoService } from '../../core/services/seo.service';

@Component({
  selector: 'app-contact',
  templateUrl: './contact.component.html',
  styleUrl: './contact.component.css'
})
export class ContactComponent {
  private readonly seo = inject(SeoService);
  ngOnInit(): void {
  this.seo.set(
    'تواصل معنا',
    'بيانات التواصل وموقع مدارس الشروق النموذجية في حي أبا السعود بنجران للاستفسارات والرسوم الدراسية.',
    '/contact'
  );
}
}
