'use client';
import data from '@/lib/cafe-data.json';
import Reveal from '@/components/Reveal';
import { ExternalLink, Bike, Clock } from 'lucide-react';

export default function OrderOnline({ compact = false }) {
  if (compact) {
    return (
      <div className="border border-gold/30 p-7">
        <div className="section-eyebrow mb-3">Or Order In</div>
        <h3 className="font-serif text-2xl text-ivory leading-tight">Prefer Sukoon at home?</h3>
        <p className="text-ivory/60 text-sm mt-2 leading-relaxed">Our pastry, mains and bottled cold brews are delivered across North Dumdum, Lake Town and Bangur in 30 minutes.</p>
        <div className="mt-5 flex flex-col gap-2.5">
          <PartnerButton href={data.swiggyUrl} brand="swiggy" />
          <PartnerButton href={data.zomatoUrl} brand="zomato" />
        </div>
      </div>
    );
  }

  return (
    <section className="py-24 px-6 border-t border-gold/20">
      <div className="max-w-6xl mx-auto">
        <Reveal>
          <div className="text-center mb-12">
            <div className="section-eyebrow mb-4">Order Online</div>
            <h2 className="font-serif text-4xl md:text-5xl text-ivory">Sukoon, <span className="italic text-gold">delivered.</span></h2>
            <span className="gold-divider mt-6" />
            <p className="mt-5 text-ivory/65 max-w-xl mx-auto">Hand-laminated pastry, slow-fermented sourdough and bottled cold brews — at your door in 30 minutes, across North Dumdum, Lake Town and Bangur.</p>
          </div>
        </Reveal>

        <div className="grid md:grid-cols-2 gap-6 max-w-3xl mx-auto">
          <Reveal delay={0.05}>
            <a
              href={data.swiggyUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group block border border-gold/25 p-7 hover:border-gold transition-colors duration-500 bg-black/30"
            >
              <div className="flex items-center justify-between mb-5">
                <SwiggyLogo />
                <ExternalLink className="text-ivory/40 group-hover:text-gold transition" size={18} />
              </div>
              <h3 className="font-serif text-2xl text-ivory mb-1">Order on Swiggy</h3>
              <p className="text-ivory/55 text-sm">Live menu, real-time tracking, and Swiggy One free delivery.</p>
              <div className="mt-5 flex items-center gap-5 text-[0.7rem] tracking-[0.22em] uppercase text-gold">
                <span className="flex items-center gap-1.5"><Clock size={12} /> 25–35 min</span>
                <span className="flex items-center gap-1.5"><Bike size={12} /> 4 km radius</span>
              </div>
            </a>
          </Reveal>

          <Reveal delay={0.15}>
            <a
              href={data.zomatoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group block border border-gold/25 p-7 hover:border-gold transition-colors duration-500 bg-black/30"
            >
              <div className="flex items-center justify-between mb-5">
                <ZomatoLogo />
                <ExternalLink className="text-ivory/40 group-hover:text-gold transition" size={18} />
              </div>
              <h3 className="font-serif text-2xl text-ivory mb-1">Order on Zomato</h3>
              <p className="text-ivory/55 text-sm">Reserve a table via Zomato Dineout or have it delivered with Zomato Gold.</p>
              <div className="mt-5 flex items-center gap-5 text-[0.7rem] tracking-[0.22em] uppercase text-gold">
                <span className="flex items-center gap-1.5"><Clock size={12} /> 30–40 min</span>
                <span className="flex items-center gap-1.5"><Bike size={12} /> Citywide</span>
              </div>
            </a>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

function PartnerButton({ href, brand }) {
  const isSwiggy = brand === 'swiggy';
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex items-center justify-between gap-3 border border-gold/30 px-4 py-3 hover:border-gold transition-colors duration-300"
    >
      {isSwiggy ? <SwiggyLogo small /> : <ZomatoLogo small />}
      <span className="text-ivory/85 text-xs tracking-[0.22em] uppercase group-hover:text-gold transition">Order →</span>
    </a>
  );
}

function SwiggyLogo({ small = false }) {
  return (
    <div className={`flex items-center gap-2 ${small ? '' : ''}`}>
      <div className={`${small ? 'w-7 h-7' : 'w-9 h-9'} rounded-md flex items-center justify-center`} style={{ background: '#FC8019' }}>
        <Bike className="text-white" size={small ? 14 : 18} />
      </div>
      <span className={`font-bold ${small ? 'text-base' : 'text-xl'}`} style={{ color: '#FC8019', fontFamily: 'Montserrat, sans-serif', letterSpacing: '-0.02em' }}>Swiggy</span>
    </div>
  );
}

function ZomatoLogo({ small = false }) {
  return (
    <div className="flex items-center gap-2">
      <div className={`${small ? 'w-7 h-7' : 'w-9 h-9'} rounded-md flex items-center justify-center`} style={{ background: '#E23744' }}>
        <span className={`text-white font-bold ${small ? 'text-sm' : 'text-base'}`} style={{ fontFamily: 'Montserrat, sans-serif' }}>z</span>
      </div>
      <span className={`font-bold ${small ? 'text-base' : 'text-xl'}`} style={{ color: '#E23744', fontFamily: 'Montserrat, sans-serif', letterSpacing: '-0.02em' }}>zomato</span>
    </div>
  );
}
