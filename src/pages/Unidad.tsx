import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Headphones, Radio, Mic2, BookOpen, Brain, PenLine, BookMarked, CheckCircle2, Lock, ChevronRight } from 'lucide-react';
import { useUserStore } from '../store/userStore';
import { useProgressStore } from '../store/progressStore';
import { useVocabStore } from '../store/vocabStore';
import { getUnitById } from '../data/curriculum';
import Progress from '../components/ui/Progress';
import { cn } from '../lib/utils';

export default function Unidad() {
  const { unitId } = useParams<{ unitId: string }>();
  const navigate = useNavigate();
  const { activeUserId } = useUserStore();
  const { progress, updateUnitProgress } = useProgressStore();
  const { learned } = useVocabStore();

  const unit = getUnitById(unitId || '');
  if (!unit) return (
    <div className="md:ml-48 text-center py-12 text-ink-soft">
      Ünite bulunamadı.
      <button onClick={() => navigate('/niveles')} className="block mx-auto mt-4 btn-secondary">← Seviyelere Dön</button>
    </div>
  );

  const myProg = progress[activeUserId];
  const unitProg = myProg.unitProgress[unit.id];
  const learnedInUnit = learned[activeUserId].filter((v) => v.unitId === unit.id).length;
  const completionPct = unitProg?.completionPct || 0;
  const textsCompleted = unitProg?.textsCompleted || [];

  return (
    <div className="space-y-4 md:ml-48">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate('/niveles')} className="p-2 hover:bg-cream-200 rounded-full transition-colors">
          <ArrowLeft size={20} className="text-ink-soft" />
        </button>
        <div>
          <div className="flex items-center gap-2 text-xs text-ink-soft">
            <span>{unit.level}</span>
            <span>·</span>
            <span>Ünite {unit.order}</span>
          </div>
          <h1 className="font-display text-2xl text-ink">{unit.title}</h1>
          <p className="text-sm text-ink-soft">{unit.titleTr}</p>
        </div>
      </div>

      {/* Progress */}
      <div className="card">
        <div className="flex justify-between text-sm mb-2">
          <span className="text-ink-soft">İlerleme</span>
          <span className="font-semibold text-terracotta-600">%{completionPct}</span>
        </div>
        <Progress value={completionPct} max={100} />
        <p className="text-xs text-ink-soft mt-2">{unit.descriptionTr}</p>
      </div>

      {/* 1. Aktif Dinleme */}
      <section className="card">
        <div className="flex items-center gap-2 mb-3">
          <Headphones size={18} className="text-azulejo" />
          <h2 className="font-semibold text-ink">1. Aktif Dinleme</h2>
          <span className="text-xs text-ink-soft ml-auto">{textsCompleted.length}/{unit.texts.length} metin</span>
        </div>
        {unit.texts.length === 0 ? (
          <p className="text-sm text-ink-soft">Metin yakında eklenecek.</p>
        ) : (
          <div className="space-y-2">
            {unit.texts.map((text, i) => {
              const done = textsCompleted.includes(text.id);
              const available = i === 0 || textsCompleted.includes(unit.texts[i - 1].id);
              return (
                <button
                  key={text.id}
                  onClick={() => available && navigate(`/escucha-activa/${text.id}`)}
                  disabled={!available}
                  className={cn(
                    'w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-sm text-left transition-colors',
                    done && 'bg-olive-50 text-olive-800',
                    available && !done && 'hover:bg-cream-100 text-ink',
                    !available && 'text-ink-soft cursor-not-allowed'
                  )}
                >
                  {done ? <CheckCircle2 size={16} className="text-olive-500 flex-shrink-0" /> : <Lock size={14} className={cn(!available && 'text-ink-soft', available && 'text-cream-400')} />}
                  <span className="flex-1 font-medium">{text.title}</span>
                  <span className="text-xs text-ink-soft">{Math.round(text.durationSeconds / 60)}dk</span>
                  {available && !done && <ChevronRight size={14} className="text-ink-soft" />}
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* 2. Pasif Dinleme */}
      <section className="card">
        <div className="flex items-center gap-2 mb-3">
          <Radio size={18} className="text-azulejo" />
          <h2 className="font-semibold text-ink">2. Pasif Dinleme</h2>
        </div>
        {unit.podcasts.length === 0 ? (
          <p className="text-sm text-ink-soft">Podcast önerisi yakında.</p>
        ) : (
          <div className="space-y-2">
            {unit.podcasts.map((pod) => (
              <div key={pod.id} className="flex items-center gap-3 px-3 py-2.5 rounded-md bg-cream-50">
                <Radio size={14} className="text-ink-soft" />
                <div className="flex-1">
                  <p className="text-sm font-medium text-ink">{pod.title}</p>
                  <p className="text-xs text-ink-soft">{pod.topic} · {pod.durationMinutes} dk</p>
                </div>
                <button
                  onClick={() => navigate('/escucha-pasiva')}
                  className="text-xs text-azulejo font-medium"
                >
                  Çal
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 3. Sesli Okuma */}
      <section className="card">
        <div className="flex items-center gap-2 mb-3">
          <Mic2 size={18} className="text-terracotta-500" />
          <h2 className="font-semibold text-ink">3. Sesli Okuma & Telaffuz</h2>
        </div>
        {unit.texts.length > 0 ? (
          <div className="flex items-center justify-between">
            <p className="text-sm text-ink-soft">Metinleri sesli okuyarak telaffuz çalış</p>
            <button
              onClick={() => navigate(`/lab-pronunciacion/${unit.texts[0].id}`)}
              className="btn-primary text-sm py-1.5"
            >
              Lab'a Git →
            </button>
          </div>
        ) : (
          <p className="text-sm text-ink-soft">Önce aktif dinleme metinlerini tamamla.</p>
        )}
      </section>

      {/* 4. Kelime */}
      <section className="card">
        <div className="flex items-center gap-2 mb-3">
          <BookOpen size={18} className="text-saffron" />
          <h2 className="font-semibold text-ink">4. Kelime Hazinesi</h2>
          <span className="text-xs text-ink-soft ml-auto">{learnedInUnit}/{unit.vocabList.length} kelime</span>
        </div>
        <div className="mb-3">
          <Progress value={learnedInUnit} max={Math.max(unit.vocabList.length, 1)} fillClassName="bg-saffron" />
        </div>
        <div className="flex flex-wrap gap-2">
          {unit.vocabList.slice(0, 8).map((v) => {
            const isLearned = learned[activeUserId].some((lv) => lv.id === v.id);
            return (
              <span
                key={v.id}
                className={cn('badge', isLearned ? 'badge-olive' : 'bg-cream-200 text-ink-soft')}
              >
                {v.es}
              </span>
            );
          })}
          {unit.vocabList.length > 8 && (
            <span className="badge bg-cream-200 text-ink-soft">+{unit.vocabList.length - 8}</span>
          )}
        </div>
      </section>

      {/* 5. Dilbilgisi */}
      {unit.grammarPoints.length > 0 && (
        <section className="card">
          <div className="flex items-center gap-2 mb-3">
            <Brain size={18} className="text-azulejo" />
            <h2 className="font-semibold text-ink">5. Dilbilgisi</h2>
          </div>
          {unit.grammarPoints.map((gp) => (
            <div key={gp.id} className="bg-cream-50 rounded-md p-3 mb-2">
              <p className="font-semibold text-sm text-ink">{gp.title}</p>
              <p className="text-xs text-ink-soft mt-1">{gp.explanationTr}</p>
              {gp.examples.length > 0 && (
                <div className="mt-2 space-y-1">
                  {gp.examples.map((ex, i) => (
                    <div key={i} className="text-xs">
                      <span className="font-spanish text-ink">{ex.es}</span>
                      <span className="text-ink-soft ml-2">— {ex.tr}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </section>
      )}

      {/* 6. Yazma */}
      {unit.writingPrompts.length > 0 && (
        <section className="card">
          <div className="flex items-center gap-2 mb-3">
            <PenLine size={18} className="text-olive-500" />
            <h2 className="font-semibold text-ink">6. Yazma & Mektup</h2>
          </div>
          <p className="text-sm text-ink-soft mb-3">{unit.writingPrompts[0].promptTr}</p>
          <div className="flex gap-2">
            <button onClick={() => navigate('/escritura')} className="btn-secondary text-sm py-1.5">Yaz</button>
            <button onClick={() => navigate('/cartas')} className="btn-olive text-sm py-1.5">Mektup Modu</button>
          </div>
        </section>
      )}

      {/* 7. Diktasyon */}
      <section className="card">
        <div className="flex items-center gap-2 mb-3">
          <BookMarked size={18} className="text-ink-soft" />
          <h2 className="font-semibold text-ink">7. Diktasyon</h2>
        </div>
        <div className="flex items-center justify-between">
          <p className="text-sm text-ink-soft">Cümleleri dinle ve yaz</p>
          <button onClick={() => navigate('/dictado')} className="btn-secondary text-sm py-1.5">Başla →</button>
        </div>
      </section>

      {/* Complete button */}
      {completionPct >= 80 && !unitProg?.completedAt && (
        <button
          onClick={() => updateUnitProgress(activeUserId, unit.id, 100)}
          className="w-full btn-primary py-3 text-center"
        >
          ÜNİTEYİ TAMAMLA ✓
        </button>
      )}
    </div>
  );
}
