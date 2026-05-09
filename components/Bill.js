'use client';
import data from '@/lib/cafe-data.json';

// Renders a thermal-printer-friendly invoice. Visible only via @media print.
// Trigger by setting `bill` then calling window.print().
export default function Bill({ bill }) {
  if (!bill) return null;
  const printedAt = new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
  const fmt = (n) => `₹${Number(n || 0).toFixed(2)}`;
  return (
    <div id="print-bill" className="hidden print:block">
      <style>{`
        @media print {
          @page { size: 80mm auto; margin: 4mm; }
          body * { visibility: hidden !important; }
          #print-bill, #print-bill * { visibility: visible !important; }
          #print-bill {
            position: fixed; left: 0; top: 0; width: 80mm; padding: 3mm;
            background: #ffffff !important; color: #000 !important;
            font-family: 'Courier New', monospace; font-size: 11px; line-height: 1.45;
          }
          #print-bill .serif { font-family: 'Georgia', serif; }
          #print-bill .center { text-align: center; }
          #print-bill .row { display: flex; justify-content: space-between; gap: 6px; }
          #print-bill .divider { border-top: 1px dashed #000; margin: 6px 0; }
          #print-bill .double { border-top: 1.5px solid #000; border-bottom: 1.5px solid #000; padding: 4px 0; margin: 6px 0; }
          #print-bill h1 { font-size: 18px; margin: 0; letter-spacing: 1px; }
          #print-bill table { width: 100%; border-collapse: collapse; font-size: 10.5px; }
          #print-bill th, #print-bill td { padding: 3px 0; text-align: left; vertical-align: top; }
          #print-bill th.r, #print-bill td.r { text-align: right; }
          #print-bill th { border-bottom: 1px solid #000; font-size: 9.5px; }
          #print-bill small { font-size: 9px; }
          #print-bill .grand { font-size: 14px; font-weight: bold; }
          .no-print { display: none !important; }
        }
      `}</style>

      <div className="center">
        <h1 className="serif">SUKOON CAFE</h1>
        <small>سکون · NORTH DUMDUM, KOLKATA</small><br/>
        <small>{data.address}</small><br/>
        <small>{data.phone}</small><br/>
        <small>GSTIN: 19ABCDE1234F1Z5</small>
      </div>

      <div className="double center">
        <strong>TAX INVOICE</strong>
      </div>

      <div className="row"><span>Bill No</span><strong>{bill.billNo}</strong></div>
      <div className="row"><span>Date</span><span>{printedAt}</span></div>
      {bill.customer?.table && <div className="row"><span>Table</span><strong>{bill.customer.table}</strong></div>}

      <div className="divider" />

      <div><strong>Bill to</strong></div>
      <div>{bill.customer?.name}</div>
      <small style={{ display: 'block' }}>{bill.customer?.phone}{bill.customer?.email ? ` · ${bill.customer.email}` : ''}</small>

      <div className="divider" />

      <table>
        <thead>
          <tr>
            <th style={{ width: '8%' }}>#</th>
            <th>Item</th>
            <th className="r" style={{ width: '12%' }}>Qty</th>
            <th className="r" style={{ width: '20%' }}>Rate</th>
            <th className="r" style={{ width: '24%' }}>Amount</th>
          </tr>
        </thead>
        <tbody>
          {bill.items.map((it, i) => (
            <tr key={`${it.id}-${i}`}>
              <td>{i + 1}</td>
              <td>{it.name}</td>
              <td className="r">{it.qty}</td>
              <td className="r">{fmt(it.price)}</td>
              <td className="r">{fmt(it.lineTotal)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="divider" />

      <div className="row"><span>Subtotal</span><span>{fmt(bill.subtotal)}</span></div>
      <div className="row"><span>CGST @ 9%</span><span>{fmt(bill.cgst)}</span></div>
      <div className="row"><span>SGST @ 9%</span><span>{fmt(bill.sgst)}</span></div>

      <div className="double row grand">
        <span>TOTAL</span>
        <span>{fmt(bill.total)}</span>
      </div>

      <div className="row"><span>Payment</span><strong>{(bill.paymentMethod || 'pending').toUpperCase()}</strong></div>

      <div className="divider" />

      <div className="center">
        <small>Inclusive of 18% GST · Prices in INR</small><br/>
        <small>Thank you for visiting Sukoon Cafe</small>
        <div className="serif" style={{ marginTop: 4, fontStyle: 'italic' }}>— سکون · Tranquility, brewed —</div>
      </div>
    </div>
  );
}

export function printBill() {
  setTimeout(() => window.print(), 80);
}
