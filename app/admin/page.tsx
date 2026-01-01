'use client';

import { useEffect, useState, useCallback, useMemo } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { 
  Loader2, RefreshCw, Search, 
  Eye, Ear, Activity, Users, 
  LockKeyhole, LogOut, KeyRound, Trash2 
} from 'lucide-react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';

const ADMIN_PASSWORD = "123"; 

// --- TIPE DATA ---
interface StudentData {
  id: string;
  full_name: string;
  grade_level: string;
  current_learning_style: 'VISUAL' | 'AUDITORI' | 'KINESTETIK';
  last_assessment_date: string;
}

export default function AdminPage() {
  // State Login
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [passwordInput, setPasswordInput] = useState("");
  const [loginError, setLoginError] = useState(false);

  // State Dashboard
  const [students, setStudents] = useState<StudentData[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState<'ALL' | 'VISUAL' | 'AUDITORI' | 'KINESTETIK'>('ALL');
  
  // State Loading Hapus
  const [isDeleting, setIsDeleting] = useState<string | null>(null);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordInput === ADMIN_PASSWORD) {
      setIsAuthenticated(true);
      setLoginError(false);
    } else {
      setLoginError(true);
      setTimeout(() => setLoginError(false), 500);
    }
  };

  // [FIX] Gunakan useCallback agar tidak looping
  const fetchStudents = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('students')
      .select('*')
      .order('last_assessment_date', { ascending: false });

    if (error) {
      alert("Gagal mengambil data: " + error.message);
    } else {
      setStudents(data as StudentData[]);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      fetchStudents();
    }
  }, [isAuthenticated, fetchStudents]);

  const handleDelete = async (id: string, name: string) => {
    const confirm = window.confirm(`Hapus data ${name}?`);
    if (!confirm) return;

    setIsDeleting(id);
    try {
      await supabase.from('assessment_history').delete().eq('student_id', id);
      const { error } = await supabase.from('students').delete().eq('id', id);

      if (error) throw error;
      setStudents((prev) => prev.filter((s) => s.id !== id));
      
    } catch (err: unknown) { // [FIX] Ganti 'any' dengan 'unknown'
      let message = "Gagal menghapus";
      if (err instanceof Error) message = err.message;
      alert(message);
    } finally {
      setIsDeleting(null);
    }
  };

  // [FIX CRITICAL] Gunakan useMemo untuk filter (Solusi Error Infinite Loop)
  const filteredStudents = useMemo(() => {
    let result = students;

    if (search) {
      const lowerSearch = search.toLowerCase();
      result = result.filter(s => 
        (s.full_name?.toLowerCase() || "").includes(lowerSearch) || 
        (s.grade_level?.toLowerCase() || "").includes(lowerSearch)
      );
    }

    if (filterType !== 'ALL') {
      result = result.filter(s => s.current_learning_style === filterType);
    }

    return result;
  }, [students, search, filterType]);

  const stats = useMemo(() => ({
    total: students.length,
    visual: students.filter(s => s.current_learning_style === 'VISUAL').length,
    auditori: students.filter(s => s.current_learning_style === 'AUDITORI').length,
    kinestetik: students.filter(s => s.current_learning_style === 'KINESTETIK').length,
  }), [students]);

  const formatDate = (dateString: string) => {
    if (!dateString) return "-";
    return new Date(dateString).toLocaleDateString('id-ID', {
      day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'
    });
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-slate-800 p-8 rounded-2xl shadow-2xl border border-slate-700 w-full max-w-md">
          <div className="text-center mb-8">
            <div className="inline-block p-4 bg-indigo-500/20 rounded-full mb-4"><LockKeyhole size={32} className="text-indigo-400" /></div>
            <h1 className="text-2xl font-bold text-white">Akses Guru</h1>
          </div>
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="relative">
              <KeyRound className="absolute left-3 top-3.5 text-slate-500" size={18} />
              <input type="password" value={passwordInput} onChange={(e) => setPasswordInput(e.target.value)} placeholder="Password..." className={`w-full bg-slate-900 border ${loginError ? 'border-red-500' : 'border-slate-700'} rounded-xl py-3 pl-10 pr-4 text-white outline-none`} autoFocus />
            </div>
            <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3 rounded-xl transition">Masuk</button>
            <Link href="/" className="block text-center text-slate-500 text-sm hover:text-white mt-4">&larr; Kembali</Link>
          </form>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800 relative overflow-hidden">
      <div className="max-w-7xl mx-auto p-6 relative z-10">
        <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
          <div><h1 className="text-3xl font-bold text-slate-800 flex items-center gap-2"><Users className="text-indigo-600" /> Data Siswa</h1></div>
          <div className="flex gap-3">
             <button onClick={() => setIsAuthenticated(false)} className="flex items-center gap-2 px-4 py-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 font-bold"><LogOut size={16} /> Keluar</button>
             <button onClick={fetchStudents} className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-bold"><RefreshCw size={16} /> Refresh</button>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <StatCard label="Total" count={stats.total} icon={<Users size={20} />} color="bg-white text-slate-700" />
            <StatCard label="Visual" count={stats.visual} icon={<Eye size={20} />} color="bg-blue-100 text-blue-700" />
            <StatCard label="Auditori" count={stats.auditori} icon={<Ear size={20} />} color="bg-green-100 text-green-700" />
            <StatCard label="Kinestetik" count={stats.kinestetik} icon={<Activity size={20} />} color="bg-orange-100 text-orange-700" />
        </div>

        <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 mb-8 flex flex-col md:flex-row gap-4 justify-between items-center">
            <div className="relative w-full md:w-1/3">
                <Search className="absolute left-3 top-3 text-slate-400 w-5 h-5" />
                <input type="text" placeholder="Cari nama..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none" />
            </div>
            <div className="flex gap-2 overflow-x-auto">
                {(['ALL', 'VISUAL', 'AUDITORI', 'KINESTETIK'] as const).map((type) => (
                    <button key={type} onClick={() => setFilterType(type)} className={`px-4 py-2 rounded-lg text-xs font-bold transition ${filterType === type ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-500'}`}>{type === 'ALL' ? 'Semua' : type}</button>
                ))}
            </div>
        </div>

        {loading ? <div className="text-center py-20"><Loader2 className="animate-spin mx-auto" /></div> : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                <AnimatePresence>
                    {filteredStudents.map((student) => (
                        <StudentCard key={student.id} data={student} formatDate={formatDate} onDelete={handleDelete} isDeleting={isDeleting === student.id} />
                    ))}
                </AnimatePresence>
            </div>
        )}
      </div>
    </div>
  );
}

