import { Component, computed, signal } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators, FormGroup } from '@angular/forms';

@Component({
  selector: 'app-reservations',
  imports: [ReactiveFormsModule],
  template: `
    <section class="reservation-page">
      <div class="reservation-intro"><p>Reservations</p><h1>Make tonight<br><em>yours.</em></h1><p>We hold tables for 15 minutes past the selected time. For parties larger than eight, please call us directly.</p></div>
      <div class="reservation-card">
        @if (!confirmed()) {
          <form [formGroup]="form" (ngSubmit)="confirm()">
            <div class="field"><label for="date">Date</label><input id="date" type="date" formControlName="date" [min]="today" [attr.disabled]="null" /></div>
            <div class="field"><label for="time">Time</label><select id="time" formControlName="time"><option value="">Choose a time</option>@for (time of timeSlots; track time) {<option [value]="time">{{ time }}</option>}</select></div>
            <div class="field"><label for="guests">Guests</label><select id="guests" formControlName="guests">@for (count of guestCounts; track count) {<option [value]="count">{{ count }} {{ count === 1 ? 'guest' : 'guests' }}</option>}</select></div>
            <fieldset><legend>Seating</legend><label><input type="radio" formControlName="seating" value="Indoor Cozy" />Indoor Cozy</label><label><input type="radio" formControlName="seating" value="Outdoor Terrace" />Outdoor Terrace</label></fieldset>
            <div class="field"><label for="name">Name</label><input id="name" formControlName="name" placeholder="Full name" /></div>
            <div class="field"><label for="phone">Tunisian phone</label><input id="phone" formControlName="phone" placeholder="+216 00 000 000" /></div>
            <div class="field"><label for="occasion">Occasion <span>optional</span></label><input id="occasion" formControlName="occasion" placeholder="Birthday, anniversary..." /></div>
            <button type="submit" [disabled]="form.invalid || sundaySelected()">Send via WhatsApp</button>
            @if (sundaySelected()) {<p class="error">Le Paradiso is closed on Sundays. Please choose another date.</p>}
          </form>
        } @else {
          <div class="confirmation"><span>Request ready</span><h2>Your table details</h2><dl><div><dt>Date</dt><dd>{{ form.value.date }}</dd></div><div><dt>Time</dt><dd>{{ form.value.time }}</dd></div><div><dt>Guests</dt><dd>{{ form.value.guests }}</dd></div><div><dt>Seating</dt><dd>{{ form.value.seating }}</dd></div></dl><a [href]="whatsappUrl()" target="_blank" rel="noopener">Send booking request on WhatsApp</a><button type="button" (click)="confirmed.set(false)">Edit request</button></div>
        }
      </div>
    </section>
  `,
  styles: [`
    .reservation-page{min-height:720px;display:grid;grid-template-columns:.85fr 1.15fr;background:var(--ink);color:white}.reservation-intro{padding:110px clamp(20px,7vw,100px);background:linear-gradient(rgba(24,24,27,.68),rgba(24,24,27,.68)),url('https://images.unsplash.com/photo-1550966841-3c9c5a1d7f0b?auto=format&fit=crop&w=1200&q=85') center/cover}.reservation-intro>p:first-child{text-transform:uppercase;letter-spacing:.18em;color:var(--gold);font-size:11px}.reservation-intro h1{font-family:var(--font-display);font-size:76px;line-height:.92;margin:30px 0}.reservation-intro h1 em{color:#dba77d}.reservation-intro>p:last-child{line-height:1.8;max-width:420px;color:#ded8cf}.reservation-card{background:var(--cream);color:var(--ink);margin:54px clamp(20px,5vw,70px);padding:44px}.reservation-card form{display:grid;grid-template-columns:1fr 1fr;gap:18px}.field{display:flex;flex-direction:column}.field label,fieldset legend{font-size:11px;text-transform:uppercase;font-weight:800;margin-bottom:8px}.field label span{color:var(--muted);font-weight:500}.field input,.field select{height:48px;border:1px solid var(--line);background:white;padding:0 12px}.reservation-card fieldset{grid-column:1/-1;border:0;padding:0;display:flex;gap:10px}.reservation-card fieldset legend{width:100%;margin-bottom:8px}.reservation-card fieldset label{flex:1;border:1px solid var(--line);padding:14px 10px;font-size:12px}.reservation-card button[type=submit],.confirmation>a{grid-column:1/-1;border:0;background:var(--gold);color:var(--ink);font-weight:800;padding:16px;text-align:center;text-decoration:none}.reservation-card button:disabled{opacity:.5}.error{grid-column:1/-1;color:#9b3e32;font-size:12px}.confirmation>span{text-transform:uppercase;color:var(--olive);font-size:11px;font-weight:800}.confirmation h2{font-family:var(--font-display);font-size:44px}.confirmation dl{margin:24px 0}.confirmation dl div{display:flex;justify-content:space-between;border-bottom:1px solid var(--line);padding:12px 0}.confirmation dt{color:var(--muted);font-size:12px}.confirmation dd{margin:0;font-weight:800}.confirmation button{display:block;border:0;background:none;text-decoration:underline;margin:18px auto}
    @media(max-width:900px){.reservation-page{grid-template-columns:1fr}.reservation-intro{padding:70px 20px}.reservation-intro h1{font-size:58px}.reservation-card{margin:20px}.reservation-card form{grid-template-columns:1fr}}
  `]
})
export class ReservationsComponent {
  today = new Date().toISOString().split('T')[0];
  timeSlots = ['12:00 PM','12:30 PM','1:00 PM','1:30 PM','2:00 PM','6:00 PM','6:30 PM','7:00 PM','7:30 PM','8:00 PM','8:30 PM','9:00 PM','9:30 PM','10:00 PM','10:30 PM'];
  guestCounts = [1,2,3,4,5,6,7,8];
  confirmed = signal(false);
  form: FormGroup;

  constructor(private fb: FormBuilder) {
    this.form = this.fb.group({
      date: ['', Validators.required],
      time: ['', Validators.required],
      guests: [2, Validators.required],
      seating: ['Indoor Cozy', Validators.required],
      name: ['', [Validators.required, Validators.minLength(2)]],
      phone: ['', [Validators.required, Validators.pattern(/^(\+216|216)?[\s\d]{8,12}$/)]],
      occasion: ['']
    });
  }

  sundaySelected(): boolean {
    const date = this.form.value.date as string;
    return !!date && new Date(date + 'T12:00:00').getDay() === 0;
  }

  confirm(): void {
    if (this.form.valid && !this.sundaySelected()) this.confirmed.set(true);
  }

  whatsappUrl = computed(() => {
    const v = this.form.value;
    const text = `Hello Le Paradiso, I would like to reserve a table for ${v.guests} on ${v.date} at ${v.time}. Seating: ${v.seating}. Name: ${v.name}. Phone: ${v.phone}.${v.occasion ? ` Occasion: ${v.occasion}` : ''}`;
    return `https://wa.me/21654112162?text=${encodeURIComponent(text)}`;
  });
}
