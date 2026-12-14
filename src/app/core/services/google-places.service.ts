import { Injectable, signal } from '@angular/core';
import { environment } from '../../../environments/environment';
import { PlaceReview } from '../models/menu.models';

@Injectable({ providedIn: 'root' })
export class GooglePlacesService {
  readonly placeId = 'ChIJA3PD5n00_RIRUraDfv7SLg8';
  readonly isLive = signal(false);
  readonly photos = signal<string[]>([
    'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1400&q=85',
    'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1400&q=85',
    'https://images.unsplash.com/photo-1550966841-3a5c07be6e6a?auto=format&fit=crop&w=1400&q=85',
    'https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=1400&q=85'
  ]);
  readonly reviews = signal<PlaceReview[]>([
    { author: 'Sample guest review', rating: 5, text: 'Warm atmosphere, attentive service and beautifully plated Mediterranean flavors.', relativeTime: 'Illustrative review', avatarUrl: '' },
    { author: 'Sample Tunis review', rating: 5, text: 'An elegant setting for a relaxed dinner, with generous plates and excellent coffee.', relativeTime: 'Illustrative review', avatarUrl: '' },
    { author: 'Sample local guest', rating: 5, text: 'A cozy address for a date or dinner with friends in central Tunis.', relativeTime: 'Illustrative review', avatarUrl: '' }
  ]);

  async loadPlaceData(): Promise<void> {
    if (!environment.googleMapsApiKey) return;
    try {
      const script = document.createElement('script');
      script.src = `https://maps.googleapis.com/maps/api/js?key=${environment.googleMapsApiKey}&libraries=places&loading=async`;
      script.async = true;
      document.head.appendChild(script);
      await new Promise<void>((resolve, reject) => {
        script.onload = () => resolve();
        script.onerror = () => reject(new Error('Maps failed to load'));
      });
      const api = (window as typeof window & { google: any }).google;
      const places = await api.maps.importLibrary('places') as any;
      const result = await places.Place.getPlace(this.placeId);
      if (result?.photos?.length) {
        this.photos.set(result.photos.slice(0, 8).map((photo: any) => photo.getUrl({ maxWidth: 1400 })));
      }
      if (result?.reviews?.length) {
        this.reviews.set(result.reviews.slice(0, 6).map((review: any) => ({
          author: review.authorName || 'Google guest',
          rating: review.rating || 5,
          text: review.text?.text || review.text || '',
          relativeTime: review.relativePublishTimeDescription || '',
          avatarUrl: review.authorPhotoUrl || ''
        })));
      }
      this.isLive.set(true);
    } catch {
      this.isLive.set(false);
    }
  }

  isOpenNow(): boolean {
    const now = new Date();
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Africa/Tunis', weekday: 'short', hour: '2-digit',
      minute: '2-digit', hourCycle: 'h23'
    }).formatToParts(now);
    const weekday = parts.find((part) => part.type === 'weekday')?.value;
    const hour = Number(parts.find((part) => part.type === 'hour')?.value);
    const minute = Number(parts.find((part) => part.type === 'minute')?.value);
    if (weekday === 'Sun') return false;
    const minutes = hour * 60 + minute;
    return minutes >= 12 * 60 && minutes < 23 * 60 + 30;
  }
}
