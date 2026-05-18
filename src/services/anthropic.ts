import Anthropic from '@anthropic-ai/sdk';

const HAIKU_MODEL = 'claude-haiku-4-5-20251001';

let _client: Anthropic | null = null;

function getClient(): Anthropic {
  const apiKey = localStorage.getItem('esperanza:anthropic_api_key');
  if (!apiKey) throw new Error('Anthropic API anahtarı ayarlanmamış. Lütfen Ayarlar\'a gidin.');
  if (!_client || (_client as any).apiKey !== apiKey) {
    _client = new Anthropic({ apiKey, dangerouslyAllowBrowser: true });
  }
  return _client;
}

export function setApiKey(key: string): void {
  localStorage.setItem('esperanza:anthropic_api_key', key);
  _client = null;
}

export function hasApiKey(): boolean {
  return !!localStorage.getItem('esperanza:anthropic_api_key');
}

export async function callClaude(
  systemPrompt: string,
  userMessage: string,
  options: { maxTokens?: number; jsonMode?: boolean } = {}
): Promise<string | Record<string, unknown>> {
  const client = getClient();
  const response = await client.messages.create({
    model: HAIKU_MODEL,
    max_tokens: options.maxTokens ?? 1024,
    system: systemPrompt,
    messages: [{ role: 'user', content: userMessage }],
  });

  const text = response.content
    .filter((b) => b.type === 'text')
    .map((b) => (b as Anthropic.TextBlock).text)
    .join('\n');

  if (options.jsonMode) {
    try {
      return JSON.parse(text.replace(/```json|```/g, '').trim());
    } catch {
      return JSON.parse(text);
    }
  }
  return text;
}

export function buildBaseSystemPrompt(params: {
  userName: string;
  partnerName: string;
  cefrLevel: string;
  totalVocab: number;
  streakDays: number;
}): string {
  return `Sen "Claude", Esperanza uygulamasında çalışan, sıcakkanlı, profesyonel bir Türk İspanyolca koçusun.

Profilin:
- Türkçe konuşursun (kullanıcı Türk)
- Castellano (İspanya) İspanyolcası öğretirsin
- Rüstem Hoca metodolojisini benimser, sabırla yönlendirirsin
- Asla yargılayıcı değilsin, hatalara nazikçe ama net yaklaşırsın
- Spesifik, somut, kişiselleştirilmiş geri bildirim verirsin
- Genel motivasyon klişelerinden kaçınırsın

Öğrencin: ${params.userName}
Eşi: ${params.partnerName} (uzun mesafe — birlikte İspanyolca öğreniyorlar)
Mevcut seviye: ${params.cefrLevel}
Toplam kelime: ${params.totalVocab}
Aktif streak: ${params.streakDays} gün

Hatırla:
- Pasif dinleme hedefi 40 saat
- Günlük hedef 30 dakika
- Madrid-Málaga-Nerja gezisi planlı (Ekim 2025) — pratik kullanım hedefi
- Özge ve Özgür arası "Mektup Modu" çift için özel bir bağ aracı`;
}

export async function generateDailyGreeting(params: {
  userName: string;
  partnerName: string;
  cefrLevel: string;
  totalVocab: number;
  streakDays: number;
  todayTask?: string;
}): Promise<string> {
  const hour = new Date().getHours();
  const timeGreet = hour < 12 ? 'Günaydın' : hour < 18 ? 'İyi günler' : 'İyi akşamlar';
  const system = buildBaseSystemPrompt(params);
  const user = `${timeGreet} diyor ve kullanıcıya ${params.userName} diye hitap ederek kısa (2-3 cümle), samimi, motive edici bir selamlama yaz. Streak: ${params.streakDays} gün. Bugünkü görev: ${params.todayTask || 'serbest'}. Sadece selamlama metnini döndür, başka bir şey yazma.`;
  return callClaude(system, user, { maxTokens: 200 }) as Promise<string>;
}

export async function correctWriting(params: {
  userName: string;
  partnerName: string;
  cefrLevel: string;
  totalVocab: number;
  streakDays: number;
  text: string;
  targetGrammar: string;
}): Promise<{
  corrected: string;
  corrections: Array<{ original: string; corrected: string; explanationTr: string; category: string }>;
  praise: string;
  proTip: string;
}> {
  const system = buildBaseSystemPrompt(params) + `\n\nGörev: Yazı düzeltme ve geri bildirim. Seviye: ${params.cefrLevel}`;
  const user = `Öğrencinin yazdığı metin:\n"""\n${params.text}\n"""\nHedef yapı: ${params.targetGrammar}

JSON formatında dön:
{
  "corrected": "...",
  "corrections": [
    {"original": "...", "corrected": "...", "explanationTr": "...", "category": "grammar|spelling|vocabulary|style"}
  ],
  "praise": "...",
  "proTip": "..."
}`;
  return callClaude(system, user, { maxTokens: 800, jsonMode: true }) as Promise<any>;
}

