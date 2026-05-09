'use client';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, X, Calendar, Users, Clock, MessageSquare, User, Mail, Phone } from 'lucide-react';
import Reveal from '@/components/Reveal';
import OrderOnline from '@/components/OrderOnline';
import { toast } from 'sonner';

const timeSlots = ['08:00 AM','09:30 AM','11:00 AM','12:30 PM','02:00 PM','04:00 PM','06:00 PM','07:30 PM','09:00 PM','10:30 PM'];

export default function ReservationsPage() {
  const today = new Date().toISOString().split('T')[0];
  const [form, setForm] = useState({ name: '', email: '', phone: '', guests: 2, date: today, time: '07:30 PM', requests: '' });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState(null);

  const validate = () => {
    const e = {};
    if (!form.name.trim() || form.name.trim().length < 2) e.name = 'Please enter your full name.';
    if (!/^\S+@\S+\.\S+$/.test(form.email)) e.email = 'A valid email is required.';
    if (!/^[+\d][\d\s-]{7,}$/.test(form.phone)) e.phone = 'A valid phone number is required.';
    if (form.guests < 1 || form.guests > 20) e.guests = 'Between 1 and 20 guests.';
    if (!form.date) e.date = 'Pick a date.';
    if (form.date < today) e.date = 'Date cannot be in the past.';
    if (!form.time) e.time = 'Choose a time.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) {
      toast.error('Please review the highlighted fields.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch('/api/reservations', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed');
      setConfirmation({ ...form, ref: data.ref });
      setForm({ name: '', email: '', phone: '', guests: 2, date: today, time: '07:30 PM', requests: '' });
      toast.success('Reservation confirmed.');
    } catch (err) {
      toast.error(err.message || 'Something went wrong.');
    } finally {
      setSubmitting(false);
    }
  };

  const set = (k, v) => { setForm((f) => ({ ...f, [k]: v })); setErrors((er) => ({ ...er, [k]: undefined })); };

  return (
    <div className="pt-32 pb-20 px-6">
      <div className="max-w-6xl mx-auto">
        <Reveal>
          <div className="text-center mb-14">
            <div className="section-eyebrow mb-4">An Invitation</div>
            <h1 className="font-serif text-5xl md:text-7xl text-ivory">Reserve Your <span className="italic text-gold">Evening</span></h1>
            <span className="gold-divider mt-6" />
            <p className="mt-5 text-ivory/65 max-w-xl mx-auto">Tables are held for fifteen minutes past your reservation. We look forward to welcoming you.</p>
          </div>
        </Reveal>

        <Reveal>
          <div className="grid lg:grid-cols-5 gap-12 items-start">
            <div className="lg:col-span-2 hidden lg:block">
              <div className="aspect-[3/4] overflow-hidden border border-gold/25">
                <img src="https://images.unsplash.com/photo-1611946010711-a8137c788347?crop=entropy&cs=srgb&fm=jpg&q=85&w=1200" alt="Reserve" className="w-full h-full object-cover" />
              </div>
              <div className="mt-6 border border-gold/30 p-6">
                <div className="section-eyebrow mb-2">Private Dining</div>
                <p className="text-ivory/70 text-sm leading-relaxed">For parties of 8 or more, our copper-bar mezzanine can be reserved exclusively. Please mention this in your special requests.</p>
              </div>
              <div className="mt-6">
                <OrderOnline compact />
              </div>
            </div>

            <form onSubmit={onSubmit} className="lg:col-span-3 border border-gold/25 p-8 md:p-12 bg-black/30">
              <h2 className="font-serif text-3xl text-ivory mb-1">Booking Details</h2>
              <p className="text-ivory/55 text-sm mb-8">All fields are required, except the special requests.</p>

              <div className="grid md:grid-cols-2 gap-7">
                <Field label="Full Name" icon={<User size={14} />} error={errors.name}>
                  <input className="lux-input" value={form.name} onChange={(e) => set('name', e.target.value)} placeholder="Tania Roy" />
                </Field>
                <Field label="Email" icon={<Mail size={14} />} error={errors.email}>
                  <input type="email" className="lux-input" value={form.email} onChange={(e) => set('email', e.target.value)} placeholder="you@example.com" />
                </Field>
                <Field label="Phone" icon={<Phone size={14} />} error={errors.phone}>
                  <input className="lux-input" value={form.phone} onChange={(e) => set('phone', e.target.value)} placeholder="+91 98300 12345" />
                </Field>
                <Field label="Guests" icon={<Users size={14} />} error={errors.guests}>
                  <input type="number" min={1} max={20} className="lux-input" value={form.guests} onChange={(e) => set('guests', parseInt(e.target.value || '0', 10))} />
                </Field>
                <Field label="Date" icon={<Calendar size={14} />} error={errors.date}>
                  <input type="date" min={today} className="lux-input" value={form.date} onChange={(e) => set('date', e.target.value)} />
                </Field>
                <Field label="Time" icon={<Clock size={14} />} error={errors.time}>
                  <select className="lux-input bg-midnight" value={form.time} onChange={(e) => set('time', e.target.value)}>
                    {timeSlots.map((t) => <option key={t} value={t} className="bg-midnight">{t}</option>)}
                  </select>
                </Field>
                <div className="md:col-span-2">
                  <Field label="Special Requests" icon={<MessageSquare size={14} />} error={null}>
                    <textarea rows={3} className="lux-input resize-none" value={form.requests} onChange={(e) => set('requests', e.target.value)} placeholder="Anniversary, dietary notes, seating preference…" />
                  </Field>
                </div>
              </div>

              <button type="submit" disabled={submitting} className="btn-gold btn-gold-solid mt-10 w-full disabled:opacity-50">
                {submitting ? 'Confirming…' : 'Confirm Reservation'}
              </button>
            </form>
          </div>
        </Reveal>
      </div>

      <AnimatePresence>
        {confirmation && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[80] bg-midnight/85 backdrop-blur-md flex items-center justify-center p-6">
            <motion.div initial={{ y: 30, opacity: 0, scale: 0.96 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ y: 20, opacity: 0 }} transition={{ duration: 0.5 }} className="relative max-w-lg w-full bg-midnight border border-gold p-10 text-center">
              <button onClick={() => setConfirmation(null)} className="absolute top-4 right-4 text-ivory/60 hover:text-gold"><X size={22} /></button>
              <div className="w-16 h-16 mx-auto rounded-full border border-gold flex items-center justify-center text-gold mb-5"><Check size={28} /></div>
              <div className="section-eyebrow mb-3">Reservation Confirmed</div>
              <h3 className="font-serif text-3xl text-ivory mb-1">Thank you, {confirmation.name.split(' ')[0]}.</h3>
              <p className="text-ivory/65 text-sm leading-relaxed mt-3">A table for <span className="text-gold">{confirmation.guests}</span> is reserved for you on <span className="text-gold">{confirmation.date}</span> at <span className="text-gold">{confirmation.time}</span>.</p>
              <div className="mt-6 pt-6 border-t border-gold/30">
                <div className="text-[0.65rem] tracking-[0.3em] uppercase text-ivory/50">Reference</div>
                <div className="font-serif text-xl text-gold mt-1">{confirmation.ref}</div>
              </div>
              <p className="mt-6 text-ivory/45 text-xs italic">A confirmation has been sent to {confirmation.email}.</p>
              <button onClick={() => setConfirmation(null)} className="btn-gold mt-7">Close</button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Field({ label, icon, error, children }) {
  return (
    <div>
      <label className="lux-label flex items-center gap-2">{icon}{label}</label>
      {children}
      {error && <div className="text-red-400 text-xs mt-1.5 italic">{error}</div>}
    </div>
  );
}
