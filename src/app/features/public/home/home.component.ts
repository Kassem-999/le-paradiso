import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { GooglePlacesService } from '../../../core/services/google-places.service';
import { MenuService } from '../../../core/services/menu.service';

@Component({
  selector: 'app-home',
  imports: [RouterLink],
  template: `
    <!-- THESIS: Le Paradiso is a warm evening in Tunis. -->
    <section class="hero">
      <img class="hero-photo" [src]="places.photos()[0]" alt="Candlelit Mediterranean dining table" />
      <div class="hero-shade"></div>
      <div class="hero-copy">
        <p class="location">Tunis · 16 Avenue des États-Unis</p>
        <h1>An evening<br><em>to linger</em></h1>
        <p class="intro">Mediterranean flavors, Tuniso-French warmth, and a little room for the night.</p>
        <div class="hero-actions"><a routerLink="/reservations" class="primary">Reserve a table</a><a routerLink="/menu" class="text-link">Explore the menu <span>→</span></a></div>
      </div>
      <div class="hours-card"><span>{{ places.isOpenNow() ? 'Open tonight' : 'Closed today' }}</span><strong>Mon–Sat · 12:00–23:30</strong></div>
    </section>

    <section class="highlights" aria-label="Dining highlights">
      <article><strong>Lunch & Dinner</strong><span>From midday into late evening</span></article>
      <article><strong>Small plates</strong><span>Made for sharing</span></article>
      <article><strong>Outdoor terrace</strong><span>Dine beneath Tunis skies</span></article>
      <article><strong>Artisanal pours</strong><span>Cocktails, wine & coffee</span></article>
    </section>

    <section class="feature">
      <div class="feature-image"><img [src]="places.photos()[1]" alt="Le Paradiso inspired dining atmosphere" /></div>
      <div class="feature-copy">
        <p class="kicker">The Paradiso way</p>
        <h2>Familiar ingredients,<br><em>beautifully unexpected.</em></h2>
        <p>Bringing together Tunisian soul and Parisian restraint, our table moves from crisp brik and garden couscous to flame, olive and saffron.</p>
        <a routerLink="/menu">Discover today's menu →</a>
      </div>
    </section>

    <section class="gallery-section">
      <div class="section-heading"><div><p class="kicker">A seat at the table</p><h2>Scenes from Paradiso</h2></div><button type="button" (click)="lightbox.set(places.photos()[0])">View the gallery</button></div>
      <div class="gallery">
        @for (photo of places.photos(); track photo; let i = $index) {
          <button type="button" [class.tall]="i === 0" (click)="lightbox.set(photo)" [attr.aria-label]="'Preview photo ' + (i + 1)">
            <img [src]="photo" [alt]="'Mediterranean restaurant atmosphere ' + (i + 1)" />
          </button>
        }
      </div>
    </section>

    @if (lightbox()) {
      <div class="lightbox" role="dialog" aria-modal="true" aria-label="Photo preview" (click)="lightbox.set(null)">
        <button type="button" aria-label="Close photo" (click)="lightbox.set(null)">×</button>
        <img [src]="lightbox()!" alt="Selected restaurant photo" (click)="$event.stopPropagation()" />
      </div>
    }

    <section class="reviews">
      <p class="kicker">{{ places.isLive() ? 'Google guest reviews' : 'Guest impressions · illustrative' }}</p>
      <div class="review-grid">
        @for (review of places.reviews(); track review.author) {
          <article><div class="stars">★★★★★</div><blockquote>“{{ review.text }}”</blockquote><strong>{{ review.author }}</strong><span>{{ review.relativeTime }}</span></article>
        }
      </div>
    </section>
  `,
  styles: [`
    .hero{height:calc(100vh - 82px);min-height:620px;position:relative;color:white;overflow:hidden}.hero-photo{position:absolute;width:100%;height:100%;object-fit:cover}.hero-shade{position:absolute;inset:0;background:linear-gradient(90deg,rgba(24,24,27,.82),rgba(24,24,27,.18) 68%,rgba(24,24,27,.08))}.hero-copy{position:absolute;left:clamp(24px,8vw,120px);top:50%;transform:translateY(-52%);max-width:650px}.location,.kicker{font-size:11px;text-transform:uppercase;letter-spacing:.19em;font-weight:800}.hero h1{font-family:var(--font-display);font-size:clamp(62px,8vw,118px);line-height:.82;margin:26px 0;letter-spacing:-.055em}.hero h1 em,.feature h2 em{color:#dba77d;font-weight:500}.intro{max-width:480px;font-size:18px;line-height:1.7}.hero-actions{display:flex;align-items:center;gap:28px;margin-top:36px}.primary{background:var(--gold);color:var(--ink);padding:17px 22px;text-decoration:none;font-weight:800}.text-link{color:white;text-decoration:none;font-weight:800}.text-link span{margin-left:8px}.hours-card{position:absolute;right:clamp(20px,5vw,70px);bottom:28px;border-left:1px solid rgba(255,255,255,.5);padding:10px 0 10px 18px}.hours-card span,.hours-card strong{display:block}.hours-card span{color:#dba77d;text-transform:uppercase;letter-spacing:.16em;font-size:10px}.hours-card strong{margin-top:7px;font-size:13px}.highlights{display:grid;grid-template-columns:repeat(4,1fr);background:var(--ink);color:white;padding:24px clamp(20px,6vw,90px)}.highlights article{padding:14px 24px;border-right:1px solid rgba(255,255,255,.12)}.highlights article:last-child{border:0}.highlights strong,.highlights span{display:block}.highlights strong{font-family:var(--font-display);font-size:18px}.highlights span{color:#bbb5ad;font-size:12px;margin-top:6px}.feature{display:grid;grid-template-columns:1.15fr .85fr;min-height:620px}.feature-image{padding:70px 0 70px clamp(20px,6vw,90px)}.feature-image img{width:100%;height:480px;object-fit:cover}.feature-copy{padding:100px clamp(20px,7vw,110px) 70px 70px}.feature-copy .kicker{color:var(--olive)}.feature h2,.section-heading h2{font-family:var(--font-display);font-size:clamp(44px,5vw,72px);line-height:1.02;letter-spacing:-.04em}.feature h2 em{color:var(--gold)}.feature-copy>p:not(.kicker){line-height:1.8;color:var(--muted);max-width:480px}.feature-copy>a{display:inline-block;margin-top:22px;color:var(--ink);font-weight:800}.gallery-section{padding:90px clamp(20px,6vw,90px);background:#eee9df}.section-heading{display:flex;justify-content:space-between;align-items:end;margin-bottom:28px}.section-heading h2{margin:8px 0 0}.section-heading button{border:0;border-bottom:1px solid var(--ink);background:none;padding:8px 0;font-weight:800}.gallery{display:grid;grid-template-columns:1.4fr 1fr 1fr;grid-template-rows:220px 220px;gap:12px}.gallery button{border:0;padding:0;background:#ddd;cursor:pointer;overflow:hidden}.gallery button.tall{grid-row:1/3}.gallery img{width:100%;height:100%;object-fit:cover;transition:transform .5s}.gallery button:hover img{transform:scale(1.025)}.lightbox{position:fixed;z-index:60;inset:0;background:rgba(24,24,27,.94);display:grid;place-items:center;padding:40px}.lightbox img{max-height:88vh}.lightbox button{position:absolute;right:24px;top:18px;border:0;background:none;color:white;font-size:42px}.reviews{padding:100px clamp(20px,6vw,90px)}.reviews>.kicker{color:var(--olive);text-align:center}.review-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:40px;margin-top:30px}.review-grid article{border-top:1px solid var(--line);padding-top:24px}.stars{color:var(--gold);letter-spacing:.18em}.review-grid blockquote{font-family:var(--font-display);font-size:21px;line-height:1.5;margin:20px 0}.review-grid strong,.review-grid span{display:block;font-size:12px}.review-grid span{color:var(--muted);margin-top:5px}
    @media(max-width:900px){.hero{height:650px}.hero h1{font-size:64px}.highlights{grid-template-columns:1fr 1fr}.highlights article:nth-child(2){border:0}.feature{grid-template-columns:1fr}.feature-image{padding:40px 20px 0}.feature-image img{height:420px}.feature-copy{padding:50px 20px 70px}.gallery{grid-template-columns:1fr 1fr;grid-template-rows:260px 260px}.gallery button.tall{grid-row:auto}.review-grid{grid-template-columns:1fr}.reviews{padding-top:70px;padding-bottom:70px}}
    @media(max-width:520px){.hero{min-height:580px;height:calc(100svh - 68px)}.hero-copy{left:20px;right:20px}.hero h1{font-size:52px}.intro{font-size:16px}.hero-actions{align-items:flex-start;flex-direction:column;gap:18px}.hours-card{display:none}.highlights{grid-template-columns:1fr 1fr;padding:12px}.highlights article{padding:14px 10px}.highlights strong{font-size:15px}.feature-image img{height:300px}.gallery-section{padding-top:60px;padding-bottom:60px}.gallery{grid-template-columns:1fr 1fr;grid-template-rows:170px 170px}.section-heading button{display:none}}
  `]
})
export class HomeComponent implements OnInit {
  places = inject(GooglePlacesService);
  menu = inject(MenuService);
  lightbox = signal<string|null>(null);
  ngOnInit() { void this.places.loadPlaceData(); }
}
