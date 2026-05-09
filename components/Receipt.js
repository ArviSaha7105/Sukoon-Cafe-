'use client';
import data from '@/lib/cafe-data.json';

// Receipt is rendered hidden; only shown via @media print.
// Trigger by setting a global var on window then calling window.print().
export default function Receipt({ reservation }) {
  if (!reservation) return null;
  const printedAt = new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
  return (
    <div id="print-receipt" className="hidden print:block">
      <style>{`
        @media print {
          @page { size: 80mm auto; margin: 6mm; }
          body * { visibility: hidden !important; }
          #print-receipt, #print-receipt * { visibility: visible !important; }
          #print-receipt {
            position: fixed; left: 0; top: 0; width: 80mm; padding: 4mm;
            background: #ffffff !important; color: #000 !important;
            font-family: 'Courier New', monospace; font-size: 11px; line-height: 1.5;
          }
          #print-receipt .serif { font-family: 'Georgia', serif; }
          #print-receipt .center { text-align: center; }
          #print-receipt .row { display: flex; justify-content: space-between; gap: 6px; }
          #print-receipt .divider { border-top: 1px dashed #000; margin: 8px 0; }
          #print-receipt .double { border-top: 2px solid #000; border-bottom: 2px solid #000; padding: 6px 0; margin: 8px 0; }
          #print-receipt h1 { font-size: 20px; margin: 0; letter-spacing: 1px; }
          #print-receipt h2 { font-size: 14px; margin: 4px 0; }
          #print-receipt small { font-size: 9px; }
          .no-print { display: none !important; }
        }
      `}</style>

      <div className="center">
        <h1 className="serif">SUKOON CAFE</h1>
        <small>سکون · سکون · NORTH DUMDUM, KOLKATA</small><br/>
        <small>{data.address}</small><br/>
        <small>{data.phone} · {data.email}</small>
      </div>

      <div className="double center">
        <strong>RESERVATION RECEIPT</strong>
      </div>

      <div className="row"><span>Ref</span><strong>{reservation.ref}</strong></div>
      <div className="row"><span>Status</span><strong>{(reservation.status || 'confirmed').toUpperCase()}</strong></div>
      <div className="row"><span>Printed</span><span>{printedAt}</span></div>

      <div className="divider" />

      <div className="serif center" style={{ fontSize: 14, fontWeight: 'bold' }}>{reservation.name}</div>
      <small className="center" style={{ display: 'block' }}>{reservation.email}</small>
      <small className="center" style={{ display: 'block' }}>{reservation.phone}</small>

      <div className="divider" />

      <div className="row"><span>Date</span><strong>{reservation.date}</strong></div>
      <div className="row"><span>Time</span><strong>{reservation.time}</strong></div>
      <div className="row"><span>Party</span><strong>{reservation.guests} guest{reservation.guests > 1 ? 's' : ''}</strong></div>

      {reservation.requests && (
        <>
          <div className="divider" />
          <div><strong>Special Requests</strong></div>
          <div style={{ fontStyle: 'italic' }}>{reservation.requests}</div>
        </>
      )}

      <div className="divider" />

      <div>
        <strong>House Notes</strong>
        <div style={{ minHeight: 28, borderBottom: '1px dotted #000', marginTop: 4 }} />
        <div style={{ minHeight: 18, borderBottom: '1px dotted #000', marginTop: 6 }} />
      </div>

      <div className="divider" />

      <div className="row"><span>Allergies / Dietary</span></div>
      <div style={{ minHeight: 28, borderBottom: '1px dotted #000', marginTop: 4 }} />

      <div className="divider" />

      <div className="row">
        <div>
          <small>Hosted by</small>
          <div style={{ minHeight: 18, width: '32mm', borderBottom: '1px solid #000' }} />
        </div>
        <div>
          <small>Table</small>
          <div style={{ minHeight: 18, width: '20mm', borderBottom: '1px solid #000' }} />
        </div>
      </div>

      <div className="center" style={{ marginTop: 10 }}>
        <small>Tables held 15 min past reservation time.</small>
        <div className="serif" style={{ marginTop: 6, fontStyle: 'italic' }}>— Welcome to Sukoon —</div>
      </div>
    </div>
  );
}

export function printReceipt() {
  // small delay so React commits the receipt to DOM
  setTimeout(() => window.print(), 80);
}
