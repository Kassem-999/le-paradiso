import { Component, computed, signal } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators, FormGroup } from '@angular/forms';
import { DecimalPipe } from '@angular/common';
import { environment } from '../../../environments/environment';
import { MenuService } from '../../core/services/menu.service';
import { DietaryTag, MenuItem } from '../../core/models/menu.models';
import { compressImage } from '../../core/utils/image-compressor';

@Component({
  selector: 'app-admin',
  imports: [ReactiveFormsModule, DecimalPipe],
  template: `
    @if (!authorized()) {
      <main class="login-page"><form [formGroup]="loginForm" (ngSubmit)="login()"><div class="login-mark">LP</div><p>Le Paradiso · Owner portal</p><h1>Welcome back</h1><label for="pin">Passcode</label><input id="pin" type="password" formControlName="pin" autocomplete="current-password" /><button type="submit">Unlock dashboard</button>@if (loginError()) {<small>Incorrect passcode.</small>}</form></main>
    } @else {
      <main class="admin">
        <aside><div class="admin-brand"><span>LP</span><strong>Le Paradiso</strong></div><nav><button type="button" class="active">Menu manager</button></nav><button type="button" class="logout" (click)="logout()">Lock dashboard</button></aside>
        <section class="workspace">
          <header><div><p>Owner dashboard</p><h1>Menu manager</h1></div><button type="button" class="add" (click)="openAdd()">+ Add dish</button></header>
          <div class="kpis">
            <article><span>Total dishes</span><strong>{{ menu.items().length }}</strong></article>
            <article><span>Active categories</span><strong>{{ menu.categories().length }}</strong></article>
            <article><span>Sold out</span><strong>{{ soldOutCount() }}</strong></article>
            <article><span>Average price</span><strong>{{ menu.averagePrice() | number:'1.2-2' }} TND</strong></article>
          </div>
          <div class="toolbar"><input [(value)]="search" placeholder="Search dishes..." /><div><button type="button" (click)="exportMenu()">Export JSON</button><label class="import">Import JSON<input type="file" accept="application/json" (change)="importMenu($event)" /></label><button type="button" class="danger" (click)="resetMenu()">Reset menu</button></div></div>
          <div class="table-wrap"><table><thead><tr><th>Dish</th><th>Category</th><th>Price</th><th>Availability</th><th></th></tr></thead><tbody>
            @for (item of filteredItems(); track item.id) {
              <tr><td><div class="dish-cell"><img [src]="item.imageUrl || fallback" [alt]="item.name" /><div><strong>{{ item.name }}</strong><p>{{ item.description }}</p></div></div></td><td><span class="category">{{ item.category }}</span></td><td><div class="price-cell"><input type="number" [value]="item.price" min="0" step=".5" (change)="updatePrice(item, $event)" /><span>TND</span></div></td><td><button type="button" class="toggle" [class.off]="!item.isAvailable" (click)="toggleAvailability(item)"><i></i>{{ item.isAvailable ? 'In stock' : 'Sold out' }}</button></td><td><button type="button" class="edit" (click)="openEdit(item)">Edit</button><button type="button" class="delete" (click)="deleteItem(item)">Delete</button></td></tr>
            } @empty {<tr><td colspan="5" class="empty">No dishes found.</td></tr>}
          </tbody></table></div>
        </section>

        @if (drawer()) {
          <div class="backdrop" (click)="closeDrawer()"></div>
          <aside class="drawer"><div class="drawer-head"><div><p>{{ editingId() ? 'Edit dish' : 'New dish' }}</p><h2>{{ editingId() ? 'Update details' : 'Add to menu' }}</h2></div><button type="button" (click)="closeDrawer()">×</button></div>
            <form [formGroup]="dishForm" (ngSubmit)="saveDish()">
              <label>Dish name<input formControlName="name" maxlength="80" /></label>
              <label>Category<select formControlName="category"><option value="">Choose category</option>@for (category of menu.categories(); track category) {<option [value]="category">{{ category }}</option>}<option value="__custom">+ Custom category</option></select></label>
              @if (dishForm.value.category === '__custom') {<label>Custom category<input formControlName="customCategory" /></label>}
              <label>Description<div class="textarea-wrap"><textarea formControlName="description" maxlength="280" rows="5"></textarea><small>{{ dishForm.value.description?.length || 0 }}/280</small></div></label>
              <label>Price (TND)<input type="number" min="0" step=".5" formControlName="price" /></label>
              <label>Image URL<input formControlName="imageUrl" placeholder="https://..." /></label>
              <label class="upload">Upload photo<input type="file" accept="image/*" (change)="uploadPhoto($event)" /></label>
              @if (dishForm.value.imageUrl) {<img class="preview" [src]="dishForm.value.imageUrl" alt="Dish preview" />}
              <fieldset><legend>Dietary badges</legend><div class="tag-list">@for (tag of allTags; track tag) {<button type="button" [class.active]="selectedTags().includes(tag)" (click)="toggleTag(tag)">{{ tag }}</button>}</div></fieldset>
              <label class="stock"><input type="checkbox" formControlName="isAvailable" /><span><i></i>{{ dishForm.value.isAvailable ? 'In stock' : 'Sold out' }}</span></label>
              <div class="drawer-actions"><button type="button" (click)="closeDrawer()">Cancel</button><button type="submit" [disabled]="dishForm.invalid">Save dish</button></div>
            </form>
          </aside>
        }
        @if (toast()) {<div class="toast">{{ toast() }}</div>}
      </main>
    }
  `,
  styles: [`
    .login-page{min-height:100vh;background:var(--ink);display:grid;place-items:center}.login-page form{width:min(390px,calc(100% - 40px));background:var(--cream);padding:44px}.login-mark{width:58px;height:58px;border:1px solid var(--gold);border-radius:50%;display:grid;place-items:center;font-family:var(--font-display);color:var(--gold)}.login-page p{text-transform:uppercase;letter-spacing:.16em;font-size:10px;color:var(--olive);margin-top:28px}.login-page h1{font-family:var(--font-display);font-size:44px;margin:8px 0 28px}.login-page label{display:block;font-size:11px;font-weight:800;text-transform:uppercase;margin-bottom:8px}.login-page input{width:100%;height:50px;border:1px solid var(--line);padding:0 12px}.login-page button{width:100%;height:50px;border:0;background:var(--gold);font-weight:800;margin-top:12px}.login-page small{display:block;color:#9b3e32;margin-top:10px}.admin{min-height:100vh;display:grid;grid-template-columns:220px 1fr;background:#f1eee8}.admin aside:first-child{background:var(--ink);color:white;padding:24px 18px;display:flex;flex-direction:column}.admin-brand{display:flex;align-items:center;gap:10px}.admin-brand>span{width:42px;height:42px;border:1px solid var(--gold);border-radius:50%;display:grid;place-items:center;font-family:var(--font-display);color:var(--gold)}.admin-brand strong{font-family:var(--font-display)}.admin nav{margin-top:45px}.admin nav button{width:100%;border:0;border-radius:4px;text-align:left;padding:13px 12px}.admin nav button.active{background:rgba(200,138,85,.18);color:#e0ad82}.logout{margin-top:auto;border:0;background:none;color:#bbb;color:inherit}.workspace{min-width:0;padding:38px clamp(20px,4vw,54px) 70px}.workspace>header{display:flex;justify-content:space-between;align-items:center}.workspace>header p{text-transform:uppercase;letter-spacing:.16em;color:var(--olive);font-size:10px}.workspace h1{font-family:var(--font-display);font-size:42px;margin:6px 0}.add{border:0;background:var(--ink);color:white;padding:14px 18px;font-weight:800}.kpis{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin:28px 0}.kpis article{background:white;border:1px solid #e4dfd6;padding:18px}.kpis span{display:block;color:var(--muted);font-size:11px}.kpis strong{display:block;font-family:var(--font-display);font-size:28px;margin-top:8px}.toolbar{display:flex;justify-content:space-between;gap:12px;margin-bottom:12px}.toolbar>input{width:260px;border:1px solid #ded8cf;padding:10px 12px}.toolbar>div{display:flex;gap:8px}.toolbar button,.import{border:1px solid #d7d1c7;background:white;padding:9px 11px;font-size:11px}.import{cursor:pointer}.import input{display:none}.toolbar .danger{color:#9b3e32}.table-wrap{overflow-x:auto;background:white;border:1px solid #e4dfd6}table{width:100%;border-collapse:collapse;min-width:820px}th{text-align:left;color:var(--muted);font-size:10px;text-transform:uppercase;padding:12px;border-bottom:1px solid #e4dfd6}td{padding:12px;border-bottom:1px solid #eeeae3;vertical-align:middle}.dish-cell{display:flex;align-items:center;gap:12px}.dish-cell img{width:64px;height:64px;object-fit:cover}.dish-cell strong{font-size:13px}.dish-cell p{width:300px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:var(--muted);font-size:11px;margin:5px 0}.category{font-size:10px;background:#eeeae3;padding:6px 8px}.price-cell{display:flex;align-items:center;gap:5px}.price-cell input{width:72px;border:1px solid var(--line);padding:8px}.price-cell span{font-size:10px}.toggle{border:0;background:#e4eadc;color:#536247;padding:8px 9px;font-size:10px}.toggle i{display:inline-block;width:7px;height:7px;border-radius:50%;background:#6e8b60;margin-right:6px}.toggle.off{background:#f1ddd7;color:#8e4638}.toggle.off i{background:#a85d4a}.edit,.delete{border:0;background:none;font-size:11px}.delete{color:#9b3e32}.empty{text-align:center;color:var(--muted);padding:40px!important}.backdrop{position:fixed;z-index:40;inset:0;background:rgba(24,24,27,.45)}.drawer{position:fixed!important;z-index:50!important;right:0!important;top:0!important;bottom:0!important;width:min(520px,100%)!important;background:var(--cream)!important;color:var(--ink)!important;padding:28px!important;overflow-y:auto}.drawer-head{display:flex!important;justify-content:space-between!important;border-bottom:1px solid var(--line)!important;padding-bottom:18px}.drawer-head p{text-transform:uppercase;font-size:10px;color:var(--olive)}.drawer-head h2{font-family:var(--font-display);font-size:32px;margin:5px 0}.drawer-head button{border:0;background:none;font-size:28px}.drawer form{display:grid;gap:14px;margin-top:20px}.drawer form>label{display:grid;gap:7px;font-size:11px;font-weight:800;text-transform:uppercase}.drawer input,.drawer select,.drawer textarea{border:1px solid var(--line);background:white;padding:11px}.drawer textarea{width:100%;resize:vertical}.textarea-wrap{position:relative}.textarea-wrap small{position:absolute;right:8px;bottom:8px;color:var(--muted);font-size:9px}.upload{border:1px dashed var(--line);padding:10px}.preview{width:100%;height:180px;object-fit:cover}.drawer fieldset{border:0;padding:0}.drawer legend{font-size:11px;text-transform:uppercase;font-weight:800}.tag-list{display:flex;gap:7px;margin-top:8px}.tag-list button{border:1px solid var(--line);background:white;padding:8px;font-size:10px}.tag-list button.active{background:#e6eadf;border-color:var(--olive)}.stock{grid-template-columns:18px 1fr!important;align-items:center}.stock input{margin:0}.stock i{display:inline-block;width:7px;height:7px;border-radius:50%;background:#6e8b60;margin-right:6px}.drawer-actions{display:grid!important;grid-template-columns:1fr 1fr;gap:10px!important;margin-top:10px}.drawer-actions button{padding:13px;border:1px solid var(--ink);background:white;font-weight:800}.drawer-actions button:last-child{background:var(--ink);color:white}.toast{position:fixed;z-index:70;right:24px;bottom:24px;background:var(--ink);color:white;padding:14px 18px;font-size:12px}
    @media(max-width:900px){.admin{grid-template-columns:1fr}.admin aside:first-child{height:64px;flex-direction:row;align-items:center;padding:10px 16px}.admin nav{display:none}.logout{margin:0 0 0 auto}.workspace{padding:24px 14px}.kpis{grid-template-columns:1fr 1fr}.toolbar{align-items:flex-start;flex-direction:column}.toolbar>input{width:100%}.dish-cell p{width:220px}}
  `]
})
export class AdminComponent {
  authorized = signal(sessionStorage.getItem('le-paradiso-admin') === 'authorized');
  loginError = signal(false);
  drawer = signal(false);
  editingId = signal<string|null>(null);
  toast = signal('');
  search = '';
  soldOutCount = computed(() => this.menu.items().filter(item => !item.isAvailable).length);
  fallback = 'https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=900&q=85';
  allTags: DietaryTag[] = ['Vegetarian', "Chef's Special", 'Spicy', 'Gluten-Free'];
  selectedTags = signal<DietaryTag[]>([]);
  loginForm: FormGroup;
  dishForm: FormGroup;

