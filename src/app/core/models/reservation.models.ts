export interface Reservation {
  date: string;
  time: string;
  guests: number;
  seating: 'Indoor Cozy' | 'Outdoor Terrace';
  name: string;
  phone: string;
  occasion?: string;
  notes?: string;
}
