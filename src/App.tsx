/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Trophy, 
  Clock, 
  RotateCcw, 
  BookOpen, 
  CheckCircle2, 
  XCircle, 
  Lightbulb, 
  Flag,
  ArrowRight,
  ShieldAlert,
  Gamepad2,
  Users,
  Search
} from 'lucide-react';

// Types
type Category = 'History' | 'Geography' | 'Cricket' | 'Culture';
type Difficulty = 'Easy' | 'Medium' | 'Hard';
type Phase = 'start' | 'category' | 'difficulty' | 'playing' | 'end' | 'leaderboard';

interface Question {
  id: number;
  questionEn: string;
  questionUr: string;
  optionsEn: string[];
  optionsUr: string[];
  answerIndex: number;
  hintEn: string;
  hintUr: string;
  category: Category;
  isHard?: boolean;
}

interface ScoreRecord {
  name: string;
  score: number;
  category: string;
  difficulty: string;
  date: string;
}

// Data Pool
const DATA_POOL: Question[] = [
  // HISTORY
  {
    id: 1, category: 'History',
    questionEn: "Who was the first Governor-General of Pakistan?",
    questionUr: "پاکستان کے پہلے گورنر جنرل کون تھے؟",
    optionsEn: ["Liaquat Ali Khan", "Muhammad Ali Jinnah", "Khawaja Nazimuddin", "Ayub Khan"],
    optionsUr: ["لیاقت علی خان", "محمد علی جناح", "خواجہ ناظم الدین", "ایوب خان"],
    answerIndex: 1, hintEn: "Known as Quaid-e-Azam.", hintUr: "انہیں قائد اعظم کہا جاتا ہے۔"
  },
  {
    id: 6, category: 'History', isHard: true,
    questionEn: "Who composed the music for the national anthem?",
    questionUr: "پاکستان کے قومی ترانے کی موسیقی کس نے ترتیب دی؟",
    optionsEn: ["Ahmed G. Chagla", "Hafeez Jalandhari", "Faiz Ahmed Faiz", "Mehdi Hassan"],
    optionsUr: ["احمد جی چھاگلہ", "حفیظ جالندھری", "فیض احمد فیض", "مہدی حسن"],
    answerIndex: 0, hintEn: "A composer from Karachi.", hintUr: "وہ کراچی کے ایک موسیقار تھے۔"
  },
  {
    id: 17, category: 'History',
    questionEn: "First woman Prime Minister of Pakistan?",
    questionUr: "پاکستان کی پہلی خاتون وزیراعظم کون تھیں؟",
    optionsEn: ["Fatima Jinnah", "Benazir Bhutto", "Hina Rabbani Khar", "Asma Jahangir"],
    optionsUr: ["فاطمہ جناح", "بینظیر بھٹو", "حنا ربانی کھر", "عاصمہ جہانگیر"],
    answerIndex: 1, hintEn: "Daughter of Zulfikar Ali Bhutto.", hintUr: "ذوالفقار علی بھٹو کی بیٹی۔"
  },
  {
    id: 32, category: 'History',
    questionEn: "When was the Lahore Resolution passed?",
    questionUr: "قرارداد لاہور کب منظور ہوئی؟",
    optionsEn: ["1930", "1940", "1947", "1956"],
    optionsUr: ["1930", "1940", "1947", "1956"],
    answerIndex: 1, hintEn: "On 23rd March.", hintUr: "23 مارچ کو۔"
  },
  {
    id: 41, category: 'History', isHard: true,
    questionEn: "Legal framework for governance in 1947?",
    questionUr: "1947 میں پاکستان کے نظم و نسق کے لیے قانونی ڈھانچہ؟",
    optionsEn: ["Objective Resolution", "Govt of India Act 1935", "1956 Constitution", "British Law"],
    optionsUr: ["قرارداد مقاصد", "گورنمنٹ آف انڈیا ایکٹ 1935", "1956 کا آئین", "برطانوی قانون"],
    answerIndex: 1, hintEn: "Adapted colonial act.", hintUr: "تبدیل شدہ برطانوی قانون۔"
  },

  // GEOGRAPHY
  {
    id: 2, category: 'Geography',
    questionEn: "Highest peak of Pakistan?",
    questionUr: "پاکستان کی بلند ترین چوٹی؟",
    optionsEn: ["Nanga Parbat", "Rakaposhi", "K2", "Broad Peak"],
    optionsUr: ["نانگا پربت", "راکاپوشی", "کے ٹو", "براڈ پیک"],
    answerIndex: 2, hintEn: "2nd highest in the world.", hintUr: "دنیا کی دوسری بلند ترین چوٹی۔"
  },
  {
    id: 11, category: 'Geography',
    questionEn: "Capital city of Pakistan?",
    questionUr: "پاکستان کا دارالحکومت؟",
    optionsEn: ["Karachi", "Lahore", "Islamabad", "Quetta"],
    optionsUr: ["کراچی", "لاہور", "اسلام آباد", "کوئٹہ"],
    answerIndex: 2, hintEn: "Planned in 1960s.", hintUr: "1960 کی دہائی میں منصوبہ بند۔"
  },
  {
    id: 12, category: 'Geography',
    questionEn: "Largest desert in Pakistan?",
    questionUr: "پاکستان کا سب سے بڑا صحرا؟",
    optionsEn: ["Thar", "Thal", "Cholistan", "Kharan"],
    optionsUr: ["تھر", "تھل", "چولستان", "خاران"],
    answerIndex: 0, hintEn: "Located in Sindh.", hintUr: "سندھ میں واقع ہے۔"
  },
  {
    id: 43, category: 'Geography', isHard: true,
    questionEn: "Highest lake in Pakistan?",
    questionUr: "پاکستان کی بلند ترین جھیل؟",
    optionsEn: ["Saif-ul-Malook", "Lulusar", "Rush Lake", "Attabad"],
    optionsUr: ["سیف الملوک", "لولوسر", "رش جھیل", "عطا آباد"],
    answerIndex: 2, hintEn: "High alpine lake.", hintUr: "بلند الپائن جھیل۔"
  },
  {
    id: 44, category: 'Geography',
    questionEn: "World's 2nd largest salt mine?",
    questionUr: "دنیا کی دوسری بڑی نمک کی کان؟",
    optionsEn: ["Sargodha", "Khewra", "Nowshera", "Quetta"],
    optionsUr: ["سرگودھا", "کھیوڑہ", "نوشہرہ", "کوئٹہ"],
    answerIndex: 1, hintEn: "Located in Jhelum district.", hintUr: "ضلع جہلم میں واقع ہے۔"
  },

  // CRICKET
  {
    id: 3, category: 'Cricket',
    questionEn: "When did Pakistan win the Cricket World Cup (50 overs)?",
    questionUr: "پاکستان نے 50 اوورز کا ورلڈ کپ کب جیتا؟",
    optionsEn: ["1987", "1992", "1996", "1999"],
    optionsUr: ["1987", "1992", "1996", "1999"],
    answerIndex: 1, hintEn: "Under Imran Khan's captaincy.", hintUr: "عمران خان کی کپتانی میں۔"
  },
  {
    id: 45, category: 'Cricket', isHard: true,
    questionEn: "Twice winner of ICC Player of the Year?",
    questionUr: "آئی سی سی پلیئر آف دی ایئر دو بار جیتنے والا؟",
    optionsEn: ["Babar Azam", "Shaheen Afridi", "Misbah-ul-Haq", "Younis Khan"],
    optionsUr: ["بابر اعظم", "شاہین آفریدی", "مصباح الحق", "یونس خان"],
    answerIndex: 0, hintEn: "Leading modern batsman.", hintUr: "موجودہ دور کا بہترین بلے باز۔"
  },
  {
    id: 47, category: 'Cricket',
    questionEn: "Fastest delivery in cricket history?",
    questionUr: "کرکٹ تاریخ کی تیز ترین گیند؟",
    optionsEn: ["Wasim Akram", "Shoaib Akhtar", "Brett Lee", "Shaun Tait"],
    optionsUr: ["وسیم اکرم", "شعیب اختر", "بریٹ لی", "شان ٹیٹ"],
    answerIndex: 1, hintEn: "Rawalpindi Express.", hintUr: "راولپنڈی ایکسپریس۔"
  },
  {
    id: 49, category: 'Cricket', isHard: true,
    questionEn: "Who is the 'Asian Bradman'?",
    questionUr: "کسے ایشین بریڈمین کہا جاتا ہے؟",
    optionsEn: ["Javed Miandad", "Zaheer Abbas", "Hanif Mohammad", "Babar Azam"],
    optionsUr: ["جاوید میانداد", "ظہیر عباس", "حنیف محمد", "بابر اعظم"],
    answerIndex: 1, hintEn: "Elegant batsman with glasses.", hintUr: "چشمہ پہننے والا شاندار بلے باز۔"
  },

  // CULTURE
  {
    id: 4, category: 'Culture',
    questionEn: "National flower of Pakistan?",
    questionUr: "پاکستان کا قومی پھول؟",
    optionsEn: ["Rose", "Sunflower", "Jasmine", "Lotus"],
    optionsUr: ["گلاب", "سورج مکھی", "چمبیلی / یاسمین", "کنول"],
    answerIndex: 2, hintEn: "White and sweet-scented.", hintUr: "سفید اور خوشبو دار۔"
  },
  {
    id: 15, category: 'Culture',
    questionEn: "Where is Badshahi Mosque located?",
    questionUr: "بادشاہی مسجد کہاں ہے؟",
    optionsEn: ["Multan", "Lahore", "Peshawar", "Karachi"],
    optionsUr: ["ملتان", "لاہور", "پشاور", "کراچی"],
    answerIndex: 1, hintEn: "Built by Aurangzeb.", hintUr: "اورنگزیب نے بنوائی تھی۔"
  },
  {
    id: 40, category: 'Culture',
    questionEn: "Who is 'Shahenshah-e-Qawwali'?",
    questionUr: "شہنشاہ قوالی کون ہے؟",
    optionsEn: ["Aziz Mian", "Nusrat Fateh Ali Khan", "Sabri Brothers", "Rahat Fateh"],
    optionsUr: ["عزیز میاں", "نصرت فتح علی خان", "صابری برادرز", "راحت فتح علی خان"],
    answerIndex: 1, hintEn: "Legendary singer of 'Dum Mast Qalandar'.", hintUr: "دم مست قلندر کے مایہ ناز گلوکار۔"
  },
  {
    id: 50, category: 'Culture', isHard: true,
    questionEn: "Ancient script found at Mohenjo Daro?",
    questionUr: "موہنجودڑو سے برآمد ہونیوالا قدیم رسم الخط؟",
    optionsEn: ["Indus Script", "Sanskrit", "Pali", "Arabic"],
    optionsUr: ["وادی سندھ کا رسم الخط", "سنسکرت", "پالی", "عربی"],
    answerIndex: 0, hintEn: "Undeciphered symbols.", hintUr: "ناقابل فہم علامات۔"
  }
];