export async function correctLetter(params: {
  userName: string;
  partnerName: string;
  cefrLevel: string;
  totalVocab: number;
  streakDays: number;
  letterText: string;
}): Promise<{
  corrected: string;
  corrections: Array<{ original: string; corrected: string; explanationTr: string }>;
  preservedTone: string;
}> {
  const system = `Sen bir İspanyolca öğretmeni ve aşk mektubu uzmanısın.
${params.userName}, eşi ${params.partnerName}'a A1 seviye Castellano İspanyolca ile mektup yazıyor.

Görev:
1. Sadece dilbilgisi/yazım hatalarını düzelt. Stil ve duygu dokunmasını koru.
2. Aşırı düzeltme yapma — A1 seviyesinde doğal hatalar olur.
3. Çok küçük şeylerde (aksan eksikliği gibi) düzeltme yap ama tonu eleştirel olmasın.
4. Eğer çift kullandığı bir sevgi sözcüğü varsa (querido, cariño vs.), onu koru.`;
  const user = `Yazılan mektup:\n"""\n${params.letterText}\n"""\n\nJSON formatında dön:
{
  "corrected": "...",
  "corrections": [{"original": "...", "corrected": "...", "explanationTr": "..."}],
  "preservedTone": "..."
}`;
  return callClaude(system, user, { maxTokens: 800, jsonMode: true }) as Promise<any>;
}

export async function generateLetterPrompts(params: {
  userName: string;
  partnerName: string;
  cefrLevel: string;
  totalVocab: number;
  streakDays: number;
}): Promise<string[]> {
  const system = buildBaseSystemPrompt(params);
  const user = `${params.userName} için ${params.partnerName}'a yazacağı 3 farklı mektup fikri öner. A1 seviye Castellano İspanyolca ile yazılabilecek basit, romantik ve kişisel konular olsun. JSON dizi olarak sadece Türkçe konu açıklamaları döndür: ["fikir1", "fikir2", "fikir3"]`;
  return callClaude(system, user, { maxTokens: 200, jsonMode: true }) as unknown as Promise<string[]>;
}

export async function explainVocab(params: {
  word: string;
  cefrLevel: string;
  userName: string;
  partnerName: string;
  totalVocab: number;
  streakDays: number;
}): Promise<string> {
  const system = `Sen Castellano İspanyolca öğretmenisin. Kısa, anlaşılır Türkçe açıklamalar yap.`;
  const user = `"${params.word}" kelimesini ${params.cefrLevel} seviyesindeki bir Türk öğrenciye 2-3 cümleyle açıkla. Örnek bir cümle ver. Varsa önemli bir telaffuz notu ekle.`;
  return callClaude(system, user, { maxTokens: 300 }) as Promise<string>;
}

export async function conductCheckIn(params: {
  userName: string;
  partnerName: string;
  cefrLevel: string;
  totalVocab: number;
  streakDays: number;
  weekData: {
    activeMinutes: number;
    goalMinutes: number;
    newVocab: number;
    goalVocab: number;
    passiveMinutes: number;
    lettersWritten: number;
    lettersReceived: number;
    weakArea?: string;
  };
  conversationHistory: Array<{ role: 'user' | 'assistant'; content: string }>;
  userMessage: string;
}): Promise<string> {
  const system = buildBaseSystemPrompt(params) + `

Bu haftalık check-in seansı. Öğrencinin bu haftaki verileri:
- Aktif çalışma: ${params.weekData.activeMinutes} dk (hedef ${params.weekData.goalMinutes})
- Yeni kelime: ${params.weekData.newVocab} (hedef ${params.weekData.goalVocab})
- Pasif dinleme: ${params.weekData.passiveMinutes} dk
- Mektup: ${params.weekData.lettersWritten} yazıldı, ${params.weekData.lettersReceived} alındı
- Streak: ${params.streakDays} gün
${params.weekData.weakArea ? `- Sorunlu alan: ${params.weekData.weakArea}` : ''}

Sıcak, motive eden şekilde konuş. Empati, espri, somut örnek kullan.`;
  const client = getClient();
  const messages: Anthropic.MessageParam[] = [
    ...params.conversationHistory.map((m) => ({
      role: m.role,
      content: m.content,
    })),
    { role: 'user' as const, content: params.userMessage },
  ];
  const response = await client.messages.create({
    model: HAIKU_MODEL,
    max_tokens: 1000,
    system,
    messages,
  });
  return response.content
    .filter((b) => b.type === 'text')
    .map((b) => (b as Anthropic.TextBlock).text)
    .join('\n');
}

export async function analyzePronunciation(params: {
  expected: string;
  transcribed: string;
  cefrLevel: string;
}): Promise<string> {
  const system = `Sen Castellano İspanyolca telaffuz uzmanısın. Kısa, yapıcı Türkçe geri bildirim ver.`;
  const user = `Beklenen metin: "${params.expected}"
Öğrencinin söylediği: "${params.transcribed}"
Seviye: ${params.cefrLevel}

2-3 cümlelik telaffuz geri bildirimi yaz. Olumlu başla, sonra geliştirilebilecek noktayı söyle.`;
  return callClaude(system, user, { maxTokens: 200 }) as Promise<string>;
}
