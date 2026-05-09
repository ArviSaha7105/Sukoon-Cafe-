'use client';
import data from '@/lib/cafe-data.json';
import Reveal from '@/components/Reveal';
import { motion } from 'framer-motion';

export default function StoryPage() {
  return (
    <div className="pt-32 pb-20">
      {/* Hero */}
      <section className="px-6 max-w-5xl mx-auto text-center">
        <Reveal>
          <div className="section-eyebrow mb-4">Our Heritage</div>
          <h1 className="font-serif text-5xl md:text-7xl text-ivory leading-tight">A Bungalow, A <span className="italic text-gold">Bean</span>, <br />and a City That Slows Down</h1>
          <span className="gold-divider mt-6" />
          <p className="mt-6 text-ivory/70 max-w-2xl mx-auto leading-relaxed">
            North Dumdum has always been Kolkata's quieter conversation — long verandahs, jasmine lanes and the easy hum of a city that remembers everything. The Artisanal Hearth is our love letter to it.
          </p>
        </Reveal>
      </section>

      {/* Image */}
      <section className="mt-20 px-6">
        <Reveal>
          <div className="max-w-6xl mx-auto h-[60vh] overflow-hidden border border-gold/30">
            <img src="https://images.unsplash.com/photo-1655933146234-58031e200219?crop=entropy&cs=srgb&fm=jpg&q=85&w=2000" alt="Cafe interior" className="w-full h-full object-cover" />
          </div>
        </Reveal>
      </section>

      {/* Timeline */}
      <section className="mt-28 px-6">
        <div className="max-w-4xl mx-auto">
          <Reveal>
            <div className="text-center mb-16">
              <div className="section-eyebrow mb-3">A Slow Unfolding</div>
              <h2 className="font-serif text-4xl md:text-5xl text-ivory">The <span className="italic text-gold">Hearth</span> Through the Years</h2>
            </div>
          </Reveal>
          <div className="relative">
            <div className="absolute left-3 md:left-1/2 top-0 bottom-0 w-px bg-gradient-to-b from-transparent via-gold/60 to-transparent" />
            {data.timeline.map((t, i) => (
              <Reveal key={t.year} delay={i * 0.08}>
                <div className={`relative mb-16 md:grid md:grid-cols-2 md:gap-12 ${i % 2 === 0 ? '' : 'md:[&>*:first-child]:order-2'}`}>
                  <div className={`pl-10 md:pl-0 ${i % 2 === 0 ? 'md:text-right md:pr-12' : 'md:pl-12'}`}>
                    <div className="section-eyebrow text-gold mb-2">{t.year}</div>
                    <h3 className="font-serif text-3xl text-ivory mb-3">{t.title}</h3>
                    <p className="text-ivory/65 leading-relaxed">{t.text}</p>
                  </div>
                  <div className="hidden md:block" />
                  <motion.div
                    initial={{ scale: 0 }}
                    whileInView={{ scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6, delay: 0.2 }}
                    className="absolute left-1.5 md:left-1/2 top-2 md:-translate-x-1/2 w-4 h-4 rotate-45 bg-gold border border-gold"
                  />
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Baristas */}
      <section className="mt-28 px-6">
        <div className="max-w-7xl mx-auto">
          <Reveal>
            <div className="text-center mb-14">
              <div className="section-eyebrow mb-3">The Hands Behind the Cup</div>
              <h2 className="font-serif text-4xl md:text-5xl text-ivory">Meet the <span className="italic text-gold">Baristas</span></h2>
            </div>
          </Reveal>
          <div className="grid md:grid-cols-3 gap-8">
            {data.baristas.map((b, i) => (
              <Reveal key={b.name} delay={i * 0.12}>
                <div className="group">
                  <div className="aspect-[4/5] overflow-hidden border border-gold/25 mb-5">
                    <img src={b.image} alt={b.name} className="w-full h-full object-cover grayscale group-hover:grayscale-0 group-hover:scale-105 transition-all duration-[1200ms]" />
                  </div>
                  <h3 className="font-serif text-2xl text-ivory">{b.name}</h3>
                  <div className="text-gold text-[0.7rem] tracking-[0.28em] uppercase mt-1">{b.title}</div>
                  <p className="mt-3 text-ivory/65 text-sm leading-relaxed italic">{b.bio}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
