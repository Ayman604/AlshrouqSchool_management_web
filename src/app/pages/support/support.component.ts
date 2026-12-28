import { Component, inject } from '@angular/core';
import { SeoService } from '../../core/services/seo.service';

@Component({
  selector: 'app-support',
  templateUrl: './support.component.html',
  styleUrl: './support.component.css',
})
export class SupportComponent {
  readonly phone = '+966 548 437 888';
  readonly phoneHref = 'tel:+966548437888';
  readonly whatsappHref = 'https://api.whatsapp.com/send?phone=966548437888';
  private readonly seo = inject(SeoService);
  ngOnInit(): void {
  this.seo.set(
    'الدعم والمساعدة',
    'تواصل مع فريق الدعم في مدارس الشروق النموذجية عبر الهاتف أو واتساب للمساعدة والاستفسارات.',
    '/services/support'
  );
}
}
