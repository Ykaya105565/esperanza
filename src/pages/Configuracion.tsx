import { useState } from 'react';
import { Key, Cloud, Moon, Sun, Unlock, Bug, Eye, EyeOff, RefreshCw, Check, Trash2 } from 'lucide-react';
import { useSettingsStore } from '../store/settingsStore';
import { useUserStore } from '../store/userStore';
import { useProgressStore } from '../store/progressStore';
import { setApiKey as setAnthropicKey, hasApiKey } from '../services/anthropic';
import { setJsonBinCredentials, hasJsonBinCredentials, pushToJsonBin, pullFromJsonBin, buildSyncPayload, applyRemotePayload } from '../services/jsonbin';
import { useToast } from '../components/ui/Toast';
import UserAvatar from '../components/ui/UserAvatar';
import { cn } from '../lib/utils';

export default function Configuracion() {
  const { settings, toggleTheme, updateSettings } = useSettingsStore();
  const { profiles, updateProfile } = useUserStore();
  const { progress } = useProgressStore();
  const { toast } = useToast();

  const [anthropicKey, setAnthropicKeyInput] = useState('');
  const [jsonbinKey, setJsonbinKeyInput] = useState('');
  const [jsonbinBinId, setJsonbinBinIdInput] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [savedKey, setSavedKey] = useState(false);

  const saveAnthropicKey = () => {
    if (!anthropicKey.trim()) return;
    setAnthropicKey(anthropicKey.trim());
    setSavedKey(true);
    setAnthropicKeyInput('');
    toast('Anthropic API anahtarı kaydedildi!', 'success');
  };

  const saveJsonBin = () => {
    if (!jsonbinBinId.trim() || !jsonbinKey.trim()) return;
    setJsonBinCredentials(jsonbinBinId.trim(), jsonbinKey.trim());
    setJsonbinBinIdInput('');
    setJsonbinKeyInput('');
    toast('JSONBin ayarları kaydedildi!', 'success');
  };

  const syncNow = async () => {
    if (!hasJsonBinCredentials()) {
      toast('JSONBin ayarları eksik.', 'error');
      return;
    }
    setSyncing(true);
    try {
      await pushToJsonBin(buildSyncPayload());
      toast('Veri buluta yüklendi! ✓', 'success');
    } catch {
      toast('Senkronizasyon başarısız.', 'error');
    }
    setSyncing(false);
  };

  const pullNow = async () => {
    if (!hasJsonBinCredentials()) {
      toast('JSONBin ayarları eksik.', 'error');
      return;
    }
    setSyncing(true);
    try {
      const data = await pullFromJsonBin();
      if (data) {
        applyRemotePayload(data);
        window.location.reload();
      } else {
        toast('Bulutta veri bulunamadı.', 'error');
      }
    } catch {
      toast('İndirme başarısız.', 'error');
    }
    setSyncing(false);
  };

  return (
    <div className="space-y-6 md:ml-48 max-w-xl">
      <div>
        <h1 className="font-display text-3xl text-ink">Configuración</h1>
        <p className="text-sm text-ink-soft">Ayarlar</p>
      </div>

      {/* User profiles */}
      <section className="card">
        <p className="section-title mb-4">Profiller</p>
        <div className="space-y-3">
          {(['ozgur', 'ozge'] as const).map((uid) => {
            const prof = profiles[uid];
            const prog = progress[uid];
            return (
              <div key={uid} className="flex items-center gap-3 p-3 bg-cream-50 rounded-md">
                <UserAvatar userId={uid} size="md" />
                <div className="flex-1">
                  <p className="font-semibold text-ink">{prof.fullName}</p>
                  <p className="text-xs text-ink-soft">
                    {prof.cefrLevel} · {prog.totalVocab} kelime · {prog.streakDays} gün seri
                  </p>
                </div>
                <span className={cn('badge', uid === 'ozgur' ? 'badge-terracotta' : 'badge-olive')}>
                  {uid === 'ozgur' ? 'Terracotta' : 'Zeytin'}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Anthropic API Key */}
      <section className="card">
        <div className="flex items-center gap-2 mb-4">
          <Key size={18} className="text-terracotta-500" />
          <p className="section-title">Anthropic API Anahtarı</p>
          {hasApiKey() && <span className="badge-olive ml-auto">✓ Kayıtlı</span>}
        </div>
        <p className="text-xs text-ink-soft mb-3">
          claude.ai/settings adresinden API anahtarınızı alın. Anahtar şifreli olarak yerel olarak saklanır.
        </p>
        <div className="flex gap-2">
          <div className="flex-1 relative">
            <input
              type={showKey ? 'text' : 'password'}
              value={anthropicKey}
              onChange={(e) => { setAnthropicKeyInput(e.target.value); setSavedKey(false); }}
              placeholder="sk-ant-..."
              className="w-full border border-cream-300 rounded-md px-3 py-2 text-sm bg-white outline-none focus:border-terracotta-400 pr-10"
            />
            <button
              type="button"
              onClick={() => setShowKey(!showKey)}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-ink-soft"
            >
              {showKey ? <EyeOff size={14} /> : <Eye size={14} />}
            </button>
          </div>
          <button
            onClick={saveAnthropicKey}
            disabled={!anthropicKey.trim()}
            className={cn('btn-primary flex items-center gap-1', savedKey && 'bg-olive-500')}
          >
            {savedKey ? <Check size={16} /> : <Key size={16} />}
            Kaydet
          </button>
        </div>
      </section>

      {/* JSONBin sync */}
      <section className="card">
        <div className="flex items-center gap-2 mb-4">
          <Cloud size={18} className="text-azulejo" />
          <p className="section-title">JSONBin.io Senkronizasyon</p>
          {hasJsonBinCredentials() && <span className="badge-olive ml-auto">✓ Bağlı</span>}
        </div>
        <p className="text-xs text-ink-soft mb-3">
          jsonbin.io üzerinden iki cihaz arasında senkronizasyon. Bin ID ve Master Key girin.
        </p>
        <div className="space-y-2 mb-3">
          <input
            type="text"
            value={jsonbinBinId}
            onChange={(e) => setJsonbinBinIdInput(e.target.value)}
            placeholder="Bin ID (64f...)"
            className="w-full border border-cream-300 rounded-md px-3 py-2 text-sm bg-white outline-none focus:border-azulejo"
          />
          <input
            type="password"
            value={jsonbinKey}
            onChange={(e) => setJsonbinKeyInput(e.target.value)}
            placeholder="$2a$10$... (Master Key)"
            className="w-full border border-cream-300 rounded-md px-3 py-2 text-sm bg-white outline-none focus:border-azulejo"
          />
          <button onClick={saveJsonBin} disabled={!jsonbinBinId.trim() || !jsonbinKey.trim()} className="w-full btn-secondary">
            JSONBin Kaydet
          </button>
        </div>
        {hasJsonBinCredentials() && (
          <div className="flex gap-2">
            <button onClick={syncNow} disabled={syncing} className="flex-1 btn-primary flex items-center justify-center gap-2 text-sm">
              {syncing ? <RefreshCw size={14} className="animate-spin" /> : <Cloud size={14} />}
              Buluta Yükle
            </button>
            <button onClick={pullNow} disabled={syncing} className="flex-1 btn-secondary flex items-center justify-center gap-2 text-sm">
              {syncing ? <RefreshCw size={14} className="animate-spin" /> : <RefreshCw size={14} />}
              Buluttan Al
            </button>
          </div>
        )}
      </section>

      {/* Theme */}
      <section className="card">
        <p className="section-title mb-4">Tema</p>
        <button
          onClick={toggleTheme}
          className="flex items-center gap-3 w-full p-3 bg-cream-50 rounded-md hover:bg-cream-100 transition-colors"
        >
          {settings.theme === 'dark' ? <Moon size={20} className="text-azulejo" /> : <Sun size={20} className="text-saffron" />}
          <span className="font-medium text-ink">{settings.theme === 'dark' ? 'Karanlık Mod' : 'Aydınlık Mod'}</span>
          <span className="ml-auto text-ink-soft text-sm">Değiştir</span>
        </button>
      </section>

      {/* Advanced */}
      <section className="card">
        <p className="section-title mb-4">Gelişmiş</p>
        <div className="space-y-3">
          <label className="flex items-center gap-3 cursor-pointer">
            <div className={cn('w-10 h-6 rounded-full transition-colors relative', settings.unlockAllLevels ? 'bg-terracotta-500' : 'bg-cream-300')}
              onClick={() => updateSettings({ unlockAllLevels: !settings.unlockAllLevels })}>
              <div className={cn('absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-transform', settings.unlockAllLevels ? 'left-5' : 'left-1')} />
            </div>
            <div>
              <p className="font-medium text-ink flex items-center gap-1"><Unlock size={14} />Tüm Seviyeleri Aç</p>
              <p className="text-xs text-ink-soft">Test/geliştirme modunda tüm ünitelere erişim</p>
            </div>
          </label>

          <label className="flex items-center gap-3 cursor-pointer">
            <div className={cn('w-10 h-6 rounded-full transition-colors relative', settings.debugMode ? 'bg-terracotta-500' : 'bg-cream-300')}
              onClick={() => updateSettings({ debugMode: !settings.debugMode })}>
              <div className={cn('absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-transform', settings.debugMode ? 'left-5' : 'left-1')} />
            </div>
            <div>
              <p className="font-medium text-ink flex items-center gap-1"><Bug size={14} />Debug Modu</p>
              <p className="text-xs text-ink-soft">Geliştirici bilgilerini göster</p>
            </div>
          </label>
        </div>
      </section>

      {/* About */}
      <section className="card bg-cream-50 text-center">
        <p className="font-display text-xl text-terracotta-600">Esperanza</p>
        <p className="text-xs text-ink-soft mt-1">Özgür & Özge için — Castellano İspanyolca</p>
        <p className="text-xs text-ink-soft mt-0.5">v1.0 · 2026-05-18</p>
        <p className="text-xs text-ink-soft mt-2">Rüstem Hoca metodolojisi × CEFR × AI koçluk</p>
      </section>
    </div>
  );
}
