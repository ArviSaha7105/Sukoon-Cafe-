'use client';
import data from '@/lib/cafe-data.json';
import Reveal from '@/components/Reveal';
import { MapPin, Phone, Mail, Clock, MessageCircle } from 'lucide-react';

export default function ContactPage() {
  const waMsg = encodeURIComponent("Hello, I'd like to learn more about The Artisanal Hearth.");
  return (
    <div className="pt-32 pb-20 px-6">
      <div className="max-w-7xl mx-auto">
        <Reveal>
          <div className="text-center mb-14">
            <div className="section-eyebrow mb-4">The Hub</div>
            <h1 className="font-serif text-5xl md:text-7xl text-ivory">Find <span className="italic text-gold">Us</span></h1>
            <span className="gold-divider mt-6" />
            <p className="mt-5 text-ivory/65 max-w-xl mx-auto">A short walk from Dumdum Cantonment, tucked behind a wrought-iron gate on Jessore Road.</p>
          </div>
        </Reveal>

        <div className="grid lg:grid-cols-5 gap-10">
          <Reveal className="lg:col-span-2">
            <div className="border border-gold/30 p-8 h-full">
              <h2 className="font-serif text-3xl text-ivory mb-2">Concierge</h2>
              <span className="gold-divider" />
              <ul className="mt-8 space-y-7">
                <Info icon={<MapPin />} label="Address" value={data.address} />
                <Info icon={<Clock />} label="Hours" value={data.hours} />
                <Info icon={<Phone />} label="Telephone" value={data.phone} link={`tel:${data.phone}`} />
                <Info icon={<Mail />} label="Email" value={data.email} link={`mailto:${data.email}`} />
              </ul>
              <a
                href={`https://wa.me/${data.whatsapp}?text=${waMsg}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-10 w-full inline-flex items-center justify-center gap-3 px-6 py-4 border border-gold bg-gold text-midnight font-medium tracking-[0.22em] uppercase text-xs hover:bg-transparent hover:text-gold transition"
              >
                <MessageCircle size={16} />
                Chat with our Concierge
              </a>
              <p className="text-ivory/45 text-xs italic mt-4 text-center">Replies within 10 minutes during opening hours.</p>
            </div>
          </Reveal>

          <Reveal className="lg:col-span-3">
            <div className="relative h-full min-h-[520px] border border-gold/30 overflow-hidden">
              <iframe
                title="North Dumdum, Kolkata"
                src={`https://www.google.com/maps?q=${data.coordinates.lat},${data.coordinates.lng}&z=15&output=embed`}
                className="w-full h-full map-dark"
                style={{ border: 0, minHeight: 520 }}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
              <div className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-gold/30" />
            </div>
          </Reveal>
        </div>
      </div>
    </div>
  );
}

function Info({ icon, label, value, link }) {
  const inner = (
    <div className="flex gap-4 items-start group">
      <div className="w-9 h-9 grid place-items-center border border-gold/40 text-gold shrink-0 group-hover:bg-gold group-hover:text-midnight transition">
        {icon}
      </div>
      <div>
        <div className="text-[0.65rem] tracking-[0.3em] uppercase text-gold mb-1">{label}</div>
        <div className="text-ivory/85 leading-relaxed text-sm">{value}</div>
      </div>
    </div>
  );
  return link ? <a href={link} className="block">{inner}</a> : <li>{inner}</li>;
}