export default function App() {
  const [phase, setPhase] = useState<Phase>('start');
  const [selectedCat, setSelectedCat] = useState<Category | 'All'>('All');
  const [difficulty, setDifficulty] = useState<Difficulty>('Medium');
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [timer, setTimer] = useState(20);
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [lifelineUsed, setLifelineUsed] = useState(false);
  const [playerName, setPlayerName] = useState('');
  const [leaderboard, setLeaderboard] = useState<ScoreRecord[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem('pk_quiz_scores');
    if (saved) setLeaderboard(JSON.parse(saved));
  }, []);

  const getTimer = (d: Difficulty) => ({ Easy: 30, Medium: 20, Hard: 10 }[d]);

  const initGame = useCallback(() => {
    let pool = [...DATA_POOL];
    if (selectedCat !== 'All') pool = pool.filter(q => q.category === selectedCat);
    if (difficulty === 'Hard') pool = pool.sort((a,b) => (b.isHard?1:0) - (a.isHard?1:0));
    const shuffled = pool.sort(() => 0.5 - Math.random()).slice(0, 10);
    setQuestions(shuffled);
    setScore(0);
    setCurrentIndex(0);
    setTimer(getTimer(difficulty));
    setPhase('playing');
    setLifelineUsed(false);
    setShowFeedback(false);
    setShowHint(false);
  }, [selectedCat, difficulty]);

  useEffect(() => {
    let timerId: NodeJS.Timeout;
    if (phase === 'playing' && !showFeedback && timer > 0) {
      timerId = setInterval(() => setTimer(t => t - 1), 1000);
    } else if (timer === 0 && phase === 'playing' && !showFeedback) {
      submit( -1);
    }
    return () => clearInterval(timerId);
  }, [phase, timer, showFeedback]);

  const submit = (idx: number) => {
    if (showFeedback) return;
    setSelectedOpt(idx);
    const correct = idx === questions[currentIndex].answerIndex;
    setIsCorrect(correct);
    if (correct) setScore(s => s + 1);
    setShowFeedback(true);
  };

  const next = () => {
    if (currentIndex + 1 < questions.length) {
      setCurrentIndex(i => i + 1);
      setTimer(getTimer(difficulty));
      setSelectedOpt(null);
      setShowFeedback(false);
      setShowHint(false);
    } else {
      setPhase('end');
    }
  };

  const saveScore = () => {
    if (!playerName.trim()) return;
    const record: ScoreRecord = {
      name: playerName,
      score,
      category: selectedCat,
      difficulty,
      date: new Date().toLocaleDateString()
    };
    const updated = [...leaderboard, record].sort((a,b) => b.score - a.score).slice(0, 5);
    setLeaderboard(updated);
    localStorage.setItem('pk_quiz_scores', JSON.stringify(updated));
    setPhase('leaderboard');
  };

  const Card = ({ children, className = "", ...props }: { children: React.ReactNode, className?: string, [key: string]: any }) => (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
      {...props}
      className={`bg-white rounded-3xl p-8 shadow-2xl w-full max-w-2xl border-t-8 border-pak-green ${className}`}>
      {children}
    </motion.div>
  );

  return (
    <div className="min-h-screen pattern-bg flex flex-col font-sans text-slate-800">
      <header className="bg-pak-green text-white py-4 px-6 shadow-xl flex items-center justify-between sticky top-0 z-50 border-b-2 border-pak-gold">
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => setPhase('start')}>
          <Flag className="text-pak-gold w-8 h-8" />
          <h1 className="text-xl md:text-2xl font-bold">Quiz Pro <span className="text-pak-gold">⭐🌙</span></h1>
        </div>
        {phase === 'playing' && (
          <div className="text-right">
            <p className="text-[10px] uppercase font-bold text-pak-gold tracking-widest">{selectedCat} • {difficulty}</p>
            <p className="text-xl font-mono">{score}/{questions.length}</p>
          </div>
        )}
      </header>

      <main className="flex-1 flex flex-col items-center justify-center p-4 md:p-8">
        <AnimatePresence mode="wait">
          {phase === 'start' && (
            <Card key="start" className="text-center">
              <Trophy className="w-20 h-20 text-pak-green mx-auto mb-6" />
              <h2 className="text-4xl font-black mb-4 text-pak-green">Pakistan GK Quiz</h2>
              <p className="urdu-text text-xl mb-8">خوش آمدید! اپنی پسند کے موضوع اور مشکل کا انتخاب کریں</p>
              <div className="flex flex-col gap-3">
                <button onClick={() => setPhase('category')} className="btn-primary flex items-center justify-center gap-3 p-5 bg-pak-green text-white rounded-2xl font-bold text-xl hover:bg-emerald-800 transition-all shadow-lg"><Gamepad2/> کھیلیں / Play</button>
                <button onClick={() => setPhase('leaderboard')} className="p-5 border-2 border-pak-green text-pak-green rounded-2xl font-bold text-xl hover:bg-emerald-50 transition-all"><Users className="inline mr-2"/> لیڈر بورڈ / Scores</button>
              </div>
            </Card>
          )}

          {phase === 'category' && (
            <Card key="cat">
              <h2 className="text-2xl font-bold mb-6 text-center text-pak-green urdu-text">موضوع / Category</h2>
              <div className="grid grid-cols-2 gap-4">
                {(['All', 'History', 'Geography', 'Cricket', 'Culture'] as any[]).map(c => (
                  <button key={c} onClick={() => { setSelectedCat(c); setPhase('difficulty'); }} 
                    className="p-6 rounded-2xl border-2 border-gray-100 hover:border-pak-green hover:bg-emerald-50 transition-all flex flex-col items-center gap-2 group">
                    <span className="text-3xl">{c === 'History' ? '📜' : c === 'Geography' ? '🗺️' : c === 'Cricket' ? '🏏' : c === 'Culture' ? '🎭' : '🌐'}</span>
                    <span className="font-bold">{c === 'All' ? 'General' : c}</span>
                  </button>
                ))}
              </div>
            </Card>
          )}

          {phase === 'difficulty' && (
            <Card key="diff" className="max-w-md">
              <h2 className="text-2xl font-bold mb-6 text-pak-green urdu-text text-center">مشکل کی سطح / Difficulty</h2>
              <div className="space-y-4">
                {(['Easy', 'Medium', 'Hard'] as Difficulty[]).map(d => (
                  <button key={d} onClick={() => { setDifficulty(d); initGame(); }} 
                    className={`w-full p-6 rounded-2xl border-2 transition-all flex justify-between items-center ${d === 'Hard' ? 'border-rose-200 hover:bg-rose-50' : 'border-pak-green hover:bg-emerald-50'}`}>
                    <div className="text-left"><p className="font-black text-xl">{d}</p><p className="text-xs opacity-50">{getTimer(d)}s Timer</p></div>
                    {d === 'Hard' && <ShieldAlert className="text-rose-500 w-6 h-6" />}
                  </button>
                ))}
              </div>
            </Card>
          )}

          {phase === 'playing' && questions[currentIndex] && (
            <div key={currentIndex} className="w-full max-w-4xl">
              <div className="mb-4 flex flex-col md:flex-row gap-4 items-center justify-between">
                <span className="bg-white/10 px-4 py-2 rounded-lg text-white font-bold backdrop-blur-md">Q{currentIndex + 1} of {questions.length}</span>
                <div className={`px-8 py-2 rounded-full font-bold text-2xl shadow-xl transition-all ${timer < 6 ? 'bg-red-600 text-white animate-pulse' : 'bg-pak-gold text-pak-green'}`}>{timer}s</div>
              </div>
              <div className="bg-white rounded-3xl shadow-2xl overflow-hidden">
                <div className="p-8 text-center bg-gray-50 border-b">
                   <h3 className="text-2xl font-bold urdu-text mb-4 leading-relaxed">{questions[currentIndex].questionUr}</h3>
                   <p className="text-lg text-slate-500 italic">{questions[currentIndex].questionEn}</p>
                </div>
                <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-4">
                  {questions[currentIndex].optionsEn.map((o, i) => {
                    let style = "p-5 rounded-2xl border-2 flex flex-col items-center transition-all ";
                    if (showFeedback) {
                      if (i === questions[currentIndex].answerIndex) style += "bg-emerald-50 border-emerald-500 ";
                      else if (i === selectedOpt) style += "bg-rose-50 border-rose-500 ";
                      else style += "opacity-40 ";
                    } else style += "hover:border-pak-green hover:shadow-md cursor-pointer active:scale-95";
                    return (
                      <button key={i} onClick={() => submit(i)} disabled={showFeedback} className={style}>
                        <span className="text-xl font-bold urdu-text">{questions[currentIndex].optionsUr[i]}</span>
                        <span className="text-xs opacity-50">{o}</span>
                      </button>
                    );
                  })}
                </div>
                <div className="px-8 pb-8 flex flex-col md:flex-row items-center gap-4 justify-between min-h-[100px]">
                  <div className="flex-1">
                    {!lifelineUsed && !showFeedback && (
                      <button onClick={() => { setShowHint(true); setLifelineUsed(true); }} className="text-pak-green font-bold flex items-center gap-2 px-4 py-2 border-2 border-pak-green rounded-xl hover:bg-emerald-50"><Lightbulb size={20}/> AI Hint</button>
                    )}
                    {showHint && <div className="text-yellow-700 bg-yellow-50 p-4 rounded-xl border-l-4 border-yellow-400 urdu-text shadow-sm">{questions[currentIndex].hintUr}</div>}
                  </div>
                  {showFeedback && (
                    <button onClick={next} className="bg-pak-green text-white px-10 py-4 rounded-2xl font-bold flex items-center gap-2 shadow-xl hover:translate-x-1 transition-transform">
                      <span className="urdu-text text-xl">اگلا سوال</span> <ArrowRight/>
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {phase === 'end' && (
            <Card key="end" className="text-center">
              <Trophy className="w-20 h-20 text-pak-gold mx-auto mb-4" />
              <h2 className="text-3xl font-black text-pak-green mb-2">Quiz Finished!</h2>
              <div className="text-7xl font-black mb-8">{score}<span className="text-2xl opacity-20">/{questions.length}</span></div>
              <div className="bg-gray-50 p-6 rounded-2xl mb-8">
                <p className="urdu-text text-lg mb-4 text-pak-green font-bold text-right">لیڈر بورڈ میں شامل ہونے کے لیے اپنا نام لکھیں:</p>
                <input type="text" placeholder="Entry Name..." value={playerName} onChange={(e) => setPlayerName(e.target.value)} 
                  className="w-full p-4 border-2 border-pak-green rounded-xl text-center font-bold text-xl outline-none focus:bg-white shadow-inner" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <button onClick={saveScore} disabled={!playerName.trim()} className="p-5 bg-pak-green text-white rounded-2xl font-bold text-xl hover:bg-emerald-800 disabled:opacity-50 shadow-lg">Save</button>
                <button onClick={() => setPhase('start')} className="p-5 bg-white border-2 border-pak-green text-pak-green rounded-2xl font-bold text-xl hover:bg-emerald-50">Cancel</button>
              </div>
            </Card>
          )}

          {phase === 'leaderboard' && (
            <Card key="leaderboard">
              <h2 className="text-3xl font-black text-center mb-8 text-pak-green urdu-text flex items-center justify-center gap-3"><Trophy className="text-pak-gold"/> لیڈر بورڈ / Top Heroes</h2>
              <div className="space-y-3 mb-8 max-h-[300px] overflow-y-auto">
                {leaderboard.map((e, idx) => (
                  <div key={idx} className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl border-l-4 border-pak-green">
                    <div className="flex items-center gap-4"><span className="text-2xl font-black text-pak-gold">#{idx+1}</span>
                      <div><p className="font-bold">{e.name}</p><p className="text-[10px] opacity-40 uppercase tracking-tighter">{e.category} | {e.difficulty} | {e.date}</p></div>
                    </div>
                    <div className="text-2xl font-black text-pak-green">{e.score}</div>
                  </div>
                ))}
                {leaderboard.length === 0 && <p className="text-center opacity-40 py-10 italic">No rankings yet. Start playing!</p>}
              </div>
              <button onClick={() => setPhase('start')} className="w-full p-5 bg-pak-green text-white rounded-2xl font-bold text-xl hover:bg-emerald-800 shadow-xl"><RotateCcw className="inline mr-2"/> دوبارہ / Reset</button>
            </Card>
          )}
        </AnimatePresence>
      </main>
      <footer className="py-4 text-center text-white/50 text-[10px] uppercase font-bold tracking-[0.2em]">Pakistan GK Quiz — AI Edition ⭐🌙</footer>
    </div>
  );
}
