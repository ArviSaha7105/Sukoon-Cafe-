import Link from 'next/link';
import data from '@/lib/cafe-data.json';
import { Instagram, Facebook, Twitter } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-gold/30 mt-24">
      <div className="max-w-7xl mx-auto px-6 py-16 grid md:grid-cols-4 gap-10">
        <div className="md:col-span-2">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-11 h-11 border border-gold flex items-center justify-center text-gold font-arabic text-base leading-none pt-0.5">سکون</div>
            <h3 className="font-serif text-2xl text-ivory">Sukoon <span className="italic text-gold">Cafe</span></h3>
          </div>
          <p className="text-ivory/60 max-w-md leading-relaxed text-sm">A sanctuary of single-estate coffee, hand-laminated pastry and gourmet mains — set in a restored colonial bungalow on Jessore Road.</p>
        </div>
        <div>
          <h4 className="section-eyebrow mb-4">Visit</h4>
          <p className="text-ivory/70 text-sm leading-relaxed">{data.address}</p>
          <p className="text-ivory/70 text-sm mt-3">{data.hours}</p>
        </div>
        <div>
          <h4 className="section-eyebrow mb-4">Concierge</h4>
          <p className="text-ivory/70 text-sm">{data.phone}</p>
          <p className="text-ivory/70 text-sm">{data.email}</p>
          <div className="flex gap-4 mt-4 text-gold">
            <a href="#" aria-label="Instagram" className="hover:text-ivory transition"><Instagram size={18} /></a>
            <a href="#" aria-label="Facebook" className="hover:text-ivory transition"><Facebook size={18} /></a>
            <a href="#" aria-label="Twitter" className="hover:text-ivory transition"><Twitter size={18} /></a>
          </div>
        </div>
      </div>
      <div className="border-t border-gold/20">
        <div className="max-w-7xl mx-auto px-6 py-5 flex flex-col md:flex-row justify-between text-xs text-ivory/40 tracking-widest uppercase">
          <span>© {new Date().getFullYear()} Sukoon Cafe · All Rights Reserved</span>
          <span>Crafted in Kolkata</span>
        </div>
      </div>
    </footer>
  );
}
