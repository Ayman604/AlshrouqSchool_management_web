import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-portal',
  standalone: true,
  imports: [RouterOutlet],
  template: `
    @if (!hasChild()) {
    <main class="portal-page">
      <section class="portal-card">
        <h1>البوابة قيد الإنشاء</h1>
      </section>
    </main>
    }
    <router-outlet (activate)="hasChild.set(true)" (deactivate)="hasChild.set(false)" />
  `,
  styles: [`
    .portal-page { min-height: 72vh; display: grid; place-items: center; padding: 2rem 1rem; background: linear-gradient(135deg, var(--bg-light), var(--pale-blue)); direction: rtl; }
    .portal-card { width: min(100%, 520px); padding: 3rem 1.5rem; text-align: center; background: var(--white); border-top: 4px solid var(--gold); border-radius: var(--radius); box-shadow: var(--shadow-md); color: var(--navy); }
  `],
})
export class PortalComponent {
  readonly hasChild = signal(false);
}
