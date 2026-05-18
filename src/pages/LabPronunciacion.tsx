import { useParams, useNavigate } from 'react-router-dom';
import { useState, useRef } from 'react';
import { ArrowLeft, Volume2, Mic, MicOff, RotateCcw, ChevronRight, CheckCircle2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { useUserStore } from '../store/userStore';
import { useProgressStore } from '../store/progressStore';
import { getTextById } from '../data/curriculum';
import { speak, stopSpeaking } from '../services/tts';
import { startRecognition, stopRecognition, isSTTSupported } from '../services/stt';
import { analyzePronunciation } from '../services/anthropic';
import { similarity, wordDiff } from '../utils/levenshtein';
import { cn } from '../lib/utils';
import Progress from '../components/ui/Progress';
import { useToast } from '../components/ui/Toast';

type Step = 'listen' | 'shadow' | 'analyze';

interface SegmentResult {
  segIdx: number;
  expected: string;
  transcribed: string;
  score: number;
  feedback?: string;
}

export default function LabPronunciacion() {
  const { textId } = useParams<{ textId: string }>();
  const navigate = useNavigate();
  const { activeUserId, profiles } = useUserStore();
  const { progress } = useProgressStore();
  const { toast } = useToast();

  const text = getTextById(textId || '');
  const [step, setStep] = useState<Step>('listen');
  const [segIdx, setSegIdx] = useState(0);
  const [recording, setRecording] = useState(false);
  const [transcribed, setTranscribed] = useState('');
  const [results, setResults] = useState<SegmentResult[]>([]);
  const [loadingFeedback, setLoadingFeedback] = useState(false);
  const myProg = progress[activeUserId];

  if (!text) {
    return (
      <div className="md:ml-48 text-center py-12 text-ink-soft">
        Metin bulunamadı.
        <button onClick={() => navigate(-1)} className="block mx-auto mt-4 btn-secondary">← Geri</button>
      </div>
    );
  }

  const currentSeg = text.segments[segIdx];
  const currentResult = results[segIdx];
  const allDone = segIdx >= text.segments.length;
  const avgScore = results.length > 0
    ? results.reduce((s, r) => s + r.score, 0) / results.length
    : 0;

  const playOriginal = (idx = segIdx) => {
    if (!text.segments[idx]) return;
    speak(text.segments[idx].text, { rate: 0.85 });
  };

  const startRecord = () => {
    if (!isSTTSupported()) {
      toast('Tarayıcınız ses tanıma desteklemiyor.', 'error');
      return;
    }
    setTranscribed('');
    setRecording(true);
    startRecognition(
      (t, isFinal) => {
        setTranscribed(t);
        if (isFinal) {
          stopRecognition();
          setRecording(false);
          analyzeResult(t);
        }
      },
      () => setRecording(false)
    );
  };

  const stopRecord = () => {
    stopRecognition();
    setRecording(false);
    if (transcribed) analyzeResult(transcribed);
  };

  const analyzeResult = async (spoken: string) => {
    const expected = currentSeg.text;
    const score = similarity(expected, spoken);
    const result: SegmentResult = { segIdx, expected, transcribed: spoken, score };

    const apiKey = localStorage.getItem('esperanza:anthropic_api_key');
    if (apiKey) {
      setLoadingFeedback(true);
      try {
        const feedback = await analyzePronunciation({
          expected,
          transcribed: spoken,
          cefrLevel: myProg.currentLevel,
        });
        result.feedback = typeof feedback === 'string' ? feedback : String(feedback);
      } catch { /* skip */ }
      setLoadingFeedback(false);
    }

    setResults((prev) => {
      const next = [...prev];
      next[segIdx] = result;
      return next;
    });
  };

  const nextSegment = () => {
    setTranscribed('');
    if (segIdx < text.segments.length - 1) {
      setSegIdx((i) => i + 1);
      setStep('shadow');
    } else {
      setSegIdx(text.segments.length);
    }
  };

  const wordDiffs = currentResult
    ? wordDiff(currentResult.expected, currentResult.transcribed)
    : [];

  return (
    <div className="space-y-4 md:ml-48 max-w-2xl">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="p-2 hover:bg-cream-200 rounded-full">
          <ArrowLeft size={20} className="text-ink-soft" />
        </button>
        <div>
          <p className="text-xs text-ink-soft">Sesli Okuma Lab</p>
          <h1 className="font-display text-xl text-ink">"{text.title}"</h1>
        </div>
      </div>

      {/* Progress bar */}
      <div className="card">
        <div className="flex justify-between text-xs text-ink-soft mb-1">
          <span>Cümle {Math.min(segIdx + 1, text.segments.length)} / {text.segments.length}</span>
          <span>Ortalama: %{Math.round(avgScore * 100)}</span>
        </div>
        <Progress value={Math.min(segIdx, text.segments.length)} max={text.segments.length} />
      </div>

      {allDone ? (
        /* Final score */
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="card text-center">
          <CheckCircle2 size={48} className="text-olive-500 mx-auto mb-3" />
          <h2 className="font-display text-2xl text-ink">Tamamlandı!</h2>
          <p className="text-ink-soft mt-1">Genel telaffuz skorun</p>
          <p className="text-5xl font-bold text-terracotta-500 my-3">%{Math.round(avgScore * 100)}</p>
          {avgScore >= 0.85 && <p className="text-olive-600 font-semibold">Harika! Hedef olan %85'i aştın!</p>}
          {avgScore < 0.85 && <p className="text-ink-soft">Hedef: %85. Tekrar dene!</p>}
          <div className="flex gap-3 mt-5 justify-center">
            <button onClick={() => { setSegIdx(0); setResults([]); setStep('listen'); }} className="btn-secondary">
              <RotateCcw size={16} />
              Tekrar
            </button>
            <button onClick={() => navigate(-1)} className="btn-primary">
              Üniteye Dön →
            </button>
          </div>
        </motion.div>
      ) : (
        <>
          {/* Step 1: Listen */}
          <div className={cn('card', step !== 'listen' && 'opacity-60')}>
            <div className="flex items-center gap-2 mb-3">
              <span className={cn('w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold', step === 'listen' ? 'bg-terracotta-500 text-white' : 'bg-cream-200 text-ink-soft')}>1</span>
              <p className="font-semibold text-ink">Dinle</p>
            </div>
            <div className="font-spanish text-lg text-center bg-cream-50 rounded-md p-4 mb-3">
              "{currentSeg?.text}"
            </div>
            <button
              onClick={() => { playOriginal(); setStep('shadow'); }}
              className="w-full btn-primary flex items-center justify-center gap-2"
            >
              <Volume2 size={18} />
              Orijinali Dinle
            </button>
          </div>

          {/* Step 2: Shadow / Record */}
          <div className={cn('card', step === 'listen' && 'opacity-40')}>
            <div className="flex items-center gap-2 mb-3">
              <span className={cn('w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold', step === 'shadow' ? 'bg-terracotta-500 text-white' : 'bg-cream-200 text-ink-soft')}>2</span>
              <p className="font-semibold text-ink">Söyle (Shadowing)</p>
            </div>
            <div className="font-spanish text-lg text-center bg-cream-50 rounded-md p-4 mb-3">
              "{currentSeg?.text}"
            </div>
            <div className="flex gap-3 justify-center">
              <button
                onClick={() => playOriginal()}
                className="p-3 hover:bg-cream-200 rounded-full border border-cream-300"
                title="Tekrar dinle"
              >
                <Volume2 size={18} className="text-ink-soft" />
              </button>
              <button
                onClick={recording ? stopRecord : startRecord}
                className={cn(
                  'w-16 h-16 rounded-full flex items-center justify-center shadow-warm transition-colors',
                  recording ? 'bg-red-500 text-white animate-pulse-red' : 'bg-terracotta-500 hover:bg-terracotta-600 text-white'
                )}
              >
                {recording ? <MicOff size={28} /> : <Mic size={28} />}
              </button>
            </div>
            {recording && <p className="text-center text-sm text-ink-soft mt-2">Kaydediliyor...</p>}
            {transcribed && !recording && (
              <div className="mt-3 p-3 bg-cream-50 rounded-md text-sm text-ink-soft text-center">
                Duyulan: "{transcribed}"
              </div>
            )}
          </div>

          {/* Step 3: Result */}
          {currentResult && (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="card">
              <div className="flex items-center gap-2 mb-3">
                <span className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold bg-terracotta-500 text-white">3</span>
                <p className="font-semibold text-ink">Analiz</p>
              </div>

              <div className="flex items-center justify-between mb-3">
                <span className="text-ink-soft text-sm">Skor</span>
                <span className={cn('text-2xl font-bold', currentResult.score >= 0.85 ? 'text-olive-600' : currentResult.score >= 0.65 ? 'text-saffron' : 'text-burgundy')}>
                  %{Math.round(currentResult.score * 100)}
                </span>
              </div>

              <Progress
                value={currentResult.score * 100}
                max={100}
                fillClassName={currentResult.score >= 0.85 ? 'bg-olive-500' : currentResult.score >= 0.65 ? 'bg-saffron' : 'bg-burgundy'}
              />

              {wordDiffs.length > 0 && (
                <div className="mt-3 p-3 bg-cream-50 rounded-md font-spanish text-sm leading-relaxed">
                  {wordDiffs.map((d, i) => (
                    <span
                      key={i}
                      className={cn(
                        'mr-1',
                        d.status === 'correct' && 'text-olive-700',
                        d.status === 'wrong' && 'text-burgundy font-semibold underline decoration-dotted',
                        d.status === 'missing' && 'text-saffron line-through',
                        d.status === 'extra' && 'text-ink-soft'
                      )}
                    >
                      {d.word}
                    </span>
                  ))}
                </div>
              )}

              {loadingFeedback ? (
                <div className="mt-3 h-4 bg-cream-200 rounded animate-pulse" />
              ) : currentResult.feedback && (
                <div className="mt-3 p-3 bg-terracotta-50 rounded-md text-sm text-ink-soft">
                  <span className="font-semibold text-ink">AI Notu: </span>
                  {currentResult.feedback}
                </div>
              )}

              <div className="flex gap-2 mt-4">
                <button onClick={() => { setTranscribed(''); analyzeResult(''); setResults((p) => { const n = [...p]; delete n[segIdx]; return n; }); }} className="btn-ghost flex items-center gap-1 text-sm">
                  <RotateCcw size={14} />
                  Tekrar
                </button>
                <button onClick={nextSegment} className="flex-1 btn-primary flex items-center justify-center gap-1">
                  {segIdx < text.segments.length - 1 ? 'Sıradaki Cümle' : 'Bitir'}
                  <ChevronRight size={16} />
                </button>
              </div>
            </motion.div>
          )}
        </>
      )}
    </div>
  );
}