function StatCard({ label, count, icon, color }: any) {
    return <div className={`p-4 rounded-xl border flex items-center gap-3 shadow-sm ${color} border-slate-200`}><div className="p-2 bg-white/50 rounded-full">{icon}</div><div><p className="text-[10px] font-bold uppercase opacity-70">{label}</p><p className="text-xl font-black">{count}</p></div></div>
}

function StudentCard({ data, formatDate, onDelete, isDeleting }: any) {
    const badgeColor = data.current_learning_style === 'VISUAL' ? 'bg-blue-100 text-blue-700' : data.current_learning_style === 'AUDITORI' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700';
    return (
        <motion.div layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="bg-white p-5 rounded-xl shadow-sm border border-slate-200 hover:shadow-md transition group">
            <div className="flex justify-between items-start mb-2">
                <div><h3 className="font-bold text-slate-800">{data.full_name}</h3><p className="text-xs text-slate-500 mt-1">Kelas: {data.grade_level || "-"}</p></div>
                <button onClick={() => onDelete(data.id, data.full_name)} disabled={isDeleting} className="p-2 bg-red-50 text-red-500 rounded-lg hover:bg-red-500 hover:text-white transition">{isDeleting ? <Loader2 size={16} className="animate-spin" /> : <Trash2 size={16} />}</button>
            </div>
            <div className="flex justify-between items-center pt-3 border-t border-slate-100 mt-2">
                <span className={`px-2 py-1 rounded text-[10px] font-bold ${badgeColor}`}>{data.current_learning_style}</span>
                <span className="text-[10px] text-slate-400">{formatDate(data.last_assessment_date)}</span>
            </div>
        </motion.div>
    )
}