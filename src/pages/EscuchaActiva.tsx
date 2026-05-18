import { useParams, useNavigate } from 'react-router-dom';
import { useState, useEffect, useRef, useCallback } from 'react';
import { ArrowLeft, Play, Pause, SkipBack, SkipForward, Volume2, RotateCcw, ChevronDown, ChevronUp, BookPlus, Mic2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useUserStore } from '../store/userStore';
import { useProgressStore } from '../store/progressStore';
import { useVocabStore } from '../store/vocabStore';
import { getTextById } from '../data/curriculum';
import { speak, stopSpeaking, ensureVoicesLoaded } from '../services/tts';
import { explainVocab } from '../services/anthropic';
import { cn } from '../lib/utils';
import type { TextSegment, VocabItem } from '../types';
import { useToast } from '../components/ui/Toast';

export default function EscuchaActiva() {
  const { textId } = useParams<{ textId: string }>();
  const navigate = useNavigate();
  const { activeUserId, profiles } = useUserStore();
  const { progress, updateUnitProgress, incrementVocab } = useProgressStore();
  const { addVocab, isLearned } = useVocabStore();
  const { toast } = useToast();

  const text = getTextById(textId || '');
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentSegIdx, setCurrentSegIdx] = useState(-1);
  const [showTranslation, setShowTranslation] = useState(false);
  const [playCount, setPlayCount] = useState(0);
  const [rate, setRate] = useState(1.0);
  const [selectedWord, setSelectedWord] = useState<string | null>(null);
  const [wordExplanation, setWordExplanation] = useState<string>('');
  const [loadingExplanation, setLoadingExplanation] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const startTimeRef = useRef<number>(0);
  const myProg = progress[activeUserId];

  useEffect(() => {
    ensureVoicesLoaded();
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      stopSpeaking();
    };
  }, []);

  const playFromStart = useCallback(() => {
    if (!text) return;
    stopSpeaking();
    if (intervalRef.current) clearInterval(intervalRef.current);
    setCurrentSegIdx(0);
    startTimeRef.current = Date.now();

    const playSegments = (idx: number) => {
      if (idx >= text.segments.length) {
        setIsPlaying(false);
        setCurrentSegIdx(-1);
        setPlayCount((c) => c + 1);
        return;
      }
      setCurrentSegIdx(idx);
      speak(text.segments[idx].text, {
        rate,
        onEnd: () => playSegments(idx + 1),
      });
    };

    setIsPlaying(true);
    playSegments(0);
  }, [text, rate]);

  const stopPlay = () => {
    stopSpeaking();
    if (intervalRef.current) clearInterval(intervalRef.current);
    setIsPlaying(false);
    setCurrentSegIdx(-1);
  };

  const togglePlay = () => {
    if (isPlaying) stopPlay();
    else playFromStart();
  };

  const handleWordClick = async (word: string) => {
    const clean = word.replace(/[¿?!¡.,;:""«»]/g, '').trim();
    if (!clean) return;
    setSelectedWord(clean);
    setWordExplanation('');

    const apiKey = localStorage.getItem('esperanza:anthropic_api_key');
    if (!apiKey) {
      setWordExplanation('API anahtarı ayarlanmamış. Ayarlar\'a gidin.');
      return;
    }
    setLoadingExplanation(true);
    try {
      const explanation = await explainVocab({
        word: clean,
        cefrLevel: myProg.currentLevel,
        userName: profiles[activeUserId].displayName,
        partnerName: profiles[activeUserId === 'ozgur' ? 'ozge' : 'ozgur'].displayName,
        totalVocab: myProg.totalVocab,
        streakDays: myProg.streakDays,
      });
      setWordExplanation(typeof explanation === 'string' ? explanation : String(explanation));
    } catch {
      setWordExplanation('Açıklama yüklenemedi.');
    } finally {
      setLoadingExplanation(false);
    }
  };

  const addWordToVocab = () => {
    if (!selectedWord || !text) return;
    const newItem: VocabItem = {
      id: `v-custom-${selectedWord}-${Date.now()}`,
      es: selectedWord,
      tr: '',
      pos: 'noun',
      ipa: '',
      exampleEs: '',
      exampleTr: '',
      unitId: text.unitId,
      difficulty: 2,
    };
    addVocab(activeUserId, newItem);
    incrementVocab(activeUserId);
    toast(`"${selectedWord}" vocab defterine eklendi!`, 'success');
    setSelectedWord(null);
  };

  const markComplete = () => {
    if (!text) return;
    const unitProg = myProg.unitProgress[text.unitId];
    const existingPct = unitProg?.completionPct || 0;
    updateUnitProgress(activeUserId, text.unitId, Math.min(100, existingPct + 20));
    toast('Metin tamamlandı! ✓', 'success');
    navigate(-1);
  };

  if (!text) {
    return (
      <div className="md:ml-48 text-center py-12 text-ink-soft">
        Metin bulunamadı.
        <button onClick={() => navigate(-1)} className="block mx-auto mt-4 btn-secondary">← Geri</button>
      </div>
    );
  }

  const words = text.transcript.split(/(\s+)/);

  return (
    <div className="space-y-4 md:ml-48 max-w-2xl">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="p-2 hover:bg-cream-200 rounded-full transition-colors">
          <ArrowLeft size={20} className="text-ink-soft" />
        </button>
        <div>
          <p className="text-xs text-ink-soft">{text.unitId.replace('a1-u', 'A1 Ünite ')}</p>
          <h1 className="font-display text-xl text-ink">"{text.title}"</h1>
        </div>
      </div>

      {/* Player controls */}
      <div className="card">
        <div className="flex items-center justify-center gap-4 mb-4">
          <button onClick={() => { stopPlay(); setCurrentSegIdx(0); }} className="p-2 hover:bg-cream-200 rounded-full">
            <SkipBack size={20} className="text-ink-soft" />
          </button>
          <button
            onClick={togglePlay}
            className="w-12 h-12 bg-terracotta-500 hover:bg-terracotta-600 text-white rounded-full flex items-center justify-center shadow-warm transition-colors"
          >
            {isPlaying ? <Pause size={22} /> : <Play size={22} />}
          </button>
          <button onClick={() => { stopPlay(); playFromStart(); }} className="p-2 hover:bg-cream-200 rounded-full">
            <RotateCcw size={18} className="text-ink-soft" />
          </button>
        </div>

        <div className="flex items-center justify-between text-xs text-ink-soft">
          <span>Hız:</span>
          {[0.5, 0.75, 1.0, 1.25].map((r) => (
            <button
              key={r}
              onClick={() => setRate(r)}
              className={cn(
                'px-2 py-1 rounded',
                rate === r ? 'bg-terracotta-500 text-white' : 'hover:bg-cream-200'
              )}
            >
              {r}x
            </button>
          ))}
          <span className="flex items-center gap-1"><Volume2 size={12} /> Ses</span>
        </div>

        <div className="flex justify-between text-xs text-ink-soft mt-2">
          <span>Dinleme sayısı: {'●'.repeat(Math.min(playCount, 5))}{'○'.repeat(Math.max(0, 5 - playCount))} {playCount}/5</span>
          <span>Hedef: 5+ kez</span>
        </div>
      </div>

      {/* Transcript with sync highlight */}
      <div className="card">
        <p className="section-title mb-3">Metin</p>
        <div className="font-spanish text-base leading-relaxed text-ink">
          {text.segments.map((seg, segIdx) => (
            <span key={segIdx}>
              {seg.text.split(/(\s+)/).map((chunk, wi) => {
                const isWord = chunk.trim().length > 0;
                const isHighlighted = segIdx === currentSegIdx;
                return (
                  <span
                    key={wi}
                    onClick={() => isWord && handleWordClick(chunk)}
                    className={cn(
                      isWord && 'cursor-pointer hover:bg-saffron/20 rounded',
                      isHighlighted && 'bg-terracotta-200 rounded px-0.5'
                    )}
                  >
                    {chunk}
                  </span>
                );
              })}
              {segIdx < text.segments.length - 1 ? ' ' : ''}
            </span>
          ))}
        </div>

        <button
          onClick={() => setShowTranslation(!showTranslation)}
          className="flex items-center gap-1 text-xs text-azulejo mt-3"
        >
          {showTranslation ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          Çeviri {showTranslation ? 'Gizle' : 'Göster'}
        </button>

        <AnimatePresence>
          {showTranslation && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="mt-3 pt-3 border-t border-cream-200 text-sm text-ink-soft leading-relaxed">
                {text.translation}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Word popup */}
      <AnimatePresence>
        {selectedWord && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="card border-azulejo border-2"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="font-display text-xl text-azulejo">{selectedWord}</p>
                {loadingExplanation ? (
                  <div className="h-3 bg-cream-200 rounded animate-pulse w-48 mt-2" />
                ) : (
                  <p className="text-sm text-ink-soft mt-1">{wordExplanation}</p>
                )}
              </div>
              <button
                onClick={() => speak(selectedWord, { rate: 0.8 })}
                className="p-1.5 hover:bg-cream-200 rounded-full"
              >
                <Volume2 size={16} className="text-ink-soft" />
              </button>
            </div>
            <div className="flex gap-2 mt-3">
              <button onClick={addWordToVocab} className="btn-primary text-xs py-1.5 flex items-center gap-1">
                <BookPlus size={14} />
                Vocab'a Ekle
              </button>
              <button onClick={() => setSelectedWord(null)} className="btn-ghost text-xs py-1.5">
                Kapat
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Actions */}
      <div className="flex gap-3">
        <button
          onClick={() => navigate(`/lab-pronunciacion/${text.id}`)}
          className="flex-1 btn-secondary flex items-center justify-center gap-2"
        >
          <Mic2 size={16} />
          Sesli Okumaya Geç
        </button>
        {playCount >= 3 && (
          <button onClick={markComplete} className="flex-1 btn-primary">
            Tamamla ✓
          </button>
        )}
      </div>
    </div>
  );
}
