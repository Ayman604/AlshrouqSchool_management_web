import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

export interface SocialLink {
  icon: 'facebook' | 'twitter-x' | 'instagram' | 'snapchat' | 'tiktok' | 'whatsapp' | 'email' | 'youtube';
  url: string;
  label: string;
}

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './footer.component.html',
  styleUrls: ['./footer.component.css']
})
export class FooterComponent {
  currentYear = new Date().getFullYear();
  qrCodeSrc = '/images/icons/qrcode.png';
  isQrPreviewOpen = false;

  socialLinks: SocialLink[] = [
    { icon: 'facebook',  url: 'https://www.facebook.com/alshoroqschool',          label: 'فيسبوك' },
    { icon: 'twitter-x', url: 'https://x.com/alshoruqedu',                        label: 'إكس' },
    { icon: 'instagram', url: 'https://www.instagram.com/alshrooqedu',            label: 'انستغرام' },
    { icon: 'snapchat',  url: 'https://www.snapchat.com/@alshrooqedu',            label: 'سناب شات' },
    { icon: 'tiktok',    url: 'https://www.tiktok.com/@alshrooqedu',              label: 'تيك توك' },
    { icon: 'whatsapp',  url: 'https://api.whatsapp.com/send?phone=966557000532', label: 'واتساب' },
    { icon: 'email',     url: 'mailto:alshoruqedu@gmail.com',                     label: 'البريد الإلكتروني' },
  ];

  contactInfo = [
    { icon: 'location', text: 'العنوان: دحضة ، نجران ، المملكة العربية السعودية' },
    { icon: 'phone', text: '+966 548 437 888' },
    { icon: 'email', text: 'alshoruqedu@gmail.com' },
  ];

  services = [
    { label: 'القبول والتسجيل', url: '/services/enrollment' },
    { label: 'الدعم الفني', url: '/services/support' },
    { label: 'الأسئلة الشائعة', url: '/faq' },
    { label: 'سياسة الخصوصية', url: '/privacy' },
    { label: 'شروط الاستخدام', url: '/terms' },
  ];

  quickLinks = [
    { label: 'عن المدرسة', url: '/about' },
    { label: 'الأخبار والفعاليات', url: '/news' },
    { label: 'المنصة التعليمية', url: '/platform' },
    { label: 'معرض الصور', url: '/gallery' },
    { label: 'اتصل بنا', url: '/contact' },
  ];

  toggleQrPreview(state?: boolean): void {
    this.isQrPreviewOpen = state !== undefined ? state : !this.isQrPreviewOpen;
  }
}