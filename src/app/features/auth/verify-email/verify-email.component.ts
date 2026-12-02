import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';
import { SessionTempService, TEMP_KEYS } from '../../../core/services/session-temp.service';
@Component({ selector:'app-verify-email', standalone:true, imports:[RouterLink], templateUrl:'./verify-email.component.html', styleUrl:'./verify-email.component.css' })
export class VerifyEmailComponent implements OnInit {
  private readonly route=inject(ActivatedRoute); private readonly router=inject(Router); private readonly auth=inject(AuthService); private readonly temp=inject(SessionTempService);
  readonly status=signal<'pending'|'success'|'error'>('pending'); readonly message=signal('جارٍ التحقق من البريد الإلكتروني...');
  ngOnInit():void { const email=this.route.snapshot.queryParamMap.get('email')??this.temp.get(TEMP_KEYS.pendingVerificationEmail); const token=this.route.snapshot.queryParamMap.get('token'); if(!email||!token){this.status.set('error');this.message.set('رابط التحقق غير صالح');return;} this.auth.verifyEmail({email,token}).subscribe({next:()=>{this.status.set('success');this.message.set('تم تأكيد البريد الإلكتروني بنجاح.');this.temp.remove(TEMP_KEYS.pendingVerificationEmail);setTimeout(()=>void this.router.navigateByUrl('/login'),1500);},error:()=>{this.status.set('error');this.message.set('تعذر تأكيد البريد الإلكتروني.');}}); }
}
