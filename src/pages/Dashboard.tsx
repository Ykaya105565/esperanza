import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Flame, Headphones, PenLine, BookOpen, Mail, PlayCircle, Mic2, ChevronRight, Zap } from 'lucide-react';
import { motion } from 'framer-motion';
import { useUserStore } from '../store/userStore';
import { useProgressStore } from '../store/progressStore';
import { useLettersStore } from '../store/lettersStore';
import { generateDailyGreeting } from '../services/anthropic';
import { minutesToHoursStr } from '../utils/dateHelpers';
import Progress from '../components/ui/Progress';
import UserAvatar from '../components/ui/UserAvatar';
import { A1_UNITS } from '../data/curriculum';

const GOAL_MINUTES = 30;
const PASSIVE_GOAL_MINUTES = 40 * 60;
const VOCAB_GOAL = 500;

const WEEK_DAYS = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];

export default function Dashboard() {
  const navigate = useNavigate();
  const { activeUserId, profiles } = useUserStore();
  const { progress } = useProgressStore();
  const { getInbox } = useLettersStore();

  const me = profiles[activeUserId];
  const partner = activeUserId === 'ozgur' ? 'ozge' : 'ozgur';
  const myProg = progress[activeUserId];
  const partnerProg = progress[partner];
  const inbox = getInbox(activeUserId);
  const unreadLetters = inbox.filter((l) => !l.readAt);

  const [greeting, setGreeting] = useState<string>('');
  const [loadingGreeting, setLoadingGreeting] = useState(false);

  useEffect(() => {
    const cacheKey = `esperanza:greeting:${activeUserId}:${new Date().toDateString()}`;
    const cached = sessionStorage.getItem(cacheKey);
    if (cached) { setGreeting(cached); return; }

    const apiKey = localStorage.getItem('esperanza:anthropic_api_key');
    if (!apiKey) {
      setGreeting(`¡Hola, ${me.displayName}! Bugün de harika bir gün. Hadi başlayalım!`);
      return;
    }

    setLoadingGreeting(true);
    generateDailyGreeting({
      userName: me.displayName,
      partnerName: profiles[partner].displayName,
      cefrLevel: myProg.currentLevel,
      totalVocab: myProg.totalVocab,
      streakDays: myProg.streakDays,
    })
      .then((g) => {
        const text = typeof g === 'string' ? g : String(g);
        setGreeting(text);
        sessionStorage.setItem(cacheKey, text);
      })
      .catch(() => setGreeting(`¡Hola, ${me.displayName}! Bugün de güzel bir gün. Hadi pratik yapalım!`))
      .finally(() => setLoadingGreeting(false));
  }, [activeUserId]);

  const todayMinutes = myProg.totalMinutesActive % GOAL_MINUTES;
  const weekDay = new Date().getDay();
  const adjustedDay = weekDay === 0 ? 6 : weekDay - 1;

  const completedUnits = Object.values(myProg.unitProgress).filter((u) => u.completedAt).length;
  const totalUnits = A1_UNITS.length;

  return (
    <div className="space-y-5 md:ml-48">
      {/* Greeting Hero */}
      <motion.section
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        className="card bg-gradient-to-br from-terracotta-50 to-cream-100 border-terracotta-100"
      >
        <div className="flex items-start gap-3">
          <UserAvatar userId={activeUserId} size="lg" />
          <div className="flex-1 min-w-0">
            <h1 className="font-display text-2xl text-terracotta-700">
              ¡Hola, {me.displayName}!
            </h1>
            {loadingGreeting ? (
              <div className="h-4 bg-cream-200 rounded animate-pulse mt-1 w-48" />
            ) : (
              <p className="text-ink-soft text-sm mt-1 leading-relaxed">{greeting}</p>
            )}
          </div>
        </div>

        {myProg.streakDays > 0 && (
          <div className="mt-3 flex items-center gap-1.5 text-sm font-medium text-saffron">
            <Flame size={16} />
            {myProg.streakDays} günlük seri!
          </div>
        )}
      </motion.section>

      {/* Today + Week */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Today card */}
        <div className="card">
          <p className="section-title mb-3">Bugün</p>
          <div className="flex items-end justify-between mb-2">
            <span className="text-3xl font-bold text-ink">{todayMinutes}<span className="text-base font-normal text-ink-soft"> dk</span></span>
            <span className="text-sm text-ink-soft">hedef: {GOAL_MINUTES} dk</span>
          </div>
          <Progress value={todayMinutes} max={GOAL_MINUTES} />
          <p className="text-xs text-ink-soft mt-2">
            {todayMinutes >= GOAL_MINUTES ? '✅ Günlük hedefe ulaştın!' : `${GOAL_MINUTES - todayMinutes} dk kaldı`}
          </p>
        </div>

        {/* Week timeline */}
        <div className="card">
          <p className="section-title mb-3">Bu Hafta</p>
          <div className="flex items-end gap-2">
            {WEEK_DAYS.map((d, i) => (
              <div key={d} className="flex flex-col items-center gap-1 flex-1">
                <div
                  className={`w-full h-1.5 rounded-full ${
                    i < adjustedDay
                      ? 'bg-terracotta-400'
                      : i === adjustedDay
                      ? 'bg-terracotta-500 animate-pulse'
                      : 'bg-cream-300'
                  }`}
                />
                <span className={`text-xs ${i === adjustedDay ? 'font-bold text-terracotta-600' : 'text-ink-soft'}`}>
                  {d}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Partner activity */}
      <div className="card">
        <div className="flex items-center gap-2 mb-3">
          <UserAvatar userId={partner} size="sm" />
          <p className="section-title">{profiles[partner].displayName} ne yapıyor?</p>
        </div>
        <div className="space-y-2 text-sm text-ink-soft">
          <div className="flex items-center gap-2">
            <span className="text-lg">📚</span>
            <span>Toplam kelime: <strong className="text-ink">{partnerProg.totalVocab}</strong></span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-lg">🔥</span>
            <span>Seri: <strong className="text-ink">{partnerProg.streakDays} gün</strong></span>
          </div>
          {unreadLetters.length > 0 && (
            <button
              onClick={() => navigate('/cartas')}
              className="flex items-center gap-2 text-terracotta-600 font-medium"
            >
              <span className="text-lg">💌</span>
              <span>{profiles[partner].displayName}'dan {unreadLetters.length} yeni mektup!</span>
              <ChevronRight size={14} />
            </button>
          )}
        </div>
      </div>

      {/* Progress overview */}
      <div className="card">
        <p className="section-title mb-4">İlerleme</p>
        <div className="space-y-3">
          <div>
            <div className="flex justify-between text-sm mb-1">
              <span className="text-ink-soft">Seviye {myProg.currentLevel} — Ünite {completedUnits}/{totalUnits}</span>
              <span className="font-medium text-terracotta-600">{Math.round((completedUnits / Math.max(totalUnits, 1)) * 100)}%</span>
            </div>
            <Progress value={completedUnits} max={Math.max(totalUnits, 1)} />
          </div>

          <div className="grid grid-cols-2 gap-3 mt-3">
            <div className="bg-cream-50 rounded-md p-3">
              <div className="text-xs text-ink-soft mb-0.5">Kelime</div>
              <div className="font-bold text-ink">{myProg.totalVocab}<span className="text-ink-soft font-normal text-xs">/{VOCAB_GOAL}</span></div>
              <Progress value={myProg.totalVocab} max={VOCAB_GOAL} className="mt-1 h-1" />
            </div>
            <div className="bg-cream-50 rounded-md p-3">
              <div className="text-xs text-ink-soft mb-0.5">Pasif Dinleme</div>
              <div className="font-bold text-ink">{minutesToHoursStr(myProg.totalMinutesPassive)}<span className="text-ink-soft font-normal text-xs">/40 saat</span></div>
              <Progress value={myProg.totalMinutesPassive} max={PASSIVE_GOAL_MINUTES} className="mt-1 h-1" fillClassName="bg-azulejo" />
            </div>
            <div className="bg-cream-50 rounded-md p-3">
              <div className="text-xs text-ink-soft mb-0.5">Seri</div>
              <div className="font-bold text-ink flex items-center gap-1"><Flame size={14} className="text-saffron" />{myProg.streakDays} gün</div>
            </div>
            <div className="bg-cream-50 rounded-md p-3">
              <div className="text-xs text-ink-soft mb-0.5">Mektup</div>
              <div className="font-bold text-ink">💌 {myProg.totalLettersWritten} yazıldı</div>
            </div>
          </div>
        </div>
      </div>

      {/* Shared goal */}
      <div className="card border-terracotta-100 bg-terracotta-50">
        <p className="section-title mb-3">Ortak Hedef</p>
        <p className="font-semibold text-ink mb-3">Madrid-Málaga-Nerja Gezisine Hazırlan</p>
        <div className="space-y-2">
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="flex items-center gap-1"><UserAvatar userId="ozgur" size="sm" />Özgür</span>
              <span className="text-ink-soft">{progress.ozgur.totalVocab}/{VOCAB_GOAL} kelime</span>
            </div>
            <Progress value={progress.ozgur.totalVocab} max={VOCAB_GOAL} />
          </div>
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="flex items-center gap-1"><UserAvatar userId="ozge" size="sm" />Özge</span>
              <span className="text-ink-soft">{progress.ozge.totalVocab}/{VOCAB_GOAL} kelime</span>
            </div>
            <Progress value={progress.ozge.totalVocab} max={VOCAB_GOAL} fillClassName="bg-olive-500" />
          </div>
        </div>
      </div>

      {/* Quick start */}
      <div>
        <p className="section-title mb-3">Hızlı Başlat</p>
        <div className="grid grid-cols-2 gap-3">
          {[
            { icon: Headphones, label: 'Aktif Dinleme', to: '/unidad/a1-u1', color: 'bg-azulejo text-white' },
            { icon: Mic2, label: 'Sesli Okuma', to: '/lab-pronunciacion/a1-t1', color: 'bg-terracotta-500 text-white' },
            { icon: Mail, label: 'Mektup Yaz', to: '/cartas', color: 'bg-olive-500 text-white' },
            { icon: BookOpen, label: 'Vocab Drill', to: '/unidad/a1-u1', color: 'bg-saffron text-ink' },
          ].map(({ icon: Icon, label, to, color }) => (
            <button
              key={label}
              onClick={() => navigate(to)}
              className={`${color} rounded-lg p-4 flex items-center gap-3 font-medium shadow-warm transition-transform hover:scale-[1.02] active:scale-[0.98]`}
            >
              <Icon size={22} />
              <span className="text-sm">{label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
