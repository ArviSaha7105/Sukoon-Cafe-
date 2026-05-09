import './globals.css';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Toaster } from 'sonner';

export const metadata = {
  title: 'Sukoon Cafe · Luxury Café in North Dumdum, Kolkata',
  description: 'Sukoon — a sanctuary of single-estate coffee, hand-laminated pastry and gourmet mains, set in a restored colonial bungalow on Jessore Road, North Dumdum.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="bg-midnight text-ivory">
        <Navbar />
        <main className="min-h-screen">{children}</main>
        <Footer />
        <Toaster theme="dark" position="top-center" toastOptions={{ style: { background: '#121212', color: '#FDFCF0', border: '1px solid #D4AF37' } }} />
      </body>
    </html>
  );
}
