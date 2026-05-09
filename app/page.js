'use client';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ChevronDown, MapPin, Clock, Star } from 'lucide-react';
import data from '@/lib/cafe-data.json';
import Reveal from '@/components/Reveal';
import OrderOnline from '@/components/OrderOnline';

const HERO_IMG = 'https://images.unsplash.com/photo-1655933143646-7893735562ed?crop=entropy&cs=srgb&fm=jpg&q=85&w=2200';

export default function Home() {
  const featuredItems = data.featured.map((id) => data.menu.find((m) => m.id === id)).filter(Boolean);

  return (
    <div>
      {/* HERO */}
      <section className="relative h-[100vh] w-full overflow-hidden flex items-center justify-center">
        <div className="absolute inset-0">
          <img src={HERO_IMG} alt="Sukoon Cafe" className="w-full h-full object-cover scale-110 blur-[2px] brightness-[0.45]" />
          <div className="absolute inset-0 bg-gradient-to-b from-midnight via-midnight/70 to-midnight" />
          <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse at center, rgba(212,175,55,0.07) 0%, rgba(18,18,18,0) 45%, rgba(18,18,18,0.6) 100%)' }} />
        </div>
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 text-center px-6 max-w-4xl"
        >
          <div className="section-eyebrow mb-5">Welcome to · Est. 2017 · North Dumdum, Kolkata</div>
          <h1 className="font-serif text-5xl md:text-7xl lg:text-8xl leading-[0.95] mb-6" style={{ color: '#FDFCF0' }}>
            <span className="italic block" style={{ color: '#D4AF37' }}>Sukoon</span>
            <span className="block">Cafe</span>
          </h1>
          <span className="gold-divider" />
          <p className="mt-6 text-ivory/80 text-base md:text-lg max-w-xl mx-auto leading-relaxed">
            Where single-estate coffee, hand-laminated pastry and unhurried evenings come together — in a restored colonial bungalow on Jessore Road.
          </p>
          <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/reservations" className="btn-gold btn-gold-solid">Reserve a Table</Link>
            <Link href="/menu" className="btn-gold">Explore the Menu</Link>
          </div>
        </motion.div>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.6, duration: 1 }}
          className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 z-10"
        >
          <span className="text-[0.6rem] tracking-[0.4em] text-gold uppercase">Scroll</span>
          <ChevronDown className="text-gold scroll-hint" size={20} />
        </motion.div>
      </section>

      {/* INTRO STRIP */}
      <section className="py-24 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <Reveal>
            <div className="section-eyebrow mb-5">A Quiet Rebellion Against the Ordinary</div>
            <h2 className="font-serif text-3xl md:text-5xl text-ivory leading-tight">
              Every cup is a slow ritual. <span className="italic text-gold">Every plate, a conversation.</span>
            </h2>
            <p className="mt-6 text-ivory/65 leading-relaxed max-w-2xl mx-auto">
              We source direct-trade beans from Chikmagalur, Araku and Coorg, ferment dough across three days, and pour each cortado by hand — because anything worth tasting is worth waiting for.
            </p>
          </Reveal>
        </div>
      </section>

      {/* DAILY BREW */}
      <section className="py-20 px-6 border-t border-gold/20">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-end justify-between flex-wrap gap-6 mb-14">
            <div>
              <div className="section-eyebrow mb-3">The Daily Brew</div>
              <h2 className="font-serif text-4xl md:text-5xl text-ivory">Today, we recommend…</h2>
            </div>
            <Link href="/menu" className="text-gold text-sm tracking-[0.22em] uppercase hover:underline">View Full Menu →</Link>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {featuredItems.map((item, i) => (
              <Reveal key={item.id} delay={i * 0.12}>
                <div className="group relative overflow-hidden border border-gold/20 hover:border-gold/70 transition-all duration-500">
                  <div className="aspect-[4/5] overflow-hidden">
                    <img src={item.image} alt={item.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-[1200ms]" />
                  </div>
                  <div className="absolute top-4 left-4 bg-midnight/80 px-3 py-1 text-[0.6rem] tracking-[0.3em] uppercase text-gold border border-gold/40">{item.category}</div>
                  <div className="p-6 bg-midnight">
                    <div className="flex justify-between items-start gap-4">
                      <h3 className="font-serif text-2xl text-ivory leading-tight">{item.name}</h3>
                      <span className="text-gold font-medium">{item.price}</span>
                    </div>
                    <p className="mt-3 text-sm text-ivory/55 leading-relaxed italic">{item.notes}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* GALLERY MASONRY */}
      <section className="py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <Reveal>
            <div className="text-center mb-14">
              <div className="section-eyebrow mb-4">Atmosphere</div>
              <h2 className="font-serif text-4xl md:text-5xl text-ivory">An Evening at <span className="italic text-gold">Sukoon</span></h2>
              <span className="gold-divider mt-6" />
            </div>
          </Reveal>
          <Reveal>
            <div className="masonry">
              {data.gallery.map((src, i) => (
                <div key={i} className="overflow-hidden border border-gold/15 group">
                  <img src={src} alt={`Gallery ${i+1}`} className="w-full group-hover:scale-105 transition-transform duration-[1200ms]" />
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* QUICK INFO */}
      <section className="py-20 px-6 border-t border-gold/20">
        <div className="max-w-6xl mx-auto grid md:grid-cols-3 gap-10 text-center">
          {[{Icon: MapPin, label: 'Visit Us', text: data.address},
            {Icon: Clock, label: 'Hours', text: data.hours},
            {Icon: Star, label: 'Recognised By', text: "Condé Nast Traveller India · 'Top 25 Cafés to Watch' 2024"}].map(({Icon, label, text}, i) => (
            <Reveal key={i} delay={i * 0.1}>
              <div>
                <Icon className="text-gold mx-auto mb-4" size={28} />
                <div className="section-eyebrow mb-2">{label}</div>
                <p className="text-ivory/75 text-sm leading-relaxed max-w-xs mx-auto">{text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ORDER ONLINE */}
      <OrderOnline />
    </div>
  );
}
