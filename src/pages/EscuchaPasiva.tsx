import { useState, useEffect, useRef } from 'react';
import { Play, Pause, SkipForward, Volume2, Timer, Plus, BarChart2 } from 'lucide-react';
import { useUserStore } from '../store/userStore';
import { useProgressStore } from '../store/progressStore';
import { minutesToHoursStr } from '../utils/dateHelpers';
import Progress from '../components/ui/Progress';
import { useToast } from '../components/ui/Toast';
import { A1_UNITS } from '../data/curriculum';

const PASSIVE_GOAL_MINUTES = 40 * 60;

interface PodcastItem {
  id: string;
  title: string;
  url: string;
  source: string;
  durationMinutes: number;
  embedType: string;
  topic: string;
}

const ALL_PODCASTS: PodcastItem[] = A1_UNITS.flatMap((u) => u.podcasts);

export default function EscuchaPasiva() {
  const { activeUserId } = useUserStore();
  const { progress, addPassiveMinutes } = useProgressStore();
  const { toast } = useToast();

  const myProg = progress[activeUserId];
  const totalMinutes = myProg.totalMinutesPassive;

  const [playing, setPlaying] = useState(false);
  const [currentPodIdx, setCurrentPodIdx] = useState(0);
  const [sessionMinutes, setSessionMinutes] = useState(0);
  const [manualMinutes, setManualMinutes] = useState('');
  const [manualSource, setManualSource] = useState('Spotify');
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, []);

  const togglePlay = () => {
    if (playing) {
      if (timerRef.current) clearInterval(timerRef.current);
      setPlaying(false);
    } else {
      timerRef.current = setInterval(() => {
        setSessionMinutes((m) => {
          const next = m + 1 / 60;
          if (next % 1 < 1 / 60) {
            addPassiveMinutes(activeUserId, 1);
          }
          return next;
        });
      }, 1000);
      setPlaying(true);
    }
  };

  const addManual = () => {
    const mins = parseInt(manualMinutes);
    if (!mins || mins <= 0) return;
    addPassiveMinutes(activeUserId, mins);
    toast(`${mins} dk pasif dinleme eklendi!`, 'success');
    setManualMinutes('');
  };

  const pct = Math.round((totalMinutes / PASSIVE_GOAL_MINUTES) * 100);
  const current = ALL_PODCASTS[currentPodIdx];

  const weeksData = [
    { label: 'Bu hafta', value: Math.min(totalMinutes, 200) },
    { label: 'Geçen hafta', value: Math.max(0, totalMinutes - 300) },
  ];

  return (
    <div className="space-y-5 md:ml-48">
      <div>
        <h1 className="font-display text-3xl text-ink">Pasif Dinleme</h1>
        <p className="text-sm text-ink-soft mt-1">Ses Haritası — 40 saatlik yolculuk</p>
      </div>

      {/* 40h goal */}
      <div className="card bg-gradient-to-br from-azulejo/5 to-cream-100">
        <div className="flex justify-between items-end mb-2">
          <div>
            <p className="section-title">40 Saatlik Hedef</p>
            <p className="text-3xl font-bold text-ink mt-1">
              {minutesToHoursStr(totalMinutes)}
              <span className="text-base font-normal text-ink-soft"> / 40 saat</span>
            </p>
          </div>
          <span className="text-2xl font-bold text-azulejo">%{pct}</span>
        </div>
        <Progress value={totalMinutes} max={PASSIVE_GOAL_MINUTES} fillClassName="bg-azulejo" className="h-3" />
        <p className="text-xs text-ink-soft mt-2">
          {PASSIVE_GOAL_MINUTES - totalMinutes > 0
            ? `${minutesToHoursStr(PASSIVE_GOAL_MINUTES - totalMinutes)} kaldı`
            : '🎉 Hedefe ulaştın!'}
        </p>
      </div>

      {/* Now playing */}
      <div className="card">
        <p className="section-title mb-3">Şu an Çalan</p>
        {current ? (
          <>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-azulejo/10 rounded-lg flex items-center justify-center">
                <Volume2 size={22} className="text-azulejo" />
              </div>
              <div className="flex-1">
                <p className="font-semibold text-ink">{current.title}</p>
                <p className="text-xs text-ink-soft">{current.topic} · {current.durationMinutes} dk</p>
              </div>
            </div>

            {playing && (
              <div className="flex items-center gap-2 text-sm text-terracotta-600 mb-3">
                <div className="w-2 h-2 bg-terracotta-500 rounded-full animate-pulse" />
                Bu oturum: {Math.floor(sessionMinutes)} dk eklendi
              </div>
            )}

            <div className="flex items-center gap-3">
              <button
                onClick={togglePlay}
                className="flex items-center justify-center gap-2 btn-primary"
              >
                {playing ? <Pause size={18} /> : <Play size={18} />}
                {playing ? 'Duraklat' : 'Oynat'}
              </button>
              <button
                onClick={() => setCurrentPodIdx((i) => (i + 1) % ALL_PODCASTS.length)}
                className="p-2 hover:bg-cream-200 rounded-full"
              >
                <SkipForward size={18} className="text-ink-soft" />
              </button>
              <div className="flex items-center gap-1 text-xs text-ink-soft">
                <Timer size={12} />
                {Math.round(sessionMinutes)} dk
              </div>
            </div>
          </>
        ) : (
          <p className="text-sm text-ink-soft">Playlist boş. Podcast ekleniyor...</p>
        )}
      </div>

      {/* Playlist */}
      <div className="card">
        <p className="section-title mb-3">Playlist: A1 Seviyesi</p>
        <div className="space-y-2">
          {ALL_PODCASTS.map((pod, i) => (
            <button
              key={pod.id}
              onClick={() => setCurrentPodIdx(i)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-sm text-left transition-colors ${
                i === currentPodIdx ? 'bg-azulejo/10 text-azulejo' : 'hover:bg-cream-100 text-ink'
              }`}
            >
              <Play size={14} className={i === currentPodIdx ? 'text-azulejo' : 'text-ink-soft'} />
              <div className="flex-1">
                <p className="font-medium">{pod.title}</p>
                <p className="text-xs text-ink-soft">{pod.topic} · {pod.durationMinutes} dk</p>
              </div>
              {i === currentPodIdx && playing && (
                <div className="flex gap-0.5">
                  {[1, 2, 3].map((b) => (
                    <div key={b} className="w-0.5 h-4 bg-azulejo rounded animate-pulse" style={{ animationDelay: `${b * 0.15}s` }} />
                  ))}
                </div>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Manual add */}
      <div className="card">
        <p className="section-title mb-3">Manuel Ekle</p>
        <p className="text-sm text-ink-soft mb-3">Uygulama dışında dinlediğin süreyi ekle</p>
        <div className="flex gap-2">
          <select
            value={manualSource}
            onChange={(e) => setManualSource(e.target.value)}
            className="flex-1 border border-cream-300 rounded-md px-3 py-2 text-sm bg-white"
          >
            {['Spotify', 'YouTube', 'Podcast App', 'Radyo', 'Diğer'].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
          <input
            type="number"
            placeholder="dk"
            value={manualMinutes}
            onChange={(e) => setManualMinutes(e.target.value)}
            className="w-20 border border-cream-300 rounded-md px-3 py-2 text-sm bg-white"
            min="1"
            max="300"
          />
          <button onClick={addManual} className="btn-primary flex items-center gap-1">
            <Plus size={16} />
            Ekle
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="card">
        <div className="flex items-center gap-2 mb-3">
          <BarChart2 size={18} className="text-ink-soft" />
          <p className="section-title">İstatistik</p>
        </div>
        <div className="grid grid-cols-3 gap-3 text-center">
          <div className="bg-cream-50 rounded-md p-3">
            <p className="text-xs text-ink-soft">Toplam</p>
            <p className="font-bold text-ink">{minutesToHoursStr(totalMinutes)}</p>
          </div>
          <div className="bg-cream-50 rounded-md p-3">
            <p className="text-xs text-ink-soft">Bu Hafta</p>
            <p className="font-bold text-ink">{minutesToHoursStr(Math.min(totalMinutes, 200))}</p>
          </div>
          <div className="bg-cream-50 rounded-md p-3">
            <p className="text-xs text-ink-soft">Günlük Ort.</p>
            <p className="font-bold text-ink">{Math.round(totalMinutes / 30)} dk</p>
          </div>
        </div>
        <div className="mt-4 bg-cream-50 rounded-md p-3 text-sm text-ink-soft">
          💡 İpucu: Yürürken veya araç kullanırken aç, anlamaya çalışma. Beyin ses haritası oluşturuyor.
        </div>
      </div>
    </div>
  );
}
