'use client';
import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Leaf, Wheat, Drumstick } from 'lucide-react';
import data from '@/lib/cafe-data.json';
import Reveal from '@/components/Reveal';

const categories = ['All', 'Specialty Coffee', 'Artisanal Bakery', 'Gourmet Mains'];
const diets = ['All', 'Veg', 'Non-Veg', 'Gluten-Free'];

export default function MenuPage() {
  const [cat, setCat] = useState('All');
  const [diet, setDiet] = useState('All');
  const [q, setQ] = useState('');

  const filtered = useMemo(() => {
    return data.menu.filter((m) => {
      if (cat !== 'All' && m.category !== cat) return false;
      if (diet === 'Veg' && m.diet !== 'Veg') return false;
      if (diet === 'Non-Veg' && m.diet !== 'Non-Veg') return false;
      if (diet === 'Gluten-Free' && !m.glutenFree) return false;
      if (q && !(m.name.toLowerCase().includes(q.toLowerCase()) || m.notes.toLowerCase().includes(q.toLowerCase()))) return false;
      return true;
    });
  }, [cat, diet, q]);

  return (
    <div className="pt-32 pb-20 px-6">
      <div className="max-w-7xl mx-auto">
        <Reveal>
          <div className="text-center mb-14">
            <div className="section-eyebrow mb-4">The Carte</div>
            <h1 className="font-serif text-5xl md:text-7xl text-ivory">A <span className="italic text-gold">Composed</span> Menu</h1>
            <span className="gold-divider mt-6" />
            <p className="mt-5 text-ivory/65 max-w-xl mx-auto">Each dish is plated to order, in small portions, by hand. Our menu shifts gently with the seasons.</p>
          </div>
        </Reveal>

        {/* Controls */}
        <div className="sticky top-20 z-30 -mx-6 px-6 py-5 bg-midnight/90 backdrop-blur-md border-y border-gold/20 mb-12">
          <div className="flex flex-col lg:flex-row gap-5 items-stretch lg:items-center justify-between">
            <div className="flex flex-wrap gap-2">
              {categories.map((c) => (
                <button
                  key={c}
                  onClick={() => setCat(c)}
                  className={`px-4 py-2 text-[0.7rem] tracking-[0.22em] uppercase border transition ${cat === c ? 'bg-gold text-midnight border-gold' : 'border-gold/40 text-ivory/75 hover:border-gold hover:text-gold'}`}
                >{c}</button>
              ))}
            </div>
            <div className="flex gap-4 items-center">
              <div className="flex gap-2">
                {diets.map((d) => (
                  <button key={d} onClick={() => setDiet(d)} className={`px-3 py-2 text-[0.65rem] tracking-[0.2em] uppercase border transition ${diet === d ? 'bg-gold text-midnight border-gold' : 'border-gold/30 text-ivory/70 hover:border-gold/80'}`}>{d}</button>
                ))}
              </div>
              <div className="flex items-center border-b border-gold/40 px-2 min-w-[180px]">
                <Search size={16} className="text-gold/70" />
                <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search" className="bg-transparent text-ivory placeholder-ivory/40 px-2 py-2 outline-none text-sm flex-1" />
              </div>
            </div>
          </div>
        </div>

        {/* Items */}
        <AnimatePresence mode="popLayout">
          <motion.div layout className="grid md:grid-cols-2 lg:grid-cols-3 gap-7">
            {filtered.map((item, i) => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.5, delay: (i % 6) * 0.06 }}
                className="group relative overflow-hidden border border-gold/20 hover:border-gold/80 transition-colors duration-500"
              >
                <div className="relative aspect-[5/6] overflow-hidden">
                  <img src={item.image} alt={item.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-[1500ms]" />
                  <div className="absolute inset-0 bg-gradient-to-t from-midnight via-midnight/50 to-transparent" />
                  <div className="absolute top-4 left-4 flex gap-2">
                    <span className="bg-midnight/80 px-2.5 py-1 text-[0.55rem] tracking-[0.3em] uppercase text-gold border border-gold/40">{item.category}</span>
                  </div>
                  <div className="absolute top-4 right-4 flex gap-1.5">
                    {item.diet === 'Veg' && <span title="Vegetarian" className="w-7 h-7 grid place-items-center bg-midnight/80 border border-green-500/60 text-green-400"><Leaf size={13} /></span>}
                    {item.diet === 'Non-Veg' && <span title="Non-Vegetarian" className="w-7 h-7 grid place-items-center bg-midnight/80 border border-red-500/60 text-red-400"><Drumstick size={13} /></span>}
                    {item.glutenFree && <span title="Gluten Free" className="w-7 h-7 grid place-items-center bg-midnight/80 border border-gold/60 text-gold"><Wheat size={13} /></span>}
                  </div>
                  <div className="absolute bottom-0 left-0 right-0 p-6">
                    <div className="flex justify-between items-end gap-3 mb-2">
                      <h3 className="font-serif text-2xl text-ivory leading-tight">{item.name}</h3>
                      <span className="text-gold font-medium whitespace-nowrap">{item.price}</span>
                    </div>
                    <div className="max-h-0 group-hover:max-h-40 overflow-hidden transition-all duration-700 ease-out">
                      <div className="pt-3 mt-2 border-t border-gold/40">
                        <div className="text-[0.6rem] tracking-[0.3em] uppercase text-gold mb-1.5">Tasting Notes</div>
                        <p className="text-ivory/80 text-sm italic leading-relaxed">{item.notes}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </AnimatePresence>

        {filtered.length === 0 && (
          <div className="text-center py-24 text-ivory/50 italic font-serif text-xl">No dishes match your selection.</div>
        )}
      </div>
    </div>
  );
}
