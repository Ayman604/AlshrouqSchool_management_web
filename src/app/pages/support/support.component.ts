import { Component } from '@angular/core';

@Component({
  selector: 'app-support',
  templateUrl: './support.component.html',
  styleUrl: './support.component.css',
})
export class SupportComponent {
  readonly phone = '+966 548 437 888';
  readonly phoneHref = 'tel:+966548437888';
  readonly whatsappHref = 'https://api.whatsapp.com/send?phone=966548437888';
}
