'use client';

import { useEffect, useState, useMemo } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { 
  ArrowRight, Loader2, RefreshCw, 
  Lightbulb, ArrowLeft, BrainCircuit, LockKeyhole, Quote
} from 'lucide-react';
import Link from 'next/link';

// [BARU] Import Data dari file sebelah
import { RESULT_CONTENT } from '@/lib/resultContent';

// --- TIPE DATA ---
interface Question {
  id: number;
  category: string;
  question_text: string;
}

interface UserAnswer {
  questionId: number;
  category: string;
  isYes: boolean;
}

interface ResultData {
  style: string;
  scores: {
    VISUAL: number;
    AUDITORI: number;
    KINESTETIK: number;
  };
}

type AppStatus = 'intro' | 'playing' | 'calculating' | 'result';

function shuffleArray<T>(array: T[]): T[] {
  const newArr = [...array];
  for (let i = newArr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArr[i], newArr[j]] = [newArr[j], newArr[i]];
  }
  return newArr;
}

export default function Home() {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [userAnswers, setUserAnswers] = useState<UserAnswer[]>([]);
  const [currentPage, setCurrentPage] = useState(0);
  const ITEMS_PER_PAGE = 5;

  const [studentName, setStudentName] = useState('');
  const [studentClass, setStudentClass] = useState('');
  
  const [status, setStatus] = useState<AppStatus>('intro');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ResultData | null>(null);

  useEffect(() => {
    const fetchInitialData = async () => {
      const { data, error } = await supabase.from('questions').select('*');
      if (data) {
        const allQ = data as unknown as Question[];
        const visual = shuffleArray(allQ.filter(q => q.category === 'VISUAL')).slice(0, 10);
        const auditory = shuffleArray(allQ.filter(q => q.category === 'AUDITORI')).slice(0, 10);
        const kinest = shuffleArray(allQ.filter(q => q.category === 'KINESTETIK')).slice(0, 10);
        setQuestions(shuffleArray([...visual, ...auditory, ...kinest]));
      } else if (error) {
        console.error(error);
      }
    };
    fetchInitialData();
  }, []);

  const currentQuestions = useMemo(() => {
    const start = currentPage * ITEMS_PER_PAGE;
    return questions.slice(start, start + ITEMS_PER_PAGE);
  }, [currentPage, questions]);

  const isPageComplete = useMemo(() => {
    return currentQuestions.every(q => userAnswers.some(a => a.questionId === q.id));
  }, [currentQuestions, userAnswers]);

  const startTest = () => setStatus('playing');

  const handleAnswer = (questionId: number, category: string, isYes: boolean) => {
    setUserAnswers(prev => {
      const filtered = prev.filter(a => a.questionId !== questionId);
      return [...filtered, { questionId, category, isYes }];
    });
  };

  const getAnswerValue = (questionId: number) => {
    const found = userAnswers.find(a => a.questionId === questionId);
    return found ? found.isYes : null;
  };

  const handleNextPage = () => {
    const totalPages = Math.ceil(questions.length / ITEMS_PER_PAGE);
    if (currentPage < totalPages - 1) {
      setCurrentPage(prev => prev + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      finishTest();
    }
  };

  const finishTest = async () => {
    setStatus('calculating');
    try {
      const response = await fetch('/api/calculate-score', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answers: userAnswers }),
      });

      if (!response.ok) throw new Error(`Server Error: ${response.status}`);

      const apiResult = (await response.json()) as ResultData;
      setResult(apiResult);

      const { data: student, error: stError } = await supabase
        .from('students')
        .insert({
          full_name: studentName,
          grade_level: studentClass,
          current_learning_style: apiResult.style,
          last_assessment_date: new Date().toISOString()
        })
        .select()
        .single();

      if (stError) throw stError;

      await supabase.from('assessment_history').insert({
        student_id: student.id,
        score_visual: apiResult.scores.VISUAL,
        score_auditory: apiResult.scores.AUDITORI,
        score_kinesthetic: apiResult.scores.KINESTETIK,
        final_result: apiResult.style
      });

      setStatus('result');
      triggerConfetti();
    } catch (err: unknown) {
      console.error("FAILED:", err);
      if (result) setStatus('result');
      else setStatus('intro');
    }
  };

  const triggerConfetti = () => {
    confetti({ particleCount: 150, spread: 70, origin: { y: 0.6 }, colors: ['#6366f1', '#a855f7', '#ec4899'] });
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 font-sans flex items-center justify-center p-4 relative overflow-y-auto selection:bg-indigo-500 selection:text-white">
      <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-indigo-600/20 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-fuchsia-600/20 rounded-full blur-[120px] pointer-events-none"></div>

      <Link href="/admin" className="absolute top-6 right-6 z-50 flex items-center gap-2 px-4 py-2 bg-slate-800/50 hover:bg-indigo-600 text-slate-400 hover:text-white rounded-full transition-all border border-slate-700 text-xs font-bold uppercase backdrop-blur-sm group">
         <LockKeyhole size={14} className="group-hover:scale-110 transition" /> Login Guru
      </Link>

      <div className="w-full max-w-3xl z-10 my-8">
        <AnimatePresence mode='wait'>
          
          {/* INTRO */}
          {status === 'intro' && (
            <motion.div key="intro" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="bg-slate-900/60 backdrop-blur-xl p-8 rounded-[2rem] shadow-2xl border border-slate-700/50 text-center">
              <BrainCircuit size={48} className="text-indigo-400 mx-auto mb-4" />
              <h1 className="text-3xl font-black text-white mb-2">Tes Gaya Belajar</h1>
              <p className="text-slate-400 mb-8">Kenali potensimu, maksimalkan belajarmu.</p>
              <div className="space-y-4 text-left max-w-md mx-auto">
                <input type="text" placeholder="Nama Lengkap" value={studentName} onChange={(e) => setStudentName(e.target.value)} className="w-full bg-slate-800 border border-slate-700 rounded-xl p-4 text-white outline-none focus:border-indigo-500" />
                <input type="text" placeholder="Kelas (Opsional)" value={studentClass} onChange={(e) => setStudentClass(e.target.value)} className="w-full bg-slate-800 border border-slate-700 rounded-xl p-4 text-white outline-none focus:border-indigo-500" />
                <button onClick={startTest} disabled={!studentName || questions.length === 0} className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-4 rounded-xl transition disabled:opacity-50 mt-4 flex justify-center gap-2">
                  {loading ? <Loader2 className="animate-spin" /> : "Mulai Tes"}
                </button>
              </div>
            </motion.div>
          )}

          {/* PLAYING */}
          {status === 'playing' && (
            <motion.div key="playing" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-6">
              <div className="flex justify-between items-center bg-slate-900/80 p-4 rounded-2xl border border-slate-800">
                 <span>Halaman <span className="text-white font-bold">{currentPage + 1}</span></span>
                 <span className="text-xs text-slate-400">{userAnswers.length}/{questions.length} Selesai</span>
              </div>
              <div className="space-y-4">
                {currentQuestions.map((q) => {
                  const val = getAnswerValue(q.id);
                  return (
                    <div key={q.id} className="bg-slate-800/40 p-6 rounded-2xl border border-slate-700/50 flex flex-col md:flex-row justify-between gap-4 items-center">
                      <p className="font-medium text-lg text-slate-200 flex-1">{q.question_text}</p>
                      <div className="flex gap-3 shrink-0">
                        <button onClick={() => handleAnswer(q.id, q.category, false)} className={`px-6 py-3 rounded-xl font-bold transition border ${val === false ? 'bg-rose-500/20 text-rose-400 border-rose-500' : 'bg-slate-900 text-slate-500 border-slate-700'}`}>TIDAK</button>
                        <button onClick={() => handleAnswer(q.id, q.category, true)} className={`px-6 py-3 rounded-xl font-bold transition border ${val === true ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500' : 'bg-slate-900 text-slate-500 border-slate-700'}`}>YA</button>
                      </div>
                    </div>
                  )
                })}
              </div>
              <div className="flex justify-between pt-6">
                 <button disabled={currentPage === 0} onClick={() => setCurrentPage(prev => prev - 1)} className="px-6 py-3 rounded-xl font-bold text-slate-400 hover:text-white disabled:opacity-0 transition flex items-center gap-2"><ArrowLeft size={20} /> Kembali</button>
                 <button onClick={handleNextPage} disabled={!isPageComplete} className={`px-8 py-3 rounded-xl font-bold flex items-center gap-2 transition ${isPageComplete ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-600'}`}>
                    {currentPage === Math.ceil(questions.length / ITEMS_PER_PAGE) - 1 ? "Lihat Hasil" : "Lanjut"} <ArrowRight size={20} />
                 </button>
              </div>
            </motion.div>
          )}

          {/* CALCULATING */}
          {status === 'calculating' && <div className="text-center py-20"><Loader2 className="animate-spin w-16 h-16 mx-auto text-indigo-500 mb-4"/><p className="text-xl">Menganalisa jawaban...</p></div>}
          
          {/* RESULT */}
          {status === 'result' && result && (
            <motion.div key="result" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-slate-900/80 rounded-[2.5rem] border border-slate-700 overflow-hidden max-w-4xl mx-auto">
               <div className="bg-gradient-to-r from-indigo-900/50 to-fuchsia-900/50 p-8 text-center border-b border-slate-700/50">
                  <div className="inline-block px-4 py-1 rounded-full bg-white/10 text-indigo-300 text-xs font-bold uppercase mb-4">Hasil Analisis</div>
                  <h2 className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-white via-indigo-200 to-indigo-400 mb-4">{result.style}</h2>
                  
                  {/* DATA DIAMBIL DARI FILE TERPISAH (Clean!) */}
                  <p className="text-slate-300 max-w-xl mx-auto mb-8 leading-relaxed">
                    {RESULT_CONTENT[result.style as keyof typeof RESULT_CONTENT]?.description}
                  </p>

                  <div className="max-w-md mx-auto space-y-3 bg-slate-800/50 p-6 rounded-2xl border border-slate-700/50">
                    <ResultBar label="Visual" score={result.scores.VISUAL} color="bg-blue-500" />
                    <ResultBar label="Auditori" score={result.scores.AUDITORI} color="bg-emerald-500" />
                    <ResultBar label="Kinestetik" score={result.scores.KINESTETIK} color="bg-orange-500" />
                  </div>
               </div>

               <div className="p-8">
                  <div className="mb-8 p-6 bg-yellow-500/10 border border-yellow-500/20 rounded-2xl flex gap-4 items-center">
                    <Quote className="text-yellow-500 shrink-0" size={32} />
                    <p className="text-yellow-200 italic font-medium">"{RESULT_CONTENT[result.style as keyof typeof RESULT_CONTENT]?.quote}"</p>
                  </div>

                  <h3 className="font-bold text-xl text-white mb-6 flex items-center gap-2"><Lightbulb className="text-indigo-400" /> Strategi Belajar:</h3>
                  <div className="grid md:grid-cols-2 gap-4">
                      {RESULT_CONTENT[result.style as keyof typeof RESULT_CONTENT]?.recommendations.map((rec, idx) => (
                        <div key={idx} className="flex gap-3 p-4 bg-slate-800 rounded-xl items-start border border-slate-700/50">
                           <div className="text-indigo-400 shrink-0 mt-1">{rec.icon}</div>
                           <span className="text-sm text-slate-300 leading-relaxed">{rec.text}</span>
                        </div>
                      ))}
                  </div>

                  <button onClick={() => window.location.reload()} className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl mt-8 transition flex justify-center items-center gap-2">
                    <RefreshCw size={18} /> Tes Ulang
                  </button>
               </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

function ResultBar({ label, score, color }: { label: string, score: number, color: string }) {
  const percent = Math.min((score / 10) * 100, 100);
  return (
    <div className="flex items-center gap-3 text-sm">
      <span className="w-20 text-left font-bold text-slate-400 uppercase">{label}</span>
      <div className="flex-1 h-3 bg-slate-700 rounded-full overflow-hidden">
        <motion.div initial={{ width: 0 }} animate={{ width: `${percent}%` }} transition={{ duration: 1, delay: 0.2 }} className={`h-full ${color}`} />
      </div>
      <span className="w-8 text-right font-bold text-white">{score}</span>
    </div>
  );
}