import { computed, Injectable, signal } from '@angular/core';
import { DietaryTag, MenuItem } from '../models/menu.models';

export interface MenuRepository {
  load(): MenuItem[];
  save(items: MenuItem[]): void;
}

@Injectable({ providedIn: 'root' })
export class LocalMenuRepository implements MenuRepository {
  private readonly key = 'le-paradiso-menu-v1';
  load(): MenuItem[] {
    try {
      const stored = localStorage.getItem(this.key);
      return stored ? JSON.parse(stored) as MenuItem[] : [];
    } catch {
      return [];
    }
  }
  save(items: MenuItem[]): void {
    localStorage.setItem(this.key, JSON.stringify(items));
  }
}

@Injectable({ providedIn: 'root' })
export class MenuService {
  readonly items = signal<MenuItem[]>([]);
  readonly categories = computed(() => [...new Set(this.items().map((item) => item.category))]);
  readonly availableItems = computed(() => this.items().filter((item) => item.isAvailable));
  readonly averagePrice = computed(() =>
    this.items().length
      ? this.items().reduce((sum, item) => sum + item.price, 0) / this.items().length
      : 0
  );

  constructor(private repository: LocalMenuRepository) {
    const stored = repository.load();
    this.items.set(stored.length ? stored : this.defaultItems());
  }

  upsert(item: MenuItem): void {
    const current = this.items();
    const exists = current.some((entry) => entry.id === item.id);
    this.items.set(exists ? current.map((entry) => entry.id === item.id ? item : entry) : [...current, item]);
    this.persist();
  }

  update(id: string, patch: Partial<MenuItem>): void {
    this.items.update((items) => items.map((item) => item.id === id ? { ...item, ...patch } : item));
    this.persist();
  }

  remove(id: string): void {
    this.items.update((items) => items.filter((item) => item.id !== id));
    this.persist();
  }

  reset(): void {
    this.items.set(this.defaultItems());
    this.persist();
  }

  exportJson(): string {
    return JSON.stringify(this.items(), null, 2);
  }

  importJson(json: string): void {
    const parsed = JSON.parse(json) as MenuItem[];
    if (!Array.isArray(parsed) || parsed.some((item) =>
      !item.id || !item.name || typeof item.price !== 'number' || !item.category
    )) throw new Error('Invalid menu JSON');
    this.items.set(parsed);
    this.persist();
  }

  private persist(): void {
    this.repository.save(this.items());
  }

  private defaultItems(): MenuItem[] {
    return [
      { id: 'brik', name: 'Brik aux Œufs', description: 'Crisp Tunisian pastry with farm egg, tuna, capers, parsley and harissa lemon.', price: 14, category: 'Starters & Small Plates', imageUrl: 'https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=900&q=85', tags: ['Spicy'], isAvailable: true },
      { id: 'labneh', name: 'Labneh, Za’atar & Olive', description: 'Whipped strained yogurt, Tunisian olive oil, za’atar, herbs and warm flatbread.', price: 16, category: 'Starters & Small Plates', imageUrl: 'https://images.unsplash.com/photo-1542528180-a1208c5169a5?auto=format&fit=crop&w=900&q=85', tags: ['Vegetarian'], isAvailable: true },
      { id: 'octopus', name: 'Charred Octopus', description: 'Tender Mediterranean octopus, preserved lemon, chickpeas, paprika oil and parsley.', price: 32, category: 'Starters & Small Plates', imageUrl: 'https://images.unsplash.com/photo-1534939561126-855b8675edd7?auto=format&fit=crop&w=900&q=85', tags: ["Chef's Special"], isAvailable: true },
      { id: 'couscous', name: 'Couscous Paradiso', description: 'Hand-rolled couscous, lamb shoulder, seasonal vegetables, chickpeas and saffron broth.', price: 38, category: 'Main Courses', imageUrl: 'https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=900&q=85', tags: ["Chef's Special"], isAvailable: true },
      { id: 'sea-bass', name: 'Mediterranean Sea Bass', description: 'Roasted sea bass, fennel, confit tomato, green olives and beurre blanc.', price: 46, category: 'Main Courses', imageUrl: 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&w=900&q=85', tags: ['Gluten-Free'], isAvailable: true },
      { id: 'tagine', name: 'Saffron Chicken Tagine', description: 'Slow-cooked chicken, green olives, preserved lemon, saffron jus and almonds.', price: 42, category: 'Main Courses', imageUrl: 'https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=900&q=85', tags: ['Gluten-Free'], isAvailable: false },
      { id: 'gnocchi', name: 'Sage Ricotta Gnocchi', description: 'House ricotta gnocchi, roasted squash, sage butter, hazelnut and aged parmesan.', price: 34, category: 'Vegetarian Specialties', imageUrl: 'https://images.unsplash.com/photo-1473093295043-cdd812d0e601?auto=format&fit=crop&w=900&q=85', tags: ['Vegetarian', "Chef's Special"], isAvailable: true },
      { id: 'couscous-veggie', name: 'Garden Couscous', description: 'Vegetable couscous, pumpkin, turnip, chickpeas, harissa and aromatic broth.', price: 29, category: 'Vegetarian Specialties', imageUrl: 'https://images.unsplash.com/photo-1515543904379-3d757afe72e4?auto=format&fit=crop&w=900&q=85', tags: ['Vegetarian', 'Spicy'], isAvailable: true },
      { id: 'baklava', name: 'Pistachio Baklava', description: 'Layers of crisp filo, pistachio, orange blossom syrup and vanilla crème.', price: 18, category: 'Desserts', imageUrl: 'https://images.unsplash.com/photo-1519676867240-f03562e64548?auto=format&fit=crop&w=900&q=85', tags: ['Vegetarian'], isAvailable: true },
      { id: 'creme', name: 'Burnt Honey Crème Brûlée', description: 'Silky vanilla custard with Tunisian honey and caramelized amber crust.', price: 17, category: 'Desserts', imageUrl: 'https://images.unsplash.com/photo-1470124182917-cc6e71b22ecc?auto=format&fit=crop&w=900&q=85', tags: ['Vegetarian'], isAvailable: true },
      { id: 'spritz', name: 'Tunisian Sunset Spritz', description: 'Blood orange, bitter aperitif, sparkling wine and Mediterranean herbs.', price: 24, category: 'Coffee & Artisanal Cocktails', imageUrl: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=900&q=85', tags: ["Chef's Special"], isAvailable: true },
      { id: 'coffee', name: 'Cardamom Espresso', description: 'Double espresso, house cardamom syrup and a touch of orange blossom.', price: 9, category: 'Coffee & Artisanal Cocktails', imageUrl: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=900&q=85', tags: ['Vegetarian'], isAvailable: true },
      { id: 'wine', name: 'Carignan Reserve', description: 'A structured Tunisian red with ripe dark fruit and a savory finish. Glass / bottle.', price: 22, category: 'Wine & Beer', imageUrl: 'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?auto=format&fit=crop&w=900&q=85', tags: [], isAvailable: true },
    ];
  }
}
