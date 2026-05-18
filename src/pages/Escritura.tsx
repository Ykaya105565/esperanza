import { useState } from 'react';
import { PenLine, Sparkles, History, RefreshCw, Check, Mail } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useUserStore } from '../store/userStore';
import { useProgressStore } from '../store/progressStore';
import { useLettersStore } from '../store/lettersStore';
import { correctWriting } from '../services/anthropic';
import { A1_WRITING_PROMPTS } from '../data/curriculum';
import { countWords, generateId } from '../lib/utils';
import { useToast } from '../components/ui/Toast';
import Progress from '../components/ui/Progress';
import { cn } from '../lib/utils';
import type { WritingEntry } from '../types';

interface WritingFeedback {
  corrected: string;
  corrections: Array<{ original: string; corrected: string; explanationTr: string; category: string }>;
  praise: string;
  proTip: string;
}

export default function Escritura() {
  const navigate = useNavigate();
  const { activeUserId, profiles } = useUserStore();
  const { progress } = useProgressStore();
  const { addWriting, getWritings } = useLettersStore();
  const { toast } = useToast();

  const myProg = progress[activeUserId];
  const writings = getWritings(activeUserId);
  const prompts = A1_WRITING_PROMPTS.filter((p) => p.level === myProg.currentLevel);
  const [promptIdx, setPromptIdx] = useState(0);
  const [text, setText] = useState('');
  const [feedback, setFeedback] = useState<WritingFeedback | null>(null);
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);
  const [showHistory, setShowHistory] = useState(false);

  const currentPrompt = prompts[promptIdx] || prompts[0];
  const wordCount = countWords(text);

  const getCorrections = async () => {
    if (!text.trim()) return;
    const apiKey = localStorage.getItem('esperanza:anthropic_api_key');
    if (!apiKey) {
      toast('API anahtarı ayarlanmamış. Ayarlar\'a gidin.', 'error');
      return;
    }
    setLoading(true);
    try {
      const result = await correctWriting({
        userName: profiles[activeUserId].displayName,
        partnerName: profiles[activeUserId === 'ozgur' ? 'ozge' : 'ozgur'].displayName,
        cefrLevel: myProg.currentLevel,
        totalVocab: myProg.totalVocab,
        streakDays: myProg.streakDays,
        text,
        targetGrammar: currentPrompt?.targetGrammar.join(', ') || '',
      });
      setFeedback(result);
    } catch (e) {
      toast('AI düzeltme yüklenemedi.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const saveEntry = () => {
    const entry: WritingEntry = {
      id: generateId(),
      userId: activeUserId,
      promptId: currentPrompt?.id,
      text,
      correctedText: feedback?.corrected,
      feedback: feedback ? `${feedback.praise} ${feedback.proTip}` : undefined,
      wordCount,
      createdAt: new Date().toISOString(),
      isLetter: false,
    };
    addWriting(activeUserId, entry);
    setSaved(true);
    toast('Yazın kaydedildi!', 'success');
  };

  const reset = () => {
    setText('');
    setFeedback(null);
    setSaved(false);
    setPromptIdx((i) => (i + 1) % prompts.length);
  };

  const categoryColor: Record<string, string> = {
    grammar: 'text-burgundy bg-red-50',
    spelling: 'text-saffron bg-yellow-50',
    vocabulary: 'text-azulejo bg-blue-50',
    style: 'text-olive-700 bg-olive-50',
  };

  return (
    <div className="space-y-5 md:ml-48 max-w-2xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl text-ink">Mi Cuaderno</h1>
          <p className="text-sm text-ink-soft">Yazma Defteri</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setShowHistory(!showHistory)} className="btn-ghost flex items-center gap-1 text-sm">
            <History size={16} />
            Geçmiş ({writings.length})
          </button>
          <button onClick={() => navigate('/cartas')} className="btn-olive flex items-center gap-1 text-sm">
            <Mail size={16} />
            Mektup
          </button>
        </div>
      </div>

      {/* History panel */}
      <AnimatePresence>
        {showHistory && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
            <div className="card">
              <p className="section-title mb-3">Önceki Yazılar</p>
              {writings.length === 0 ? (
                <p className="text-sm text-ink-soft">Henüz yazı yok.</p>
              ) : (
                <div className="space-y-2 max-h-48 overflow-y-auto scrollbar-hide">
                  {writings.slice(0, 5).map((w) => (
                    <div key={w.id} className="p-3 bg-cream-50 rounded-md">
                      <p className="text-sm text-ink line-clamp-2">{w.text}</p>
                      <p className="text-xs text-ink-soft mt-1">{w.wordCount} kelime · {new Date(w.createdAt).toLocaleDateString('tr-TR')}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Today's prompt */}
      {currentPrompt && (
        <div className="card bg-terracotta-50 border-terracotta-100">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <p className="section-title mb-1">Bugünün Yazma Konusu</p>
              <p className="font-spanish text-ink">{currentPrompt.prompt}</p>
              <p className="text-ink-soft text-sm mt-1">{currentPrompt.promptTr}</p>
              <p className="text-xs text-ink-soft mt-2">Hedef: ~{currentPrompt.expectedLength} kelime</p>
            </div>
            <button onClick={reset} className="p-1.5 hover:bg-terracotta-100 rounded-full ml-2">
              <RefreshCw size={14} className="text-terracotta-600" />
            </button>
          </div>
        </div>
      )}

      {/* Writing area */}
      <div className="card">
        <textarea
          value={text}
          onChange={(e) => { setText(e.target.value); setSaved(false); setFeedback(null); }}
          placeholder="İspanyolca yazmaya başla..."
          rows={8}
          className="w-full resize-none font-spanish text-base text-ink border-none outline-none bg-transparent placeholder-cream-400 leading-relaxed"
        />
        <div className="flex items-center justify-between mt-2 pt-2 border-t border-cream-200">
          <span className={cn('text-xs', wordCount >= (currentPrompt?.expectedLength || 50) ? 'text-olive-600' : 'text-ink-soft')}>
            {wordCount} kelime
            {currentPrompt && ` / hedef ${currentPrompt.expectedLength}`}
          </span>
          {currentPrompt && (
            <Progress
              value={wordCount}
              max={currentPrompt.expectedLength}
              className="w-24 h-1"
              fillClassName="bg-olive-400"
            />
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-3">
        <button
          onClick={getCorrections}
          disabled={loading || !text.trim()}
          className="flex-1 btn-primary flex items-center justify-center gap-2"
        >
          {loading ? (
            <><RefreshCw size={16} className="animate-spin" />Düzeltiliyor...</>
          ) : (
            <><Sparkles size={16} />AI Düzelt</>
          )}
        </button>
        {feedback && !saved && (
          <button onClick={saveEntry} className="btn-olive flex items-center gap-1">
            <Check size={16} />
            Kaydet
          </button>
        )}
      </div>

      {/* AI Feedback */}
      <AnimatePresence>
        {feedback && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
            {/* Corrected text */}
            <div className="card">
              <p className="section-title mb-2">✅ Düzeltilmiş Metin</p>
              <p className="font-spanish text-sm text-ink leading-relaxed whitespace-pre-wrap">{feedback.corrected}</p>
            </div>

            {/* Corrections */}
            {feedback.corrections.length > 0 && (
              <div className="card">
                <p className="section-title mb-3">📝 Düzeltmeler</p>
                <div className="space-y-2">
                  {feedback.corrections.map((c, i) => (
                    <div key={i} className={cn('flex gap-3 p-2 rounded-md text-sm', categoryColor[c.category] || 'bg-cream-50')}>
                      <div className="flex-1">
                        <span className="line-through text-ink-soft">{c.original}</span>
                        <span className="mx-2">→</span>
                        <span className="font-semibold">{c.corrected}</span>
                        <p className="text-xs text-ink-soft mt-0.5">{c.explanationTr}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Praise + tip */}
            <div className="card">
              <p className="text-sm text-olive-700 font-semibold mb-1">⭐ {feedback.praise}</p>
              <p className="text-sm text-ink-soft">💡 {feedback.proTip}</p>
            </div>

            <button onClick={reset} className="w-full btn-secondary flex items-center justify-center gap-2">
              <PenLine size={16} />
              Yeni Yazı
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
