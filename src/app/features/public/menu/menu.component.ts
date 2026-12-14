import { Component, computed, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DecimalPipe } from '@angular/common';
import { MenuService } from '../../../core/services/menu.service';
import { DietaryTag } from '../../../core/models/menu.models';

@Component({
  selector: 'app-menu',
  imports: [FormsModule, DecimalPipe],
  template: `
    <section class="menu-page">
      <header><p>À la carte</p><h1>The menu</h1></header>
      <div class="controls">
        <label class="search"><span>Search</span><input [(ngModel)]="search" placeholder="Dish or ingredient" /></label>
        <div class="tabs" role="tablist">
          <button type="button" [class.active]="category() === 'All'" (click)="category.set('All')">All</button>
          @for (categoryName of menu.categories(); track categoryName) {
            <button type="button" [class.active]="category() === categoryName" (click)="category.set(categoryName)">{{ categoryName }}</button>
          }
        </div>
        <div class="filters">
          @for (tag of tags; track tag) {
            <button type="button" [class.active]="activeTags().includes(tag)" (click)="toggleTag(tag)">{{ tag }}</button>
          }
        </div>
      </div>
      <div class="dish-grid">
        @for (item of filtered(); track item.id) {
          <article [class.sold-out]="!item.isAvailable">
            <div class="dish-photo"><img [src]="item.imageUrl || fallback" [alt]="item.name" (error)="onImageError($event)" />@if (!item.isAvailable) {<span>Sold out</span>}</div>
            <div class="dish-copy"><div class="dish-title"><h2>{{ item.name }}</h2><strong>{{ item.price | number:'1.0-2' }} TND</strong></div><p>{{ item.description }}</p><div class="badges">@for (tag of item.tags; track tag) {<span>{{ tag }}</span>}</div></div>
          </article>
        } @empty { <div class="empty">No dishes match this selection.</div> }
      </div>
    </section>
  `,
  styles: [`
    .menu-page{min-height:80vh;padding:70px clamp(20px,6vw,90px) 100px}.menu-page>header{text-align:center;border-bottom:1px solid var(--line);padding-bottom:34px}.menu-page>header p{text-transform:uppercase;letter-spacing:.18em;color:var(--gold);font-size:11px;font-weight:800}.menu-page h1{font-family:var(--font-display);font-size:72px;margin:8px 0}.controls{padding:26px 0}.search{display:block;max-width:420px;margin:0 0 22px}.search span{display:block;font-size:11px;text-transform:uppercase;font-weight:800;margin-bottom:8px}.search input{width:100%;border:0;border-bottom:1px solid var(--ink);background:transparent;padding:12px 0}.tabs{display:flex;gap:8px;overflow-x:auto;padding-bottom:10px}.tabs button,.filters button{white-space:nowrap;border:1px solid var(--line);background:transparent;padding:10px 14px;border-radius:999px;color:var(--ink);cursor:pointer}.tabs button.active{background:var(--ink);border-color:var(--ink);color:white}.filters{display:flex;gap:8px;margin-top:14px}.filters button.active{border-color:var(--olive);background:#e6eadf}.dish-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:28px 32px}.dish-grid article{display:grid;grid-template-columns:180px 1fr;border-top:1px solid var(--line);padding-top:20px}.dish-photo{height:170px;position:relative}.dish-photo img{width:100%;height:100%;object-fit:cover}.dish-photo span{position:absolute;right:8px;top:8px;background:var(--ink);color:white;font-size:10px;text-transform:uppercase;padding:7px}.sold-out .dish-photo img{filter:grayscale(.7);opacity:.72}.dish-copy{padding:4px 0 0 18px}.dish-title{display:flex;gap:16px;justify-content:space-between}.dish-title h2{font-family:var(--font-display);font-size:24px;margin:0}.dish-title strong{color:var(--gold);white-space:nowrap}.dish-copy>p{color:var(--muted);font-size:13px;line-height:1.7}.badges{display:flex;gap:6px}.badges span{font-size:9px;text-transform:uppercase;letter-spacing:.08em;border:1px solid var(--line);padding:5px 7px}.empty{grid-column:1/-1;text-align:center;padding:70px;color:var(--muted)}
    @media(max-width:900px){.dish-grid{grid-template-columns:1fr}.menu-page h1{font-size:58px}}
    @media(max-width:520px){.menu-page{padding:44px 16px 70px}.dish-grid article{grid-template-columns:120px 1fr}.dish-photo{height:150px}.dish-title h2{font-size:20px}.dish-title strong{font-size:12px}.dish-copy{padding-left:12px}}
  `]
})
export class MenuComponent {
  fallback = 'https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=900&q=85';
  search = '';
  category = signal('All');
  activeTags = signal<DietaryTag[]>([]);
  tags: DietaryTag[] = ['Vegetarian', "Chef's Special"];

  constructor(public menu: MenuService) {}

  filtered = computed(() => {
    const term = this.search.trim().toLowerCase();
    return this.menu.items().filter(item =>
      (this.category() === 'All' || item.category === this.category()) &&
      (!term || `${item.name} ${item.description}`.toLowerCase().includes(term)) &&
      this.activeTags().every(tag => item.tags.includes(tag))
    );
  });

  toggleTag(tag: DietaryTag): void {
    this.activeTags.update(tags => tags.includes(tag) ? tags.filter(entry => entry !== tag) : [...tags, tag]);
  }

  onImageError(event: Event): void {
    const image = event.target as HTMLImageElement;
    if (!image.src.includes('images.unsplash.com')) image.src = this.fallback;
  }
}
