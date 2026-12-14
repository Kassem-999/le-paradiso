import { Component } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators, FormGroup } from '@angular/forms';

@Component({
  selector: 'app-contact',
  imports: [ReactiveFormsModule],
  template: `
    <section class="contact-hero"><div><p>Find us</p><h1>A quiet address<br><em>in the heart of Tunis</em></h1></div></section>
    <section class="contact-grid">
      <div class="map"><iframe title="Le Paradiso location" loading="lazy" src="https://www.google.com/maps?q=16%20Avenue%20des%20Etats%20Unis%2C%20Tunis%201002&output=embed"></iframe><a href="https://maps.app.goo.gl/QxZ4WzFGNAmt5vyi7" target="_blank" rel="noopener">Get directions ↗</a></div>
      <div class="details"><h2>Visit Le Paradiso</h2><address>16 Avenue des États-Unis<br>Tunis 1002, Tunisia</address><dl><div><dt>Hours</dt><dd>Mon–Sat 12:00 PM–11:30 PM<br>Sunday Closed</dd></div><div><dt>Phone</dt><dd><a href="tel:+21654112162">+216 54 112 162</a></dd></div><div><dt>Parking</dt><dd>Free street parking available nearby; arriving early is recommended.</dd></div><div><dt>Access</dt><dd>Wheelchair accessible entrance & seating.</dd></div></dl></div>
    </section>
    <section class="inquiry"><div><p>Say hello</p><h2>A question for us?</h2></div><form [formGroup]="form" (ngSubmit)="send()"><input formControlName="name" placeholder="Your name" /><input formControlName="email" type="email" placeholder="Email address" /><textarea formControlName="message" rows="4" placeholder="How can we help?"></textarea><button type="submit" [disabled]="form.invalid">Send via WhatsApp</button></form></section>
  `,
  styles: [`
    .contact-hero{height:380px;display:flex;align-items:end;padding:70px clamp(20px,7vw,100px);color:white;background:linear-gradient(90deg,rgba(24,24,27,.78),rgba(24,24,27,.15)),url('https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=1600&q=85') center/cover}.contact-hero p{color:#dba77d;text-transform:uppercase;letter-spacing:.18em;font-size:11px}.contact-hero h1{font-family:var(--font-display);font-size:64px;line-height:1;margin:18px 0}.contact-hero h1 em{color:#dba77d}.contact-grid{display:grid;grid-template-columns:1.2fr .8fr;min-height:520px}.map{position:relative}.map iframe{border:0;width:100%;height:520px}.map>a{position:absolute;right:18px;bottom:18px;background:var(--ink);color:white;text-decoration:none;padding:13px 16px;font-weight:800}.details{padding:70px clamp(30px,6vw,80px)}.details h2{font-family:var(--font-display);font-size:42px}.details address{font-style:normal;line-height:1.7}.details dl div{border-top:1px solid var(--line);padding:14px 0}.details dt{font-size:10px;text-transform:uppercase;font-weight:800;color:var(--olive)}.details dd{margin:6px 0 0;line-height:1.6;font-size:13px}.details dd a{color:var(--ink)}.inquiry{display:grid;grid-template-columns:.7fr 1.3fr;gap:60px;padding:80px clamp(20px,7vw,100px);background:#eee9df}.inquiry p{text-transform:uppercase;color:var(--olive);font-size:11px}.inquiry h2{font-family:var(--font-display);font-size:44px}.inquiry form{display:grid;grid-template-columns:1fr 1fr;gap:12px}.inquiry input,.inquiry textarea{border:1px solid var(--line);background:white;padding:14px}.inquiry textarea{grid-column:1/-1}.inquiry button{grid-column:1/-1;justify-self:start;border:0;background:var(--ink);color:white;padding:15px 22px;font-weight:800}
    @media(max-width:800px){.contact-hero h1{font-size:48px}.contact-grid{grid-template-columns:1fr}.details{padding:50px 20px}.inquiry{grid-template-columns:1fr;padding:60px 20px}.inquiry form{grid-template-columns:1fr}.inquiry textarea,.inquiry button{grid-column:auto}}
  `]
})
export class ContactComponent {
  form: FormGroup;
  constructor(private fb: FormBuilder) {
    this.form = this.fb.group({ name: ['', Validators.required], email: ['', [Validators.required, Validators.email]], message: ['', Validators.required] });
  }
  send(): void {
    if (!this.form.valid) return;
    const v = this.form.value;
    const text = `Hello Le Paradiso, my name is ${v.name}. ${v.message} (${v.email})`;
    window.open(`https://wa.me/21654112162?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
  }
}
