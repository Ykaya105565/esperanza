import { useNavigate } from 'react-router-dom';
import { Lock, ChevronDown, ChevronRight, CheckCircle2, Circle, MapPin } from 'lucide-react';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useUserStore } from '../store/userStore';
import { useProgressStore } from '../store/progressStore';
import { useSettingsStore } from '../store/settingsStore';
import { A1_UNITS } from '../data/curriculum';
import Progress from '../components/ui/Progress';
import { cn } from '../lib/utils';
import type { CEFRLevel } from '../types';

const CEFR_LEVELS: Array<{ level: CEFRLevel; label: string; city: string; flag: string; unitCount: number; vocabGoal: number; weeks: string }> = [
  { level: 'A1', label: 'Principiante', city: 'İzmir', flag: '🌊', unitCount: 12, vocabGoal: 500, weeks: '6-8 hafta' },
  { level: 'A2', label: 'Elemental', city: 'Mallorca', flag: '🏖️', unitCount: 14, vocabGoal: 1000, weeks: '8-10 hafta' },
  { level: 'B1', label: 'Intermedio', city: 'Barcelona', flag: '🏛️', unitCount: 16, vocabGoal: 2000, weeks: '10-12 hafta' },
  { level: 'B2', label: 'Avanzado', city: 'Madrid', flag: '👑', unitCount: 18, vocabGoal: 4000, weeks: '12-14 hafta' },
  { level: 'C1', label: 'Competente', city: 'Sevilla', flag: '💃', unitCount: 20, vocabGoal: 8000, weeks: '16-18 hafta' },
  { level: 'C2', label: 'Maestría', city: 'Granada', flag: '🎸', unitCount: 22, vocabGoal: 16000, weeks: '20+ hafta' },
];

export default function Niveles() {
  const navigate = useNavigate();
  const { activeUserId } = useUserStore();
  const { progress } = useProgressStore();
  const { settings } = useSettingsStore();
  const myProg = progress[activeUserId];
  const [expanded, setExpanded] = useState<CEFRLevel>('A1');

  const isUnlocked = (level: CEFRLevel) => {
    if (settings.unlockAllLevels) return true;
    const order = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
    const myIdx = order.indexOf(myProg.currentLevel);
    const lvlIdx = order.indexOf(level);
    return lvlIdx <= myIdx;
  };

  return (
    <div className="space-y-4 md:ml-48">
      <div>
        <h1 className="font-display text-3xl text-ink">Camino del Español</h1>
        <p className="text-ink-soft text-sm mt-1">A1'den C2'ye İspanyolca yolculuğun</p>
      </div>

      {CEFR_LEVELS.map(({ level, label, city, flag, unitCount, vocabGoal, weeks }) => {
        const unlocked = isUnlocked(level);
        const isCurrent = myProg.currentLevel === level;
        const isOpen = expanded === level;
        const completedUnits = level === 'A1'
          ? Object.values(myProg.unitProgress).filter((u) => u.completedAt).length
          : 0;
        const units = level === 'A1' ? A1_UNITS : [];

        return (
          <div
            key={level}
            className={cn('card transition-all', !unlocked && 'opacity-60', isCurrent && 'border-terracotta-300 shadow-warm')}
          >
            <button
              className="w-full flex items-center gap-3"
              onClick={() => unlocked && setExpanded(isOpen ? ('' as CEFRLevel) : level)}
              disabled={!unlocked}
            >
              <span className="text-2xl">{flag}</span>
              <div className="flex-1 text-left">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-ink">{level}</span>
                  <span className="text-sm text-ink-soft">— {label}</span>
                  {isCurrent && <span className="badge-terracotta">Şu an</span>}
                  {!unlocked && <Lock size={14} className="text-ink-soft" />}
                </div>
                <div className="flex items-center gap-1.5 text-xs text-ink-soft mt-0.5">
                  <MapPin size={10} />
                  <span>{city}</span>
                  <span>·</span>
                  <span>{unitCount} ünite</span>
                  <span>·</span>
                  <span>{vocabGoal.toLocaleString()} kelime</span>
                  <span>·</span>
                  <span>{weeks}</span>
                </div>
                {unlocked && (
                  <div className="mt-2">
                    <Progress value={completedUnits} max={unitCount} className="h-1.5" />
                    <span className="text-xs text-ink-soft mt-1 block">{completedUnits}/{unitCount} ünite tamamlandı</span>
                  </div>
                )}
              </div>
              {unlocked && (isOpen ? <ChevronDown size={18} className="text-ink-soft" /> : <ChevronRight size={18} className="text-ink-soft" />)}
            </button>

            <AnimatePresence>
              {isOpen && unlocked && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden"
                >
                  <div className="border-t border-cream-200 mt-3 pt-3 space-y-1">
                    {units.length > 0 ? (
                      units.map((unit, i) => {
                        const unitProg = myProg.unitProgress[unit.id];
                        const done = !!unitProg?.completedAt;
                        const inProgress = !!unitProg && !done;
                        const locked = !done && i > 0 && !myProg.unitProgress[units[i - 1].id]?.completedAt && !settings.unlockAllLevels;

                        return (
                          <button
                            key={unit.id}
                            onClick={() => !locked && navigate(`/unidad/${unit.id}`)}
                            disabled={locked}
                            className={cn(
                              'w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-sm transition-colors text-left',
                              done && 'bg-olive-50 text-olive-800',
                              inProgress && 'bg-terracotta-50 text-terracotta-800',
                              !done && !inProgress && !locked && 'hover:bg-cream-100 text-ink',
                              locked && 'text-ink-soft cursor-not-allowed'
                            )}
                          >
                            {done ? (
                              <CheckCircle2 size={18} className="text-olive-500 flex-shrink-0" />
                            ) : locked ? (
                              <Lock size={16} className="text-ink-soft flex-shrink-0" />
                            ) : (
                              <Circle size={18} className={cn('flex-shrink-0', inProgress ? 'text-terracotta-500' : 'text-cream-400')} />
                            )}
                            <div className="flex-1">
                              <span className="font-medium">{unit.order}. {unit.title}</span>
                              <span className="text-xs block text-ink-soft">{unit.titleTr} · {unit.estimatedHours}h</span>
                            </div>
                            {inProgress && (
                              <span className="text-xs text-terracotta-600 font-medium">
                                %{unitProg.completionPct}
                              </span>
                            )}
                            {!locked && !done && <ChevronRight size={14} className="text-ink-soft" />}
                          </button>
                        );
                      })
                    ) : (
                      <p className="text-sm text-ink-soft px-3 py-2">Bu seviyenin üniteleri yakında eklenecek.</p>
                    )}

                    {units.length < unitCount && units.length > 0 && (
                      <p className="text-xs text-ink-soft px-3 py-2">
                        +{unitCount - units.length} ünite yakında...
                      </p>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
