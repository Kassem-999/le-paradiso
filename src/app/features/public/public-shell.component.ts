import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { GooglePlacesService } from '../../core/services/google-places.service';

@Component({
  selector: 'app-public-shell',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <header class="site-header">
      <a class="brand" routerLink="/" aria-label="Le Paradiso home">
        <span class="brand-mark">LP</span><span><strong>Le Paradiso</strong><small>Tunis</small></span>
      </a>
      <nav aria-label="Main navigation">
        <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{exact:true}">Home</a>
        <a routerLink="/menu" routerLinkActive="active">Menu</a>
        <a routerLink="/reservations" routerLinkActive="active">Reservations</a>
        <a routerLink="/contact" routerLinkActive="active">Contact</a>
      </nav>
      <div class="header-actions">
        <span class="status" [class.closed]="!open"><i></i>{{ open ? 'Open now' : 'Closed' }}</span>
        <a class="reserve-button" routerLink="/reservations">Reserve a table</a>
      </div>
    </header>
    <main><router-outlet /></main>
    <footer>
      <div class="footer-brand"><span class="brand-mark">LP</span><div><strong>Le Paradiso</strong><p>16 Avenue des États-Unis<br>Tunis 1002, Tunisia</p></div></div>
      <div><h3>Visit</h3><p>Mon–Sat · 12:00 PM–11:30 PM<br>Sunday · Closed</p></div>
      <div><h3>Contact</h3><p><a href="tel:+21654112162">+216 54 112 162</a><br><a href="https://wa.me/21654112162" target="_blank" rel="noopener">WhatsApp</a></p></div>
      <div><h3>At the table</h3><p>Dine-in · Outdoor seating<br>Wi-Fi · Wheelchair access<br>No delivery</p></div>
      <small>© {{ year }} Le Paradiso</small>
    </footer>
  `,
  styles: [`
    :host{display:block}.site-header{position:sticky;top:0;z-index:30;height:82px;padding:0 clamp(20px,5vw,76px);display:flex;align-items:center;gap:36px;background:rgba(250,248,245,.92);border-bottom:1px solid rgba(24,24,27,.09);backdrop-filter:blur(16px)}.brand{display:flex;align-items:center;gap:10px;color:var(--ink);text-decoration:none}.brand-mark{width:46px;height:46px;display:grid;place-items:center;border:1px solid var(--gold);border-radius:50%;font-family:var(--font-display);font-size:17px;color:var(--gold)}.brand strong{display:block;font-family:var(--font-display);font-size:20px}.brand small{display:block;text-transform:uppercase;letter-spacing:.22em;font-size:9px;margin-top:2px}.site-header nav{display:flex;gap:28px;margin:auto}.site-header nav a{color:var(--ink);text-decoration:none;font-size:14px;font-weight:700}.site-header nav a.active{box-shadow:0 2px var(--gold)}.header-actions{display:flex;align-items:center;gap:12px}.status{white-space:nowrap;font-size:12px;font-weight:800}.status i{display:inline-block;width:7px;height:7px;border-radius:50%;background:#6e8b60;margin-right:7px}.status.closed i{background:#a85d4a}.reserve-button{padding:13px 18px;background:var(--ink);color:white;text-decoration:none;font-size:13px;font-weight:800;border-radius:2px}footer{min-height:280px;background:var(--ink);color:#fff;padding:58px clamp(20px,6vw,90px) 28px;display:grid;grid-template-columns:1.7fr 1fr 1fr 1fr;gap:38px}footer h3{color:var(--gold);font-size:12px;text-transform:uppercase;letter-spacing:.16em}footer p{color:#d7d2ca;line-height:1.8;font-size:14px}footer a{color:white}footer small{grid-column:1/-1;border-top:1px solid rgba(255,255,255,.12);padding-top:20px;color:#aaa39a}.footer-brand{display:flex;gap:16px}.footer-brand strong{font-family:var(--font-display);font-size:22px}
    @media(max-width:900px){.site-header{height:68px;padding:0 16px}.site-header nav{display:none}.header-actions{margin-left:auto}.status{display:none}.reserve-button{padding:11px 12px}.brand strong{font-size:18px}footer{grid-template-columns:1fr 1fr}.footer-brand{grid-column:1/-1}}
    @media(max-width:520px){footer{grid-template-columns:1fr}.footer-brand{grid-column:auto}.brand small{display:none}.reserve-button{font-size:12px}}
  `]
})
export class PublicShellComponent {
  private places = inject(GooglePlacesService);
  open = this.places.isOpenNow();
  year = new Date().getFullYear();
}
