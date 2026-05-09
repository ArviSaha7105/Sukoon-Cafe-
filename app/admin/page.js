'use client';
import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Lock, LogOut, Search, RefreshCw, Trash2, CheckCircle, XCircle, Users, CalendarDays, ClipboardList, Crown, Mail, Phone, MessageSquare, Plus, Pencil, MessageCircle, Copy, Download, ArrowUpDown, Sun, Sunset, Moon, Printer, History, ShieldCheck, ShieldAlert } from 'lucide-react';
import { toast } from 'sonner';
import Receipt, { printReceipt } from '@/components/Receipt';

const STATUSES = [
  { value: 'confirmed', label: 'Confirmed', color: 'text-emerald-400 border-emerald-500/40 bg-emerald-500/10' },
  { value: 'seated', label: 'Seated', color: 'text-sky-400 border-sky-500/40 bg-sky-500/10' },
  { value: 'completed', label: 'Completed', color: 'text-violet-400 border-violet-500/40 bg-violet-500/10' },
  { value: 'cancelled', label: 'Cancelled', color: 'text-rose-400 border-rose-500/40 bg-rose-500/10' },
];

const TIME_SLOTS = ['08:00 AM','09:30 AM','11:00 AM','12:30 PM','02:00 PM','04:00 PM','06:00 PM','07:30 PM','09:00 PM','10:30 PM'];

// Map a time string to a slot bucket
function getSlotBucket(timeStr) {
  if (!timeStr) return 'evening';
  const m = timeStr.match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i);
  if (!m) return 'evening';
  let h = parseInt(m[1], 10);
  const ap = m[3].toUpperCase();
  if (ap === 'PM' && h !== 12) h += 12;
  if (ap === 'AM' && h === 12) h = 0;
  if (h < 12) return 'morning';
  if (h < 17) return 'afternoon';
  return 'evening';
}
const SLOT_META = {
  morning: { label: 'Morning', icon: Sun, color: 'text-amber-300 border-amber-500/40 bg-amber-500/10' },
  afternoon: { label: 'Afternoon', icon: Sunset, color: 'text-orange-300 border-orange-500/40 bg-orange-500/10' },
  evening: { label: 'Evening', icon: Moon, color: 'text-indigo-300 border-indigo-500/40 bg-indigo-500/10' },
};

const SORT_OPTIONS = [
  { value: 'date_asc', label: 'Date · Earliest first' },
  { value: 'date_desc', label: 'Date · Latest first' },
  { value: 'guests_desc', label: 'Party · Largest first' },
  { value: 'guests_asc', label: 'Party · Smallest first' },
  { value: 'created_desc', label: 'Booked · Newest first' },
  { value: 'created_asc', label: 'Booked · Oldest first' },
];

const today = () => new Date().toISOString().split('T')[0];