  constructor(public menu: MenuService, private fb: FormBuilder) {
    this.loginForm = this.fb.group({ pin: ['', Validators.required] });
    this.dishForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
      category: ['', Validators.required],
      customCategory: [''],
      description: ['', [Validators.required, Validators.maxLength(280)]],
      price: [0, [Validators.required, Validators.min(0)]],
      imageUrl: [''],
      isAvailable: [true]
    });
  }

  login(): void {
    if (this.loginForm.value.pin === environment.adminPasscode) {
      sessionStorage.setItem('le-paradiso-admin', 'authorized');
      this.authorized.set(true);
      this.loginError.set(false);
    } else this.loginError.set(true);
  }

  logout(): void {
    sessionStorage.removeItem('le-paradiso-admin');
    this.authorized.set(false);
  }

  filteredItems = computed(() => {
    const term = this.search.trim().toLowerCase();
    return this.menu.items().filter(item => !term || `${item.name} ${item.category} ${item.description}`.toLowerCase().includes(term));
  });

  openAdd(): void {
    this.editingId.set(null);
    this.selectedTags.set([]);
    this.dishForm.reset({ name: '', category: '', customCategory: '', description: '', price: 0, imageUrl: '', isAvailable: true });
    this.drawer.set(true);
  }

  openEdit(item: MenuItem): void {
    this.editingId.set(item.id);
    this.selectedTags.set(item.tags);
    this.dishForm.reset({ name: item.name, category: item.category, customCategory: '', description: item.description, price: item.price, imageUrl: item.imageUrl, isAvailable: item.isAvailable });
    this.drawer.set(true);
  }

  closeDrawer(): void { this.drawer.set(false); }

  toggleTag(tag: DietaryTag): void {
    this.selectedTags.update(tags => tags.includes(tag) ? tags.filter(entry => entry !== tag) : [...tags, tag]);
  }

  async uploadPhoto(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImage(file);
      this.dishForm.patchValue({ imageUrl: compressed });
      this.notify('Photo compressed and ready');
    } catch { this.notify('Photo could not be processed'); }
  }

  saveDish(): void {
    if (this.dishForm.invalid) return;
    const v = this.dishForm.value;
    const category = v.category === '__custom' ? v.customCategory : v.category;
    if (!category) return;
    const item: MenuItem = {
      id: this.editingId() || `dish-${Date.now()}`,
      name: v.name!,
      category,
      description: v.description!,
      price: Number(v.price),
      imageUrl: v.imageUrl || '',
      tags: this.selectedTags(),
      isAvailable: !!v.isAvailable
    };
    this.menu.upsert(item);
    this.closeDrawer();
    this.notify(this.editingId() ? 'Dish updated' : 'Dish added');
  }

  updatePrice(item: MenuItem, event: Event): void {
    const value = Number((event.target as HTMLInputElement).value);
    if (!Number.isFinite(value) || value < 0) return;
    this.menu.update(item.id, { price: value });
    this.notify(`Price updated to ${value} TND`);
  }

  toggleAvailability(item: MenuItem): void {
    this.menu.update(item.id, { isAvailable: !item.isAvailable });
    this.notify(item.isAvailable ? 'Marked sold out' : 'Marked in stock');
  }

  deleteItem(item: MenuItem): void {
    if (!confirm(`Delete "${item.name}"?`)) return;
    this.menu.remove(item.id);
    this.notify('Dish deleted');
  }

  resetMenu(): void {
    if (!confirm('Reset the menu to the default items?')) return;
    this.menu.reset();
    this.notify('Default menu restored');
  }

  exportMenu(): void {
    const blob = new Blob([this.menu.exportJson()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'le-paradiso-menu.json';
    link.click();
    URL.revokeObjectURL(url);
  }

  async importMenu(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    try {
      this.menu.importJson(await file.text());
      this.notify('Menu imported');
    } catch (error) {
      this.notify(error instanceof Error ? error.message : 'Import failed');
    }
  }

  notify(message: string): void {
    this.toast.set(message);
    window.setTimeout(() => this.toast.set(''), 2600);
  }
}
