import { useState } from 'react';
import { Mail, Send, Inbox, RefreshCw, Sparkles, ChevronLeft, Heart } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useUserStore } from '../store/userStore';
import { useProgressStore } from '../store/progressStore';
import { useLettersStore } from '../store/lettersStore';
import { correctLetter, generateLetterPrompts } from '../services/anthropic';
import { generateId } from '../lib/utils';
import { formatRelative } from '../utils/dateHelpers';
import { useToast } from '../components/ui/Toast';
import UserAvatar from '../components/ui/UserAvatar';
import { cn } from '../lib/utils';
import type { Letter } from '../types';

type Tab = 'inbox' | 'sent' | 'compose';

export default function Cartas() {
  const { activeUserId, profiles } = useUserStore();
  const { progress, incrementLetters } = useProgressStore();
  const { letters, addLetter, markRead, getInbox, getSent } = useLettersStore();
  const { toast } = useToast();

  const partner = activeUserId === 'ozgur' ? 'ozge' : 'ozgur';
  const myProg = progress[activeUserId];
  const inbox = getInbox(activeUserId);
  const sent = getSent(activeUserId);
  const unread = inbox.filter((l) => !l.readAt).length;

  const [tab, setTab] = useState<Tab>('inbox');
  const [selectedLetter, setSelectedLetter] = useState<Letter | null>(null);
  const [letterText, setLetterText] = useState('');
  const [corrected, setCorrected] = useState<{ corrected: string; corrections: any[]; preservedTone: string } | null>(null);
  const [loadingCorrect, setLoadingCorrect] = useState(false);
  const [loadingPrompts, setLoadingPrompts] = useState(false);
  const [prompts, setPrompts] = useState<string[]>([]);
  const [sending, setSending] = useState(false);

  const getAICorrection = async () => {
    const apiKey = localStorage.getItem('esperanza:anthropic_api_key');
    if (!apiKey) { toast('API anahtarı ayarlanmamış.', 'error'); return; }
    setLoadingCorrect(true);
    try {
      const result = await correctLetter({
        userName: profiles[activeUserId].displayName,
        partnerName: profiles[partner].displayName,
        cefrLevel: myProg.currentLevel,
        totalVocab: myProg.totalVocab,
        streakDays: myProg.streakDays,
        letterText,
      });
      setCorrected(result);
    } catch { toast('Düzeltme yüklenemedi.', 'error'); }
    finally { setLoadingCorrect(false); }
  };

  const loadPrompts = async () => {
    const apiKey = localStorage.getItem('esperanza:anthropic_api_key');
    if (!apiKey) {
      setPrompts([
        'Bugün çok özledim seni, nasılsın?',
        'Seninle Madrid\'de hayal kuruyorum.',
        'Mahsun bugün neler yaptı?',
      ]);
      return;
    }
    setLoadingPrompts(true);
    try {
      const result = await generateLetterPrompts({
        userName: profiles[activeUserId].displayName,
        partnerName: profiles[partner].displayName,
        cefrLevel: myProg.currentLevel,
        totalVocab: myProg.totalVocab,
        streakDays: myProg.streakDays,
      });
      setPrompts(Array.isArray(result) ? result : []);
    } catch {
      setPrompts(['Bugün seni çok özledim.', 'Madrid\'i düşünüyorum.', 'Mahsun nasıl?']);
    }
    setLoadingPrompts(false);
  };

  const sendLetter = () => {
    const text = corrected ? corrected.corrected : letterText;
    if (!text.trim()) return;
    setSending(true);
    const letter: Letter = {
      id: generateId(),
      fromUserId: activeUserId,
      toUserId: partner,
      bodyEs: text,
      aiCorrections: corrected?.corrections || [],
      sentAt: new Date().toISOString(),
    };
    addLetter(letter);
    incrementLetters(activeUserId);
    toast(`Mektup ${profiles[partner].displayName}'a gönderildi! 💌`, 'success');
    setLetterText('');
    setCorrected(null);
    setTab('sent');
    setSending(false);
  };

  const openLetter = (l: Letter) => {
    setSelectedLetter(l);
    if (!l.readAt) markRead(l.id);
  };

  if (selectedLetter) {
    return (
      <div className="md:ml-48 max-w-2xl">
        <button onClick={() => setSelectedLetter(null)} className="flex items-center gap-2 text-ink-soft mb-4 hover:text-ink">
          <ChevronLeft size={18} />
          Geri
        </button>
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="card bg-cream-50 border-cream-300 relative"
        >
          <div className="absolute top-4 right-4 text-2xl opacity-20">💌</div>
          <div className="flex items-center gap-3 mb-4">
            <UserAvatar userId={selectedLetter.fromUserId} size="md" />
            <div>
              <p className="font-semibold text-ink">{profiles[selectedLetter.fromUserId].displayName}</p>
              <p className="text-xs text-ink-soft">{formatRelative(selectedLetter.sentAt)}</p>
            </div>
          </div>
          <div className="font-spanish text-base text-ink leading-relaxed whitespace-pre-wrap border-t border-cream-200 pt-4">
            {selectedLetter.bodyEs}
          </div>
          {selectedLetter.aiCorrections.length > 0 && (
            <details className="mt-4">
              <summary className="text-xs text-ink-soft cursor-pointer">AI düzeltmelerini gör ({selectedLetter.aiCorrections.length})</summary>
              <div className="mt-2 space-y-1">
                {selectedLetter.aiCorrections.map((c, i) => (
                  <div key={i} className="text-xs bg-cream-100 p-2 rounded">
                    <span className="line-through text-ink-soft">{c.original}</span>
                    <span className="mx-1 text-ink-soft">→</span>
                    <span className="text-ink font-medium">{c.corrected}</span>
                    {c.explanationTr && <span className="block text-ink-soft mt-0.5">{c.explanationTr}</span>}
                  </div>
                ))}
              </div>
            </details>
          )}
          <button
            onClick={() => { setSelectedLetter(null); setTab('compose'); }}
            className="mt-4 btn-primary flex items-center gap-2"
          >
            <Send size={16} />
            Yanıtla
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="space-y-5 md:ml-48 max-w-2xl">
      <div>
        <h1 className="font-display text-3xl text-ink">💌 Cartas</h1>
        <p className="text-sm text-ink-soft">{profiles[activeUserId].displayName} ↔ {profiles[partner].displayName}</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        <div className="card text-center">
          <p className="text-2xl font-bold text-ink">{myProg.totalLettersWritten}</p>
          <p className="text-xs text-ink-soft">Gönderilen</p>
        </div>
        <div className="card text-center">
          <p className="text-2xl font-bold text-ink">{inbox.length}</p>
          <p className="text-xs text-ink-soft">Alınan</p>
        </div>
        <div className="card text-center">
          <p className="text-2xl font-bold text-terracotta-500">{unread}</p>
          <p className="text-xs text-ink-soft">Okunmamış</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-cream-200 rounded-lg p-1">
        {([['inbox', `Gelen (${unread > 0 ? unread : inbox.length})`, Inbox], ['sent', `Gönderilen (${sent.length})`, Send], ['compose', 'Yeni Mektup', Mail]] as const).map(([t, label, Icon]) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={cn(
              'flex-1 flex items-center justify-center gap-1.5 py-2 rounded-md text-sm font-medium transition-colors',
              tab === t ? 'bg-white text-ink shadow-sm' : 'text-ink-soft hover:text-ink'
            )}
          >
            <Icon size={14} />
            {label}
          </button>
        ))}
      </div>

      {/* Inbox */}
      {tab === 'inbox' && (
        <div className="space-y-2">
          {inbox.length === 0 ? (
            <div className="card text-center py-8 text-ink-soft">
              <Heart size={32} className="mx-auto mb-2 opacity-30" />
              <p>Henüz mektup yok. Senin gönderini bekliyor...</p>
            </div>
          ) : (
            inbox.map((l) => (
              <button
                key={l.id}
                onClick={() => openLetter(l)}
                className={cn(
                  'w-full card text-left flex items-start gap-3 hover:shadow-card-hover transition-shadow',
                  !l.readAt && 'border-terracotta-300 bg-terracotta-50'
                )}
              >
                <UserAvatar userId={l.fromUserId} size="md" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <p className="font-semibold text-ink">{profiles[l.fromUserId].displayName}</p>
                    <p className="text-xs text-ink-soft">{formatRelative(l.sentAt)}</p>
                  </div>
                  <p className="text-sm text-ink-soft mt-0.5 truncate">{l.bodyEs}</p>
                  {!l.readAt && <span className="badge-terracotta mt-1">YENİ</span>}
                </div>
              </button>
            ))
          )}
        </div>
      )}

      {/* Sent */}
      {tab === 'sent' && (
        <div className="space-y-2">
          {sent.length === 0 ? (
            <div className="card text-center py-8 text-ink-soft">
              <p>Henüz mektup göndermedin.</p>
              <button onClick={() => setTab('compose')} className="btn-primary mt-3 mx-auto block">İlk Mektubu Yaz</button>
            </div>
          ) : (
            sent.map((l) => (
              <button
                key={l.id}
                onClick={() => openLetter(l)}
                className="w-full card text-left flex items-start gap-3 hover:shadow-card-hover transition-shadow"
              >
                <Send size={16} className="text-ink-soft mt-1 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between">
                    <span className="text-sm text-ink-soft">→ {profiles[l.toUserId].displayName}</span>
                    <span className="text-xs text-ink-soft">{formatRelative(l.sentAt)}</span>
                  </div>
                  <p className="text-sm text-ink mt-0.5 truncate">{l.bodyEs}</p>
                </div>
              </button>
            ))
          )}
        </div>
      )}

      {/* Compose */}
      {tab === 'compose' && (
        <div className="space-y-4">
          <div className="card">
            <div className="flex items-center gap-3 mb-4">
              <UserAvatar userId={activeUserId} size="sm" />
              <span className="text-ink-soft text-sm">→</span>
              <UserAvatar userId={partner} size="sm" />
              <span className="text-sm font-medium text-ink">{profiles[partner].displayName}</span>
            </div>

            <textarea
              value={letterText}
              onChange={(e) => { setLetterText(e.target.value); setCorrected(null); }}
              placeholder={`Querida/o ${profiles[partner].displayName},...`}
              rows={8}
              className="w-full resize-none font-spanish text-base text-ink border border-cream-300 rounded-md px-3 py-2.5 outline-none focus:border-terracotta-400 placeholder-cream-400 leading-relaxed"
            />
          </div>

          {/* Prompt ideas */}
          <div>
            <button
              onClick={loadPrompts}
              disabled={loadingPrompts}
              className="text-sm text-azulejo flex items-center gap-1"
            >
              {loadingPrompts ? <RefreshCw size={14} className="animate-spin" /> : <Sparkles size={14} />}
              Fikir öner
            </button>
            {prompts.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {prompts.map((p, i) => (
                  <button
                    key={i}
                    onClick={() => setLetterText((t) => t ? `${t} ${p}` : p)}
                    className="badge bg-cream-200 text-ink text-xs hover:bg-cream-300"
                  >
                    {p}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Correction feedback */}
          <AnimatePresence>
            {corrected && (
              <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="card bg-olive-50 border-olive-200">
                <p className="section-title mb-2">✅ AI Düzeltmesi</p>
                <p className="font-spanish text-sm text-ink leading-relaxed">{corrected.corrected}</p>
                {corrected.corrections.length > 0 && (
                  <div className="mt-3 space-y-1">
                    {corrected.corrections.map((c, i) => (
                      <div key={i} className="text-xs text-ink-soft">
                        <span className="line-through">{c.original}</span> → <span className="font-medium text-ink">{c.corrected}</span>
                        {c.explanationTr && <span className="ml-2">({c.explanationTr})</span>}
                      </div>
                    ))}
                  </div>
                )}
                <p className="text-xs text-ink-soft mt-2 italic">{corrected.preservedTone}</p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Actions */}
          <div className="flex gap-3">
            <button
              onClick={getAICorrection}
              disabled={loadingCorrect || !letterText.trim()}
              className="flex-1 btn-secondary flex items-center justify-center gap-2"
            >
              {loadingCorrect ? <RefreshCw size={16} className="animate-spin" /> : <Sparkles size={16} />}
              AI Düzelt
            </button>
            <button
              onClick={sendLetter}
              disabled={!letterText.trim() || sending}
              className="flex-1 btn-primary flex items-center justify-center gap-2"
            >
              <Send size={16} />
              Gönder
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
