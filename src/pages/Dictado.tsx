import { useState, useRef } from 'react';
import { Volume2, Volume1, ChevronRight, CheckCircle2, XCircle, RotateCcw, Lightbulb } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useUserStore } from '../store/userStore';
import { useProgressStore } from '../store/progressStore';
import { speak } from '../services/tts';
import { wordDiff } from '../utils/levenshtein';
import { DICTATION_SENTENCES } from '../data/curriculum';
import Progress from '../components/ui/Progress';
import { cn } from '../lib/utils';

const TOTAL = 10;

interface SentenceResult {
  expected: string;
  typed: string;
  isCorrect: boolean;
}

export default function Dictado() {
  const { activeUserId } = useUserStore();
  const { progress } = useProgressStore();
  const myProg = progress[activeUserId];

  const sentences = DICTATION_SENTENCES.filter((s) => s.level === myProg.currentLevel).slice(0, TOTAL);
  const [idx, setIdx] = useState(0);
  const [input, setInput] = useState('');
  const [checked, setChecked] = useState(false);
  const [results, setResults] = useState<SentenceResult[]>([]);
  const [rate, setRate] = useState(1.0);
  const [showHint, setShowHint] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const sentence = sentences[idx];
  const isFinished = idx >= sentences.length;
  const correctCount = results.filter((r) => r.isCorrect).length;

  const playCurrent = (r = rate) => {
    if (!sentence) return;
    speak(sentence.es, { rate: r });
  };

  const checkAnswer = () => {
    if (!sentence || !input.trim()) return;
    const normalize = (s: string) => s.toLowerCase().trim().replace(/[¿?!¡.,;:""]/g, '');
    const isCorrect = normalize(input) === normalize(sentence.es);
    setResults((prev) => [...prev, { expected: sentence.es, typed: input, isCorrect }]);
    setChecked(true);
  };

  const next = () => {
    setInput('');
    setChecked(false);
    setShowHint(false);
    setIdx((i) => i + 1);
    setTimeout(() => inputRef.current?.focus(), 100);
  };

  const restart = () => {
    setIdx(0);
    setInput('');
    setChecked(false);
    setResults([]);
    setShowHint(false);
  };

  const diffs = checked && sentence ? wordDiff(sentence.es.toLowerCase(), input.toLowerCase()) : [];

  if (sentences.length === 0) {
    return (
      <div className="md:ml-48 text-center py-12 text-ink-soft">
        <p>Bu seviye için diktasyon cümlesi bulunamadı.</p>
      </div>
    );
  }

  return (
    <div className="space-y-5 md:ml-48 max-w-2xl">
      <div>
        <h1 className="font-display text-3xl text-ink">Dictado</h1>
        <p className="text-sm text-ink-soft">{myProg.currentLevel} Seviye</p>
      </div>

      {isFinished ? (
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="card text-center">
          <CheckCircle2 size={56} className="text-olive-500 mx-auto mb-3" />
          <h2 className="font-display text-2xl text-ink">Diktasyon Bitti!</h2>
          <p className="text-5xl font-bold text-terracotta-500 my-4">{correctCount}/{sentences.length}</p>
          <p className="text-ink-soft">doğru cümle</p>
          <div className="mt-5 space-y-2 text-left">
            {results.map((r, i) => (
              <div key={i} className={cn('p-3 rounded-md text-sm', r.isCorrect ? 'bg-olive-50' : 'bg-red-50')}>
                <div className="flex items-center gap-2 mb-1">
                  {r.isCorrect ? <CheckCircle2 size={14} className="text-olive-500" /> : <XCircle size={14} className="text-burgundy" />}
                  <span className="font-spanish text-ink">{r.expected}</span>
                </div>
                {!r.isCorrect && <p className="text-ink-soft ml-5">Yazdığın: "{r.typed}"</p>}
              </div>
            ))}
          </div>
          <button onClick={restart} className="btn-primary mt-5 flex items-center gap-2 mx-auto">
            <RotateCcw size={16} />
            Tekrar Başla
          </button>
        </motion.div>
      ) : (
        <>
          {/* Progress */}
          <div className="card">
            <div className="flex justify-between text-sm text-ink-soft mb-2">
              <span>Cümle {idx + 1} / {sentences.length}</span>
              <span className="text-olive-600">{correctCount} doğru</span>
            </div>
            <Progress value={idx} max={sentences.length} />
          </div>

          {/* Main dictation card */}
          <div className="card">
            <div className="flex items-center justify-between mb-5">
              <div className="flex gap-3">
                <button
                  onClick={() => playCurrent()}
                  className="flex items-center gap-2 btn-primary"
                >
                  <Volume2 size={18} />
                  Dinle
                </button>
                <button
                  onClick={() => playCurrent(0.7)}
                  className="flex items-center gap-2 btn-secondary"
                >
                  <Volume1 size={18} />
                  Yavaş
                </button>
              </div>
              <div className="flex gap-1 text-xs">
                {[0.6, 0.8, 1.0].map((r) => (
                  <button
                    key={r}
                    onClick={() => setRate(r)}
                    className={cn('px-2 py-1 rounded', rate === r ? 'bg-terracotta-500 text-white' : 'hover:bg-cream-200 text-ink-soft')}
                  >
                    {r}x
                  </button>
                ))}
              </div>
            </div>

            <p className="text-sm text-ink-soft mb-2">Cümleyi dinle ve aşağıya yaz:</p>
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') checked ? next() : checkAnswer();
              }}
              disabled={checked}
              placeholder="Duyduğun cümleyi yaz..."
              className="w-full border-2 border-cream-300 focus:border-terracotta-400 rounded-lg px-4 py-3 text-base font-spanish bg-white outline-none transition-colors"
              autoFocus
            />

            {!checked && (
              <div className="flex gap-2 mt-3">
                <button
                  onClick={() => setShowHint(!showHint)}
                  className="btn-ghost flex items-center gap-1 text-sm"
                >
                  <Lightbulb size={14} />
                  İpucu
                </button>
                <button onClick={checkAnswer} disabled={!input.trim()} className="flex-1 btn-primary">
                  Kontrol Et
                </button>
              </div>
            )}

            <AnimatePresence>
              {showHint && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mt-2 p-2 bg-saffron/10 rounded text-xs text-ink-soft"
                >
                  İpucu: {sentence.tr}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Result */}
          <AnimatePresence>
            {checked && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="card"
              >
                <div className="flex items-center gap-2 mb-3">
                  {results[results.length - 1]?.isCorrect
                    ? <CheckCircle2 size={20} className="text-olive-500" />
                    : <XCircle size={20} className="text-burgundy" />
                  }
                  <span className={cn('font-semibold', results[results.length - 1]?.isCorrect ? 'text-olive-700' : 'text-burgundy')}>
                    {results[results.length - 1]?.isCorrect ? 'Doğru!' : 'Hata var'}
                  </span>
                </div>

                <div className="mb-2">
                  <p className="text-xs text-ink-soft mb-1">Beklenen:</p>
                  <p className="font-spanish text-sm text-ink">{sentence.es}</p>
                </div>

                {!results[results.length - 1]?.isCorrect && (
                  <div className="mb-3">
                    <p className="text-xs text-ink-soft mb-1">Farklar:</p>
                    <p className="font-spanish text-sm">
                      {diffs.map((d, i) => (
                        <span
                          key={i}
                          className={cn(
                            'mr-1',
                            d.status === 'correct' && 'text-olive-700',
                            d.status === 'wrong' && 'text-burgundy font-bold underline decoration-dotted',
                            d.status === 'missing' && 'text-saffron line-through',
                            d.status === 'extra' && 'text-ink-soft italic'
                          )}
                        >
                          {d.word}
                        </span>
                      ))}
                    </p>
                  </div>
                )}

                <p className="text-xs text-ink-soft mb-3">TR: {sentence.tr}</p>

                <button onClick={next} className="w-full btn-primary flex items-center justify-center gap-2">
                  {idx < sentences.length - 1 ? 'Sıradaki' : 'Bitir'}
                  <ChevronRight size={16} />
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </>
      )}
    </div>
  );
}
