'use client';
import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Lock, LogOut, Search, RefreshCw, Trash2, CheckCircle, XCircle, Users, CalendarDays, ClipboardList, Crown, Mail, Phone, MessageSquare } from 'lucide-react';
import { toast } from 'sonner';

const STATUSES = [
  { value: 'confirmed', label: 'Confirmed', color: 'text-emerald-400 border-emerald-500/40 bg-emerald-500/10' },
  { value: 'seated', label: 'Seated', color: 'text-sky-400 border-sky-500/40 bg-sky-500/10' },
  { value: 'completed', label: 'Completed', color: 'text-violet-400 border-violet-500/40 bg-violet-500/10' },
  { value: 'cancelled', label: 'Cancelled', color: 'text-rose-400 border-rose-500/40 bg-rose-500/10' },
];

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
  const [selected, setSelected] = useState(null);

  // Load token from sessionStorage on mount
  useEffect(() => {
    const k = typeof window !== 'undefined' ? sessionStorage.getItem('sukoon_admin_key') : null;
    if (k) {
      setAuthed(true);
      fetchData(k);
    }
  }, []);

  const adminKey = () => (typeof window !== 'undefined' ? sessionStorage.getItem('sukoon_admin_key') : null);

  async function fetchData(keyOverride) {
    setLoading(true);
    try {
      const res = await fetch('/api/reservations', { headers: { 'x-admin-key': keyOverride || adminKey() || '' } });
      if (res.status === 401) {
        sessionStorage.removeItem('sukoon_admin_key');
        setAuthed(false);
        toast.error('Session expired');
        return;
      }
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed');
      setList(data.reservations || []);
      setStats(data.stats || { total: 0, today: 0, upcoming: 0, guests: 0 });
    } catch (e) {
      toast.error(e.message);
    } finally {
      setLoading(false);
    }
  }

  async function login(e) {
    e.preventDefault();
    setLoginLoading(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: pwd }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Invalid password');
      sessionStorage.setItem('sukoon_admin_key', data.key);
      setAuthed(true);
      setPwd('');
      toast.success('Welcome back.');
      fetchData(data.key);
    } catch (e) {
      toast.error(e.message);
    } finally {
      setLoginLoading(false);
    }
  }

  function logout() {
    sessionStorage.removeItem('sukoon_admin_key');
    setAuthed(false);
    setList([]);
  }

  async function updateStatus(id, status) {
    try {
      const res = await fetch(`/api/reservations/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', 'x-admin-key': adminKey() || '' },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error((await res.json()).error || 'Failed');
      toast.success(`Marked as ${status}`);
      fetchData();
      if (selected?.id === id) setSelected({ ...selected, status });
    } catch (e) { toast.error(e.message); }
  }

  async function remove(id) {
    if (!confirm('Delete this reservation? This cannot be undone.')) return;
    try {
      const res = await fetch(`/api/reservations/${id}`, {
        method: 'DELETE',
        headers: { 'x-admin-key': adminKey() || '' },
      });
      if (!res.ok) throw new Error((await res.json()).error || 'Failed');
      toast.success('Deleted');
      setSelected(null);
      fetchData();
    } catch (e) { toast.error(e.message); }
  }

  const today = new Date().toISOString().split('T')[0];
  const filtered = useMemo(() => {
    return list.filter((r) => {
      if (statusFilter !== 'all' && r.status !== statusFilter) return false;
      if (dateFilter === 'today' && r.date !== today) return false;
      if (dateFilter === 'upcoming' && r.date < today) return false;
      if (dateFilter === 'past' && r.date >= today) return false;
      if (q) {
        const t = q.toLowerCase();
        if (!(r.name?.toLowerCase().includes(t) || r.email?.toLowerCase().includes(t) || r.phone?.includes(t) || r.ref?.toLowerCase().includes(t))) return false;
      }
      return true;
    });
  }, [list, q, statusFilter, dateFilter, today]);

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
              <input
                type="password"
                value={pwd}
                onChange={(e) => setPwd(e.target.value)}
                className="lux-input"
                placeholder="••••••••"
                autoFocus
              />
            </div>
            <button type="submit" disabled={loginLoading} className="btn-gold btn-gold-solid w-full disabled:opacity-50">
              {loginLoading ? 'Signing in…' : 'Enter'}
            </button>
          </form>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-28 pb-20 px-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-end justify-between flex-wrap gap-4 mb-10">
          <div>
            <div className="section-eyebrow mb-2">Concierge Console</div>
            <h1 className="font-serif text-4xl md:text-5xl text-ivory">Reservations <span className="italic text-gold">Dashboard</span></h1>
          </div>
          <div className="flex gap-3">
            <button onClick={() => fetchData()} disabled={loading} className="btn-gold !py-2.5 !px-4 text-[0.7rem] disabled:opacity-50 flex items-center gap-2">
              <RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Refresh
            </button>
            <button onClick={logout} className="btn-gold !py-2.5 !px-4 text-[0.7rem] flex items-center gap-2">
              <LogOut size={14} /> Sign out
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
          <Stat icon={<ClipboardList />} label="Total" value={stats.total} />
          <Stat icon={<CalendarDays />} label="Today" value={stats.today} highlight />
          <Stat icon={<Crown />} label="Upcoming" value={stats.upcoming} />
          <Stat icon={<Users />} label="Guests Booked" value={stats.guests} />
        </div>

        {/* Controls */}
        <div className="border border-gold/25 p-5 mb-6 flex flex-col lg:flex-row gap-4 items-stretch lg:items-center">
          <div className="flex items-center border-b border-gold/40 px-2 flex-1 min-w-[220px]">
            <Search size={16} className="text-gold/70" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, email, phone or ref…" className="bg-transparent text-ivory placeholder-ivory/40 px-2 py-2 outline-none text-sm flex-1" />
          </div>
          <div className="flex flex-wrap gap-2">
            {[{v: 'all', l: 'All Time'}, {v: 'today', l: 'Today'}, {v: 'upcoming', l: 'Upcoming'}, {v: 'past', l: 'Past'}].map(({v, l}) => (
              <button key={v} onClick={() => setDateFilter(v)} className={`px-3 py-2 text-[0.65rem] tracking-[0.2em] uppercase border transition ${dateFilter === v ? 'bg-gold text-midnight border-gold' : 'border-gold/30 text-ivory/70 hover:border-gold'}`}>{l}</button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            {[{v: 'all', l: 'All Status'}, ...STATUSES.map(s => ({v: s.value, l: s.label}))].map(({v, l}) => (
              <button key={v} onClick={() => setStatusFilter(v)} className={`px-3 py-2 text-[0.65rem] tracking-[0.2em] uppercase border transition ${statusFilter === v ? 'bg-gold text-midnight border-gold' : 'border-gold/30 text-ivory/70 hover:border-gold'}`}>{l}</button>
            ))}
          </div>
        </div>

        {/* Table */}
        <div className="border border-gold/25 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-black/40 text-gold uppercase tracking-[0.2em] text-[0.6rem]">
                <tr>
                  <th className="text-left px-4 py-4">Ref</th>
                  <th className="text-left px-4 py-4">Guest</th>
                  <th className="text-left px-4 py-4">When</th>
                  <th className="text-left px-4 py-4">Party</th>
                  <th className="text-left px-4 py-4">Status</th>
                  <th className="text-right px-4 py-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((r) => {
                  const st = STATUSES.find((s) => s.value === r.status) || STATUSES[0];
                  return (
                    <tr key={r.id} className="border-t border-gold/15 hover:bg-gold/5 cursor-pointer" onClick={() => setSelected(r)}>
                      <td className="px-4 py-4 font-mono text-gold text-xs">{r.ref}</td>
                      <td className="px-4 py-4">
                        <div className="text-ivory font-serif text-base">{r.name}</div>
                        <div className="text-ivory/45 text-xs">{r.email}</div>
                      </td>
                      <td className="px-4 py-4 text-ivory/85">
                        <div>{r.date}</div>
                        <div className="text-ivory/55 text-xs">{r.time}</div>
                      </td>
                      <td className="px-4 py-4 text-ivory">{r.guests}</td>
                      <td className="px-4 py-4">
                        <span className={`inline-block px-2.5 py-1 text-[0.6rem] tracking-[0.22em] uppercase border ${st.color}`}>{st.label}</span>
                      </td>
                      <td className="px-4 py-4 text-right">
                        <div className="inline-flex gap-1.5" onClick={(e) => e.stopPropagation()}>
                          {r.status !== 'seated' && r.status !== 'completed' && (
                            <button onClick={() => updateStatus(r.id, 'seated')} title="Mark seated" className="p-2 border border-gold/30 hover:border-gold text-gold/80 hover:text-gold"><CheckCircle size={14} /></button>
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
      </div>

      {/* Detail Drawer */}
      <AnimatePresence>
        {selected && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[80] bg-midnight/85 backdrop-blur-md flex items-center justify-center p-6" onClick={() => setSelected(null)}>
            <motion.div
              initial={{ y: 30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 20, opacity: 0 }}
              transition={{ duration: 0.4 }}
              className="bg-midnight border border-gold w-full max-w-lg p-8"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-between items-start mb-6">
                <div>
                  <div className="section-eyebrow mb-1">Reservation</div>
                  <div className="font-serif text-3xl text-ivory">{selected.name}</div>
                  <div className="text-gold font-mono text-sm mt-1">{selected.ref}</div>
                </div>
                <button onClick={() => setSelected(null)} className="text-ivory/60 hover:text-gold"><XCircle size={24} /></button>
              </div>

              <div className="space-y-4 text-sm">
                <Row icon={<CalendarDays size={14} />} label="When" value={`${selected.date} · ${selected.time}`} />
                <Row icon={<Users size={14} />} label="Party" value={`${selected.guests} guest${selected.guests > 1 ? 's' : ''}`} />
                <Row icon={<Mail size={14} />} label="Email" value={selected.email} />
                <Row icon={<Phone size={14} />} label="Phone" value={selected.phone} />
                {selected.requests && <Row icon={<MessageSquare size={14} />} label="Requests" value={selected.requests} multi />}
              </div>

              <div className="mt-7 pt-6 border-t border-gold/30">
                <div className="section-eyebrow mb-3">Update Status</div>
                <div className="flex flex-wrap gap-2">
                  {STATUSES.map((s) => (
                    <button
                      key={s.value}
                      onClick={() => updateStatus(selected.id, s.value)}
                      className={`px-3 py-2 text-[0.65rem] tracking-[0.22em] uppercase border transition ${selected.status === s.value ? `${s.color} border-current` : 'border-gold/30 text-ivory/70 hover:border-gold'}`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-6 flex justify-end">
                <button onClick={() => remove(selected.id)} className="text-rose-400 text-xs tracking-[0.22em] uppercase border border-rose-500/40 px-4 py-2 hover:bg-rose-500/10 flex items-center gap-2">
                  <Trash2 size={13} /> Delete
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Stat({ icon, label, value, highlight }) {
  return (
    <div className={`border p-5 ${highlight ? 'border-gold bg-gold/5' : 'border-gold/25'}`}>
      <div className="flex items-center justify-between mb-3 text-gold">
        {icon}
      </div>
      <div className="font-serif text-4xl text-ivory">{value}</div>
      <div className="text-[0.65rem] tracking-[0.3em] uppercase text-ivory/50 mt-1">{label}</div>
    </div>
  );
}

function Row({ icon, label, value, multi }) {
  return (
    <div className={multi ? '' : 'flex items-center gap-3'}>
      <div className={`flex items-center gap-2 text-[0.65rem] tracking-[0.28em] uppercase text-gold ${multi ? 'mb-1' : 'min-w-[110px]'}`}>
        {icon}{label}
      </div>
      <div className={`text-ivory/85 ${multi ? 'italic font-serif' : ''}`}>{value}</div>
    </div>
  );
}
