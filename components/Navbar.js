'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, useEffect } from 'react';
import { Menu, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const links = [
  { href: '/', label: 'Home' },
  { href: '/menu', label: 'Menu' },
  { href: '/story', label: 'Our Story' },
  { href: '/reservations', label: 'Reservations' },
  { href: '/contact', label: 'Contact' },
];

export default function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => { setOpen(false); }, [pathname]);

  return (
    <>
      <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${scrolled ? 'glass-nav py-3' : 'py-5 bg-transparent'}`}>
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <div className="w-10 h-10 border border-gold flex items-center justify-center text-gold font-arabic text-base leading-none pt-0.5">سکون</div>
            <div className="leading-tight">
              <div className="font-serif text-ivory text-lg tracking-wide">Sukoon <span className="italic text-gold">Cafe</span></div>
              <div className="text-[0.6rem] tracking-[0.3em] text-gold uppercase">North Dumdum · Kolkata</div>
            </div>
          </Link>
          <nav className="hidden md:flex items-center gap-9">
            {links.map((l) => (
              <Link key={l.href} href={l.href} className="group relative text-[0.78rem] tracking-[0.22em] uppercase font-medium">
                <span className={pathname === l.href ? 'text-gold' : 'text-ivory/85 hover:text-gold transition-colors'}>{l.label}</span>
                <span className={`absolute -bottom-1 left-0 h-px bg-gold transition-all duration-300 ${pathname === l.href ? 'w-full' : 'w-0 group-hover:w-full'}`} />
              </Link>
            ))}
          </nav>
          <Link href="/reservations" className="hidden md:inline-flex btn-gold !py-2.5 !px-5 text-[0.7rem]">Reserve</Link>
          <button className="md:hidden text-gold" onClick={() => setOpen(true)} aria-label="Menu"><Menu size={26} /></button>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="fixed inset-0 z-[60] bg-midnight/98 backdrop-blur-xl flex flex-col"
          >
            <div className="flex items-center justify-between px-6 py-5 border-b border-gold/30">
              <span className="font-serif text-gold text-xl">Sukoon Cafe</span>
              <button onClick={() => setOpen(false)} className="text-gold" aria-label="Close"><X size={28} /></button>
            </div>
            <nav className="flex-1 flex flex-col items-center justify-center gap-8">
              {links.map((l, i) => (
                <motion.div key={l.href} initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.1 + i * 0.07 }}>
                  <Link href={l.href} className={`font-serif text-4xl tracking-wide ${pathname === l.href ? 'text-gold' : 'text-ivory hover:text-gold'} transition-colors`}>{l.label}</Link>
                </motion.div>
              ))}
              <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.5 }} className="mt-6">
                <Link href="/reservations" className="btn-gold btn-gold-solid">Reserve a Table</Link>
              </motion.div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