export default function AdminPage() {
  const [authed, setAuthed] = useState(false);
  const [pwd, setPwd] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);

  const [list, setList] = useState([]);
  const [stats, setStats] = useState({ total: 0, today: 0, upcoming: 0, guests: 0 });
  const [loading, setLoading] = useState(false);
  const [q, setQ] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('upcoming');
  const [slotFilter, setSlotFilter] = useState('all');
  const [sortKey, setSortKey] = useState('date_asc');
  const [selected, setSelected] = useState(null); // detail drawer
  const [editing, setEditing] = useState(false);  // edit mode in drawer
  const [showNew, setShowNew] = useState(false);  // manual reservation modal
  const [bulkIds, setBulkIds] = useState(new Set());
  const [tab, setTab] = useState('reservations'); // reservations | logins
  const [logins, setLogins] = useState([]);
  const [loginStats, setLoginStats] = useState({ total: 0, success: 0, failed: 0, last: null });
  const [printTarget, setPrintTarget] = useState(null);

  useEffect(() => {
    const k = typeof window !== 'undefined' ? sessionStorage.getItem('sukoon_admin_key') : null;
    if (k) { setAuthed(true); fetchData(k); }
  }, []);

  useEffect(() => {
    if (authed && tab === 'logins') fetchLogins();
  }, [authed, tab]);

  const adminKey = () => (typeof window !== 'undefined' ? sessionStorage.getItem('sukoon_admin_key') : null);
  const authHeaders = () => ({ 'Content-Type': 'application/json', 'x-admin-key': adminKey() || '' });

  async function fetchData(keyOverride) {
    setLoading(true);
    try {
      const res = await fetch('/api/reservations', { headers: { 'x-admin-key': keyOverride || adminKey() || '' } });
      if (res.status === 401) { sessionStorage.removeItem('sukoon_admin_key'); setAuthed(false); toast.error('Session expired'); return; }
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed');
      setList(data.reservations || []);
      setStats(data.stats || { total: 0, today: 0, upcoming: 0, guests: 0 });
    } catch (e) { toast.error(e.message); } finally { setLoading(false); }
  }

  async function login(e) {
    e.preventDefault(); setLoginLoading(true);
    try {
      const res = await fetch('/api/admin/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password: pwd }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Invalid password');
      sessionStorage.setItem('sukoon_admin_key', data.key);
      setAuthed(true); setPwd(''); toast.success('Welcome back.'); fetchData(data.key);
    } catch (e) { toast.error(e.message); } finally { setLoginLoading(false); }
  }

  function logout() { sessionStorage.removeItem('sukoon_admin_key'); setAuthed(false); setList([]); }

  async function fetchLogins() {
    try {
      const res = await fetch('/api/admin/logins', { headers: { 'x-admin-key': adminKey() || '' } });
      if (!res.ok) throw new Error((await res.json()).error || 'Failed');
      const data = await res.json();
      setLogins(data.logins || []);
      setLoginStats(data.stats || { total: 0, success: 0, failed: 0, last: null });
    } catch (e) { toast.error(e.message); }
  }

  function doPrint(r) {
    setPrintTarget(r);
    printReceipt();
  }

  async function patchReservation(id, body) {
    const res = await fetch(`/api/reservations/${id}`, { method: 'PATCH', headers: authHeaders(), body: JSON.stringify(body) });
    if (!res.ok) throw new Error((await res.json()).error || 'Failed');
  }

  async function updateStatus(id, status) {
    try { await patchReservation(id, { status }); toast.success(`Marked as ${status}`); fetchData(); if (selected?.id === id) setSelected({ ...selected, status }); }
    catch (e) { toast.error(e.message); }
  }

  async function saveEdit(updates) {
    if (!selected) return;
    try { await patchReservation(selected.id, updates); toast.success('Saved'); setEditing(false); setSelected({ ...selected, ...updates }); fetchData(); }
    catch (e) { toast.error(e.message); }
  }

  async function remove(id) {
    if (!confirm('Delete this reservation? This cannot be undone.')) return;
    try {
      const res = await fetch(`/api/reservations/${id}`, { method: 'DELETE', headers: authHeaders() });
      if (!res.ok) throw new Error((await res.json()).error || 'Failed');
      toast.success('Deleted'); setSelected(null); fetchData();
    } catch (e) { toast.error(e.message); }
  }

  async function createManual(body) {
    // public endpoint, but we still call it (admin's quick add)
    try {
      const res = await fetch('/api/reservations', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed');
      toast.success(`Booking added · ${data.ref}`); setShowNew(false); fetchData();
    } catch (e) { toast.error(e.message); }
  }

  // Bulk actions
  function toggleBulk(id) {
    const next = new Set(bulkIds);
    next.has(id) ? next.delete(id) : next.add(id);
    setBulkIds(next);
  }
  function selectAll(rows) {
    if (bulkIds.size === rows.length) setBulkIds(new Set());
    else setBulkIds(new Set(rows.map(r => r.id)));
  }
  async function bulkAction(kind) {
    if (bulkIds.size === 0) return;
    if (!confirm(`${kind === 'delete' ? 'Delete' : 'Cancel'} ${bulkIds.size} reservation(s)?`)) return;
    const ids = Array.from(bulkIds);
    try {
      await Promise.all(ids.map(id =>
        kind === 'delete'
          ? fetch(`/api/reservations/${id}`, { method: 'DELETE', headers: authHeaders() })
          : fetch(`/api/reservations/${id}`, { method: 'PATCH', headers: authHeaders(), body: JSON.stringify({ status: 'cancelled' }) })
      ));
      toast.success(`${ids.length} reservation(s) ${kind === 'delete' ? 'deleted' : 'cancelled'}`);
      setBulkIds(new Set()); fetchData();
    } catch (e) { toast.error(e.message); }
  }

  // CSV export
  function exportCsv(rows) {
    if (rows.length === 0) { toast.error('No rows to export'); return; }
    const headers = ['Ref', 'Name', 'Email', 'Phone', 'Guests', 'Date', 'Time', 'Status', 'Requests', 'Created At'];
    const esc = (v) => `"${String(v ?? '').replaceAll('"', '""')}"`;
    const csv = [
      headers.join(','),
      ...rows.map(r => [r.ref, r.name, r.email, r.phone, r.guests, r.date, r.time, r.status, r.requests, r.createdAt].map(esc).join(',')),
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `sukoon-reservations-${today()}.csv`; a.click();
    URL.revokeObjectURL(url);
    toast.success(`Exported ${rows.length} row(s)`);
  }

  // WhatsApp & Copy helpers
  function whatsappLink(r) {
    const phone = (r.phone || '').replace(/\D/g, '');
    const intl = phone.length === 10 ? `91${phone}` : phone;
    const msg = encodeURIComponent(`Hello ${r.name}, this is Sukoon Cafe — confirming your reservation for ${r.guests} guest(s) on ${r.date} at ${r.time}. Reference: ${r.ref}.`);
    return `https://wa.me/${intl}?text=${msg}`;
  }
  async function copyDetails(r) {
    const txt = `Sukoon Cafe Reservation\nRef: ${r.ref}\nGuest: ${r.name}\nEmail: ${r.email}\nPhone: ${r.phone}\nDate: ${r.date}\nTime: ${r.time}\nParty: ${r.guests}\nStatus: ${r.status}\nRequests: ${r.requests || '—'}`;
    try { await navigator.clipboard.writeText(txt); toast.success('Copied to clipboard'); }
    catch { toast.error('Copy failed'); }
  }

  // Filter + sort
  const filtered = useMemo(() => {
    const t = today();
    let rows = list.filter((r) => {
      if (statusFilter !== 'all' && r.status !== statusFilter) return false;
      if (dateFilter === 'today' && r.date !== t) return false;
      if (dateFilter === 'upcoming' && r.date < t) return false;
      if (dateFilter === 'past' && r.date >= t) return false;
      if (slotFilter !== 'all' && getSlotBucket(r.time) !== slotFilter) return false;
      if (q) {
        const term = q.toLowerCase();
        if (!(r.name?.toLowerCase().includes(term) || r.email?.toLowerCase().includes(term) || r.phone?.includes(term) || r.ref?.toLowerCase().includes(term) || r.requests?.toLowerCase().includes(term))) return false;
      }
      return true;
    });
    const cmp = {
      date_asc: (a,b) => (a.date+a.time).localeCompare(b.date+b.time),
      date_desc: (a,b) => (b.date+b.time).localeCompare(a.date+a.time),
      guests_desc: (a,b) => b.guests - a.guests,
      guests_asc: (a,b) => a.guests - b.guests,
      created_desc: (a,b) => (b.createdAt || '').localeCompare(a.createdAt || ''),
      created_asc: (a,b) => (a.createdAt || '').localeCompare(b.createdAt || ''),
    }[sortKey];
    return [...rows].sort(cmp);
  }, [list, q, statusFilter, dateFilter, slotFilter, sortKey]);

  if (!authed) {
    return (
      <div className="min-h-screen pt-24 pb-20 px-6 flex items-center justify-center">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md border border-gold/30 p-10 bg-black/30">
          <div className="text-center mb-8">
            <div className="w-14 h-14 mx-auto rounded-full border border-gold flex items-center justify-center text-gold mb-4"><Lock size={22} /></div>
            <div className="section-eyebrow mb-2">Concierge Console</div>
            <h1 className="font-serif text-3xl text-ivory">Sukoon <span className="italic text-gold">Admin</span></h1>
            <p className="text-ivory/55 text-sm mt-2">Sign in to manage reservations.</p>
          </div>
          <form onSubmit={login} className="space-y-6">
            <div>
              <label className="lux-label">Password</label>
              <input type="password" value={pwd} onChange={(e) => setPwd(e.target.value)} className="lux-input" placeholder="••••••••" autoFocus />
            </div>
            <button type="submit" disabled={loginLoading} className="btn-gold btn-gold-solid w-full disabled:opacity-50">
              {loginLoading ? 'Signing in…' : 'Enter'}
            </button>
          </form>
        </motion.div>
      </div>
    );
  }

  const allChecked = filtered.length > 0 && filtered.every(r => bulkIds.has(r.id));

  return (
    <div className="min-h-screen pt-28 pb-20 px-6">
      <Receipt reservation={printTarget} />
      <div className="max-w-[1400px] mx-auto">
        {/* Header */}
        <div className="flex items-end justify-between flex-wrap gap-4 mb-6">
          <div>
            <div className="section-eyebrow mb-2">Concierge Console</div>
            <h1 className="font-serif text-4xl md:text-5xl text-ivory">{tab === 'reservations' ? <>Reservations <span className="italic text-gold">Dashboard</span></> : <>Activity <span className="italic text-gold">Log</span></>}</h1>
          </div>
          <div className="flex gap-3 flex-wrap">
            {tab === 'reservations' && (
              <>
                <button onClick={() => setShowNew(true)} className="btn-gold btn-gold-solid !py-2.5 !px-4 text-[0.7rem] flex items-center gap-2">
                  <Plus size={14} /> New Booking
                </button>
                <button onClick={() => exportCsv(filtered)} className="btn-gold !py-2.5 !px-4 text-[0.7rem] flex items-center gap-2">
                  <Download size={14} /> Export CSV
                </button>
              </>
            )}
            <button onClick={() => tab === 'reservations' ? fetchData() : fetchLogins()} disabled={loading} className="btn-gold !py-2.5 !px-4 text-[0.7rem] disabled:opacity-50 flex items-center gap-2">
              <RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Refresh
            </button>
            <button onClick={logout} className="btn-gold !py-2.5 !px-4 text-[0.7rem] flex items-center gap-2">
              <LogOut size={14} /> Sign out
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 border-b border-gold/30 mb-8">
          <TabBtn active={tab === 'reservations'} onClick={() => setTab('reservations')} icon={<ClipboardList size={14} />} label="Reservations" />
          <TabBtn active={tab === 'logins'} onClick={() => setTab('logins')} icon={<History size={14} />} label="Activity Log" />
        </div>

        {tab === 'reservations' ? (
          <>
            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              <Stat icon={<ClipboardList />} label="Total" value={stats.total} />
              <Stat icon={<CalendarDays />} label="Today" value={stats.today} highlight />
              <Stat icon={<Crown />} label="Upcoming" value={stats.upcoming} />
              <Stat icon={<Users />} label="Guests Booked" value={stats.guests} />
            </div>

        {/* Filters */}
        <div className="border border-gold/25 p-5 mb-3 flex flex-col gap-4">
          <div className="flex flex-col lg:flex-row gap-4 items-stretch lg:items-center">
            <div className="flex items-center border-b border-gold/40 px-2 flex-1 min-w-[220px]">
              <Search size={16} className="text-gold/70" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, email, phone, ref or requests…" className="bg-transparent text-ivory placeholder-ivory/40 px-2 py-2 outline-none text-sm flex-1" />
            </div>
            <div className="flex items-center gap-2">
              <ArrowUpDown size={14} className="text-gold/70" />
              <select value={sortKey} onChange={(e) => setSortKey(e.target.value)} className="bg-midnight border border-gold/30 text-ivory text-xs tracking-[0.18em] uppercase px-3 py-2 outline-none">
                {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <span className="text-[0.6rem] tracking-[0.3em] uppercase text-gold/70 self-center mr-2">When:</span>
            {[{v: 'all', l: 'All'}, {v: 'today', l: 'Today'}, {v: 'upcoming', l: 'Upcoming'}, {v: 'past', l: 'Past'}].map(({v, l}) => (
              <Chip key={v} active={dateFilter === v} onClick={() => setDateFilter(v)}>{l}</Chip>
            ))}
            <span className="text-[0.6rem] tracking-[0.3em] uppercase text-gold/70 self-center ml-3 mr-2">Slot:</span>
            <Chip active={slotFilter === 'all'} onClick={() => setSlotFilter('all')}>All</Chip>
            {Object.entries(SLOT_META).map(([k, m]) => (
              <Chip key={k} active={slotFilter === k} onClick={() => setSlotFilter(k)}>{m.label}</Chip>
            ))}
          </div>

          <div className="flex flex-wrap gap-2">
            <span className="text-[0.6rem] tracking-[0.3em] uppercase text-gold/70 self-center mr-2">Status:</span>
            <Chip active={statusFilter === 'all'} onClick={() => setStatusFilter('all')}>All</Chip>
            {STATUSES.map(s => <Chip key={s.value} active={statusFilter === s.value} onClick={() => setStatusFilter(s.value)}>{s.label}</Chip>)}
          </div>
        </div>

        {/* Bulk action bar */}
        <AnimatePresence>
          {bulkIds.size > 0 && (
            <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="border border-gold bg-gold/10 px-5 py-3 mb-3 flex flex-wrap items-center justify-between gap-3">
              <span className="text-ivory text-sm"><span className="text-gold font-medium">{bulkIds.size}</span> selected</span>
              <div className="flex gap-2">
                <button onClick={() => bulkAction('cancel')} className="px-3 py-2 text-[0.65rem] tracking-[0.22em] uppercase border border-rose-400/50 text-rose-300 hover:bg-rose-500/10 flex items-center gap-2"><XCircle size={13} /> Cancel selected</button>
                <button onClick={() => bulkAction('delete')} className="px-3 py-2 text-[0.65rem] tracking-[0.22em] uppercase border border-rose-500/60 text-rose-400 hover:bg-rose-500/10 flex items-center gap-2"><Trash2 size={13} /> Delete selected</button>
                <button onClick={() => setBulkIds(new Set())} className="px-3 py-2 text-[0.65rem] tracking-[0.22em] uppercase border border-gold/30 text-ivory/70 hover:border-gold">Clear</button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Table */}
        <div className="border border-gold/25 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-black/40 text-gold uppercase tracking-[0.2em] text-[0.6rem]">
                <tr>
                  <th className="text-left px-3 py-4 w-10">
                    <input type="checkbox" checked={allChecked} onChange={() => selectAll(filtered)} className="accent-[#D4AF37] w-4 h-4 cursor-pointer" />
                  </th>
                  <th className="text-left px-3 py-4">Ref</th>
                  <th className="text-left px-3 py-4">Guest</th>
                  <th className="text-left px-3 py-4">Phone</th>
                  <th className="text-left px-3 py-4">When</th>
                  <th className="text-left px-3 py-4">Slot</th>
                  <th className="text-left px-3 py-4">Party</th>
                  <th className="text-left px-3 py-4">Requests</th>
                  <th className="text-left px-3 py-4">Status</th>
                  <th className="text-right px-3 py-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((r) => {
                  const st = STATUSES.find((s) => s.value === r.status) || STATUSES[0];
                  const slot = SLOT_META[getSlotBucket(r.time)];
                  const SlotIcon = slot.icon;
                  const checked = bulkIds.has(r.id);
                  return (
                    <tr key={r.id} className={`border-t border-gold/15 hover:bg-gold/5 cursor-pointer ${checked ? 'bg-gold/5' : ''}`} onClick={() => { setSelected(r); setEditing(false); }}>
                      <td className="px-3 py-4" onClick={(e) => e.stopPropagation()}>
                        <input type="checkbox" checked={checked} onChange={() => toggleBulk(r.id)} className="accent-[#D4AF37] w-4 h-4 cursor-pointer" />
                      </td>
                      <td className="px-3 py-4 font-mono text-gold text-xs whitespace-nowrap">{r.ref}</td>
                      <td className="px-3 py-4">
                        <div className="text-ivory font-serif text-base leading-tight">{r.name}</div>
                        <div className="text-ivory/45 text-xs">{r.email}</div>
                      </td>
                      <td className="px-3 py-4 text-ivory/85 text-xs whitespace-nowrap">{r.phone}</td>
                      <td className="px-3 py-4 text-ivory/85 whitespace-nowrap">
                        <div>{r.date}</div>
                        <div className="text-ivory/55 text-xs">{r.time}</div>
                      </td>
                      <td className="px-3 py-4">
                        <span className={`inline-flex items-center gap-1.5 px-2 py-1 text-[0.55rem] tracking-[0.22em] uppercase border ${slot.color}`}>
                          <SlotIcon size={11} /> {slot.label}
                        </span>
                      </td>
                      <td className="px-3 py-4 text-ivory">{r.guests}</td>
                      <td className="px-3 py-4 text-ivory/65 text-xs italic max-w-[200px] truncate" title={r.requests || ''}>
                        {r.requests || <span className="text-ivory/25">—</span>}
                      </td>
                      <td className="px-3 py-4">
                        <span className={`inline-block px-2.5 py-1 text-[0.6rem] tracking-[0.22em] uppercase border ${st.color}`}>{st.label}</span>
                      </td>
                      <td className="px-3 py-4 text-right" onClick={(e) => e.stopPropagation()}>
                        <div className="inline-flex gap-1.5">
                          <a href={whatsappLink(r)} target="_blank" rel="noopener noreferrer" title="WhatsApp" className="p-2 border border-gold/30 hover:border-emerald-400 text-emerald-400/80 hover:text-emerald-400"><MessageCircle size={14} /></a>
                          <button onClick={() => copyDetails(r)} title="Copy details" className="p-2 border border-gold/30 hover:border-gold text-ivory/70 hover:text-gold"><Copy size={14} /></button>
                          <button onClick={() => doPrint(r)} title="Print receipt" className="p-2 border border-gold/30 hover:border-gold text-ivory/70 hover:text-gold"><Printer size={14} /></button>
                          <button onClick={() => { setSelected(r); setEditing(true); }} title="Edit" className="p-2 border border-gold/30 hover:border-gold text-gold/80 hover:text-gold"><Pencil size={14} /></button>
                          {r.status !== 'seated' && r.status !== 'completed' && (
                            <button onClick={() => updateStatus(r.id, 'seated')} title="Mark seated" className="p-2 border border-gold/30 hover:border-emerald-400 text-emerald-400/70 hover:text-emerald-400"><CheckCircle size={14} /></button>
                          )}
                          {r.status !== 'cancelled' && (
                            <button onClick={() => updateStatus(r.id, 'cancelled')} title="Cancel" className="p-2 border border-gold/30 hover:border-rose-400 text-rose-400/70 hover:text-rose-400"><XCircle size={14} /></button>
                          )}
                          <button onClick={() => remove(r.id)} title="Delete" className="p-2 border border-gold/30 hover:border-rose-500 text-rose-500/70 hover:text-rose-500"><Trash2 size={14} /></button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {filtered.length === 0 && !loading && (
              <div className="text-center py-16 text-ivory/40 italic font-serif text-lg">No reservations match your filters.</div>
            )}
            {loading && filtered.length === 0 && (
              <div className="text-center py-16 text-ivory/40 italic font-serif">Loading…</div>
            )}
          </div>
        </div>
        </>
        ) : (
          <ActivityLog logins={logins} stats={loginStats} />
        )}
      </div>

      {/* Detail / Edit Drawer */}
      <AnimatePresence>
        {selected && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[80] bg-midnight/85 backdrop-blur-md flex items-center justify-center p-6 overflow-y-auto" onClick={() => { setSelected(null); setEditing(false); }}>
            <motion.div initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 20, opacity: 0 }} transition={{ duration: 0.4 }} className="bg-midnight border border-gold w-full max-w-lg p-8 my-8" onClick={(e) => e.stopPropagation()}>
              <div className="flex justify-between items-start mb-6">
                <div>
                  <div className="section-eyebrow mb-1">Reservation</div>
                  <div className="font-serif text-3xl text-ivory">{selected.name}</div>
                  <div className="text-gold font-mono text-sm mt-1">{selected.ref}</div>
                </div>
                <button onClick={() => { setSelected(null); setEditing(false); }} className="text-ivory/60 hover:text-gold"><XCircle size={24} /></button>
              </div>

              {!editing ? (
                <>
                  <div className="space-y-4 text-sm">
                    <Row icon={<CalendarDays size={14} />} label="When" value={`${selected.date} · ${selected.time}`} />
                    <Row icon={<Users size={14} />} label="Party" value={`${selected.guests} guest${selected.guests > 1 ? 's' : ''}`} />
                    <Row icon={<Mail size={14} />} label="Email" value={selected.email} />
                    <Row icon={<Phone size={14} />} label="Phone" value={selected.phone} />
                    {selected.requests && <Row icon={<MessageSquare size={14} />} label="Requests" value={selected.requests} multi />}
                  </div>

                  <div className="mt-6 flex flex-wrap gap-2">
                    <a href={whatsappLink(selected)} target="_blank" rel="noopener noreferrer" className="px-3 py-2 text-[0.65rem] tracking-[0.22em] uppercase border border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/10 flex items-center gap-2"><MessageCircle size={13} /> WhatsApp</a>
                    <button onClick={() => copyDetails(selected)} className="px-3 py-2 text-[0.65rem] tracking-[0.22em] uppercase border border-gold/30 text-ivory/80 hover:border-gold flex items-center gap-2"><Copy size={13} /> Copy</button>
                    <button onClick={() => doPrint(selected)} className="px-3 py-2 text-[0.65rem] tracking-[0.22em] uppercase border border-gold/40 text-gold hover:bg-gold/10 flex items-center gap-2"><Printer size={13} /> Print receipt</button>
                    <button onClick={() => setEditing(true)} className="px-3 py-2 text-[0.65rem] tracking-[0.22em] uppercase border border-gold/40 text-gold hover:bg-gold/10 flex items-center gap-2"><Pencil size={13} /> Edit</button>
                  </div>

                  <div className="mt-7 pt-6 border-t border-gold/30">
                    <div className="section-eyebrow mb-3">Update Status</div>
                    <div className="flex flex-wrap gap-2">
                      {STATUSES.map((s) => (
                        <button key={s.value} onClick={() => updateStatus(selected.id, s.value)} className={`px-3 py-2 text-[0.65rem] tracking-[0.22em] uppercase border transition ${selected.status === s.value ? `${s.color} border-current` : 'border-gold/30 text-ivory/70 hover:border-gold'}`}>{s.label}</button>
                      ))}
                    </div>
                  </div>

                  <div className="mt-6 flex justify-end">
                    <button onClick={() => remove(selected.id)} className="text-rose-400 text-xs tracking-[0.22em] uppercase border border-rose-500/40 px-4 py-2 hover:bg-rose-500/10 flex items-center gap-2"><Trash2 size={13} /> Delete</button>
                  </div>
                </>
              ) : (
                <ReservationForm initial={selected} onCancel={() => setEditing(false)} onSubmit={saveEdit} submitLabel="Save changes" />
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* New Booking Modal */}
      <AnimatePresence>
        {showNew && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[80] bg-midnight/85 backdrop-blur-md flex items-center justify-center p-6 overflow-y-auto" onClick={() => setShowNew(false)}>
            <motion.div initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 20, opacity: 0 }} transition={{ duration: 0.4 }} className="bg-midnight border border-gold w-full max-w-lg p-8 my-8" onClick={(e) => e.stopPropagation()}>
              <div className="flex justify-between items-start mb-6">
                <div>
                  <div className="section-eyebrow mb-1">Walk-in / Phone Booking</div>
                  <div className="font-serif text-3xl text-ivory">New <span className="italic text-gold">Reservation</span></div>
                </div>
                <button onClick={() => setShowNew(false)} className="text-ivory/60 hover:text-gold"><XCircle size={24} /></button>
              </div>
              <ReservationForm onCancel={() => setShowNew(false)} onSubmit={createManual} submitLabel="Create booking" />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Chip({ active, onClick, children }) {
  return (
    <button onClick={onClick} className={`px-3 py-2 text-[0.65rem] tracking-[0.2em] uppercase border transition ${active ? 'bg-gold text-midnight border-gold' : 'border-gold/30 text-ivory/70 hover:border-gold'}`}>{children}</button>
  );
}

function TabBtn({ active, onClick, icon, label }) {
  return (
    <button onClick={onClick} className={`px-5 py-3 text-[0.7rem] tracking-[0.22em] uppercase flex items-center gap-2 border-b-2 -mb-px transition ${active ? 'border-gold text-gold' : 'border-transparent text-ivory/55 hover:text-ivory'}`}>
      {icon}{label}
    </button>
  );
}

function ActivityLog({ logins, stats }) {
  function fmt(ts) {
    if (!ts) return '—';
    try { return new Date(ts).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }); }
    catch { return ts; }
  }
  function relTime(ts) {
    if (!ts) return '';
    const d = new Date(ts).getTime();
    const diff = Date.now() - d;
    const m = Math.floor(diff / 60000);
    if (m < 1) return 'just now';
    if (m < 60) return `${m}m ago`;
    const h = Math.floor(m / 60);
    if (h < 24) return `${h}h ago`;
    const days = Math.floor(h / 24);
    return `${days}d ago`;
  }
  function shortUA(ua) {
    if (!ua) return 'unknown';
    const m = ua.match(/(Chrome|Safari|Firefox|Edg|OPR|Mobile)[/\s]?(\d+)?/);
    const os = ua.match(/(Windows|Mac|Linux|Android|iPhone|iPad)/);
    return `${m ? m[1] + (m[2] ? ' ' + m[2] : '') : 'Browser'} · ${os ? os[1] : 'Unknown OS'}`;
  }

  return (
    <>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <Stat icon={<History />} label="Total attempts" value={stats.total} />
        <Stat icon={<ShieldCheck />} label="Successful" value={stats.success} highlight />
        <Stat icon={<ShieldAlert />} label="Failed" value={stats.failed} />
        <Stat icon={<History />} label="Last attempt" value={stats.last ? relTime(stats.last) : '—'} />
      </div>

      <div className="border border-gold/25 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-black/40 text-gold uppercase tracking-[0.2em] text-[0.6rem]">
              <tr>
                <th className="text-left px-4 py-4">When</th>
                <th className="text-left px-4 py-4">Result</th>
                <th className="text-left px-4 py-4">IP Address</th>
                <th className="text-left px-4 py-4">Device</th>
                <th className="text-left px-4 py-4 hidden lg:table-cell">User Agent</th>
              </tr>
            </thead>
            <tbody>
              {logins.map((l) => (
                <tr key={l.id} className="border-t border-gold/15 hover:bg-gold/5">
                  <td className="px-4 py-4 whitespace-nowrap">
                    <div className="text-ivory/85">{fmt(l.timestamp)}</div>
                    <div className="text-ivory/45 text-xs">{relTime(l.timestamp)}</div>
                  </td>
                  <td className="px-4 py-4">
                    {l.success ? (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[0.6rem] tracking-[0.22em] uppercase border border-emerald-500/40 bg-emerald-500/10 text-emerald-300"><ShieldCheck size={12} /> Success</span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[0.6rem] tracking-[0.22em] uppercase border border-rose-500/40 bg-rose-500/10 text-rose-300"><ShieldAlert size={12} /> Failed</span>
                    )}
                  </td>
                  <td className="px-4 py-4 font-mono text-gold/90 text-xs">{l.ip}</td>
                  <td className="px-4 py-4 text-ivory/80 text-xs">{shortUA(l.userAgent)}</td>
                  <td className="px-4 py-4 text-ivory/45 text-xs italic max-w-[360px] truncate hidden lg:table-cell" title={l.userAgent}>{l.userAgent}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {logins.length === 0 && (
            <div className="text-center py-16 text-ivory/40 italic font-serif text-lg">No login activity yet.</div>
          )}
        </div>
      </div>

      <p className="text-ivory/40 text-xs italic mt-4">Showing the last 100 sign-in attempts. Failed attempts are kept to help spot suspicious activity.</p>
    </>
  );
}

function Stat({ icon, label, value, highlight }) {
  return (
    <div className={`border p-5 ${highlight ? 'border-gold bg-gold/5' : 'border-gold/25'}`}>
      <div className="flex items-center justify-between mb-3 text-gold">{icon}</div>
      <div className="font-serif text-4xl text-ivory">{value}</div>
      <div className="text-[0.65rem] tracking-[0.3em] uppercase text-ivory/50 mt-1">{label}</div>
    </div>
  );
}

function Row({ icon, label, value, multi }) {
  return (
    <div className={multi ? '' : 'flex items-center gap-3'}>
      <div className={`flex items-center gap-2 text-[0.65rem] tracking-[0.28em] uppercase text-gold ${multi ? 'mb-1' : 'min-w-[110px]'}`}>{icon}{label}</div>
      <div className={`text-ivory/85 ${multi ? 'italic font-serif' : ''}`}>{value}</div>
    </div>
  );
}

function ReservationForm({ initial, onCancel, onSubmit, submitLabel }) {
  const t = today();
  const [form, setForm] = useState({
    name: initial?.name || '',
    email: initial?.email || '',
    phone: initial?.phone || '',
    guests: initial?.guests || 2,
    date: initial?.date || t,
    time: initial?.time || '07:30 PM',
    requests: initial?.requests || '',
    status: initial?.status || 'confirmed',
  });
  const [submitting, setSubmitting] = useState(false);
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  async function submit(e) {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.phone.trim() || !form.date || !form.time || !form.guests) {
      toast.error('Please fill in all required fields'); return;
    }
    setSubmitting(true);
    try { await onSubmit(form); } finally { setSubmitting(false); }
  }

  return (
    <form onSubmit={submit} className="grid grid-cols-2 gap-5">
      <div className="col-span-2"><label className="lux-label">Full Name *</label><input className="lux-input" value={form.name} onChange={(e) => set('name', e.target.value)} /></div>
      <div><label className="lux-label">Email *</label><input className="lux-input" type="email" value={form.email} onChange={(e) => set('email', e.target.value)} /></div>
      <div><label className="lux-label">Phone *</label><input className="lux-input" value={form.phone} onChange={(e) => set('phone', e.target.value)} /></div>
      <div><label className="lux-label">Guests *</label><input className="lux-input" type="number" min={1} max={50} value={form.guests} onChange={(e) => set('guests', parseInt(e.target.value || '0', 10))} /></div>
      <div><label className="lux-label">Date *</label><input className="lux-input" type="date" value={form.date} onChange={(e) => set('date', e.target.value)} /></div>
      <div className="col-span-2"><label className="lux-label">Time *</label>
        <select className="lux-input bg-midnight" value={form.time} onChange={(e) => set('time', e.target.value)}>
          {TIME_SLOTS.map(t => <option key={t} value={t}>{t}</option>)}
        </select>
      </div>
      {initial && (
        <div className="col-span-2"><label className="lux-label">Status</label>
          <select className="lux-input bg-midnight" value={form.status} onChange={(e) => set('status', e.target.value)}>
            {STATUSES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
        </div>
      )}
      <div className="col-span-2"><label className="lux-label">Special Requests</label><textarea rows={3} className="lux-input resize-none" value={form.requests} onChange={(e) => set('requests', e.target.value)} /></div>
      <div className="col-span-2 flex justify-end gap-3 mt-2">
        <button type="button" onClick={onCancel} className="px-4 py-2 text-[0.7rem] tracking-[0.22em] uppercase border border-gold/30 text-ivory/70 hover:border-gold">Cancel</button>
        <button type="submit" disabled={submitting} className="btn-gold btn-gold-solid !py-2 !px-5 text-[0.7rem] disabled:opacity-50">{submitting ? 'Saving…' : submitLabel}</button>
      </div>
    </form>
  );
}
