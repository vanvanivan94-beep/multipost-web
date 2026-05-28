'use client';
import { useState } from 'react';
import { Settings, Wand2, Send, ChevronDown, Loader2 } from 'lucide-react';
import { PLATFORMS, Platform } from '@/lib/platforms';
import { useTokens } from '@/lib/useTokens';
import SettingsModal from '@/components/SettingsModal';
import ImageUpload from '@/components/ImageUpload';
import PlatformCard from '@/components/PlatformCard';

type PubStatus = 'idle' | 'publishing' | 'success' | 'error';
type GenStatus = 'idle' | 'generating' | 'done' | 'error';

const ALL_PLATFORMS = Object.keys(PLATFORMS) as Platform[];

export default function Home() {
  const { tokens, save: saveTokens, loaded } = useTokens();
  const [showSettings, setShowSettings] = useState(false);

  // Form
  const [topic, setTopic] = useState('');
  const [tone, setTone] = useState('');
  const [context, setContext] = useState('');
  const [showExtra, setShowExtra] = useState(false);

  // Image
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [imageMime, setImageMime] = useState('');
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [imageName, setImageName] = useState('');

  // Platforms
  const [activePlatforms, setActivePlatforms] = useState<Set<Platform>>(new Set(ALL_PLATFORMS));

  // Generated texts
  const [texts, setTexts] = useState<Partial<Record<Platform, string>>>({});
  const [genStatuses, setGenStatuses] = useState<Partial<Record<Platform, GenStatus>>>({});
  const [activeTab, setActiveTab] = useState<Platform>('telegram');
  const [hasGenerated, setHasGenerated] = useState(false);

  // Publish statuses
  const [pubStatuses, setPubStatuses] = useState<Partial<Record<Platform, PubStatus>>>({});
  const [pubErrors, setPubErrors] = useState<Partial<Record<Platform, string>>>({});

  const togglePlatform = (p: Platform) => {
    setActivePlatforms(prev => {
      const next = new Set(prev);
      if (next.has(p)) { if (next.size > 1) next.delete(p); }
      else next.add(p);
      return next;
    });
  };

  const generate = async () => {
    if (!topic.trim()) return;
    if (!tokens.anthropicKey) { setShowSettings(true); return; }

    setHasGenerated(true);
    setTexts({});
    setPubStatuses({});
    setPubErrors({});

    const platforms = ALL_PLATFORMS.filter(p => activePlatforms.has(p));
    const initStatuses: Partial<Record<Platform, GenStatus>> = {};
    platforms.forEach(p => { initStatuses[p] = 'generating'; });
    setGenStatuses(initStatuses);
    setActiveTab(platforms[0]);

    for (const platform of platforms) {
      try {
        const res = await fetch('/api/generate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            topic, tone: tone || undefined,
            context: context || undefined,
            platform, apiKey: tokens.anthropicKey,
          }),
        });
        const data = await res.json();
        if (data.text) {
          setTexts(prev => ({ ...prev, [platform]: data.text }));
          setGenStatuses(prev => ({ ...prev, [platform]: 'done' }));
        } else {
          setGenStatuses(prev => ({ ...prev, [platform]: 'error' }));
        }
      } catch {
        setGenStatuses(prev => ({ ...prev, [platform]: 'error' }));
      }
    }
  };

  const publishOne = async (platform: Platform) => {
    const text = texts[platform];
    if (!text) return;

    setPubStatuses(prev => ({ ...prev, [platform]: 'publishing' }));
    setPubErrors(prev => ({ ...prev, [platform]: undefined }));

    try {
      const res = await fetch('/api/publish', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          platform, text,
          imageBase64: imageBase64 || undefined,
          imageMime: imageMime || undefined,
          tokens: {
            tgToken: tokens.tgToken, tgChannel: tokens.tgChannel,
            vkToken: tokens.vkToken, vkGroupId: tokens.vkGroupId,
            maxToken: tokens.maxToken, maxChatId: tokens.maxChatId,
          },
        }),
      });
      const data = await res.json();
      if (data.ok) {
        setPubStatuses(prev => ({ ...prev, [platform]: 'success' }));
      } else {
        setPubStatuses(prev => ({ ...prev, [platform]: 'error' }));
        setPubErrors(prev => ({ ...prev, [platform]: data.error || 'Ошибка' }));
      }
    } catch (e) {
      setPubStatuses(prev => ({ ...prev, [platform]: 'error' }));
      setPubErrors(prev => ({ ...prev, [platform]: 'Сетевая ошибка' }));
    }
  };

  const publishAll = async () => {
    const platforms = ALL_PLATFORMS.filter(p => activePlatforms.has(p) && texts[p]);
    for (const p of platforms) await publishOne(p);
  };

  const donePlatforms = ALL_PLATFORMS.filter(p => activePlatforms.has(p) && genStatuses[p] === 'done');
  const anyGenerating = ALL_PLATFORMS.some(p => genStatuses[p] === 'generating');

  if (!loaded) return null;

  return (
    <div className="min-h-screen bg-[#f5f5f3]">
      {showSettings && (
        <SettingsModal tokens={tokens} onSave={saveTokens} onClose={() => setShowSettings(false)} />
      )}

      {/* Header */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-40">
        <div className="max-w-2xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-gray-900 flex items-center justify-center">
              <Send size={14} className="text-white" />
            </div>
            <span className="font-semibold text-gray-900">Multipost</span>
            <span className="text-xs text-gray-400 hidden sm:block">— публикация в 5 источниках</span>
          </div>
          <button
            onClick={() => setShowSettings(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-200 text-sm text-gray-600 hover:bg-gray-50 transition-all"
          >
            <Settings size={14} />
            <span className="hidden sm:inline">API-токены</span>
          </button>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-6 space-y-4">

        {/* Topic */}
        <div className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm">
          <label className="block text-xs font-medium text-gray-500 mb-2">Тема поста</label>
          <textarea
            value={topic}
            onChange={e => setTopic(e.target.value)}
            placeholder="Например: Как AI меняет маркетинг в 2025 году"
            rows={2}
            className="w-full resize-none text-sm text-gray-800 placeholder:text-gray-300 focus:outline-none leading-relaxed"
          />

          {/* Extra fields toggle */}
          <button
            onClick={() => setShowExtra(v => !v)}
            className="mt-2 flex items-center gap-1 text-xs text-gray-400 hover:text-gray-600 transition-colors"
          >
            <ChevronDown size={13} className={`transition-transform ${showExtra ? 'rotate-180' : ''}`} />
            {showExtra ? 'Скрыть' : 'Тональность и контекст'}
          </button>

          {showExtra && (
            <div className="mt-3 pt-3 border-t border-gray-100 space-y-3">
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1.5">Тональность</label>
                <input
                  type="text" value={tone} onChange={e => setTone(e.target.value)}
                  placeholder="Профессиональный, дружелюбный..."
                  className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:border-gray-400"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1.5">Дополнительный контекст</label>
                <input
                  type="text" value={context} onChange={e => setContext(e.target.value)}
                  placeholder="Аудитория, продукт, детали..."
                  className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:border-gray-400"
                />
              </div>
            </div>
          )}
        </div>

        {/* Image */}
        <div className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm">
          <ImageUpload
            imageUrl={imageUrl} imageName={imageName}
            onSelect={(b64, mime, name, url) => {
              setImageBase64(b64); setImageMime(mime);
              setImageName(name); setImageUrl(url);
            }}
            onClear={() => { setImageBase64(null); setImageMime(''); setImageName(''); setImageUrl(null); }}
          />
        </div>

        {/* Platforms */}
        <div className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm">
          <label className="block text-xs font-medium text-gray-500 mb-3">Платформы</label>
          <div className="flex flex-wrap gap-2">
            {ALL_PLATFORMS.map(p => {
              const cfg = PLATFORMS[p];
              const active = activePlatforms.has(p);
              return (
                <button
                  key={p}
                  onClick={() => togglePlatform(p)}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-medium transition-all border ${
                    active
                      ? 'border-transparent text-white shadow-sm'
                      : 'border-gray-200 text-gray-500 bg-white hover:bg-gray-50'
                  }`}
                  style={active ? { backgroundColor: cfg.color } : {}}
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${active ? 'bg-white/60' : 'bg-gray-300'}`} />
                  {cfg.name}
                  <span className={`text-xs ${active ? 'text-white/60' : 'text-gray-400'}`}>{cfg.description}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Generate button */}
        <button
          onClick={generate}
          disabled={!topic.trim() || anyGenerating}
          className="w-full py-3.5 rounded-2xl bg-gray-900 text-white font-medium flex items-center justify-center gap-2 hover:bg-gray-700 disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-sm text-sm"
        >
          {anyGenerating
            ? <><Loader2 size={16} className="animate-spin" /> Генерирую тексты...</>
            : <><Wand2 size={16} /> {hasGenerated ? 'Пересгенерировать' : 'Сгенерировать тексты'}</>
          }
        </button>

        {/* Results */}
        {hasGenerated && donePlatforms.length > 0 && (
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            {/* Tab bar */}
            <div className="flex overflow-x-auto border-b border-gray-100 px-4 pt-4 gap-1 no-scrollbar">
              {ALL_PLATFORMS.filter(p => activePlatforms.has(p)).map(p => {
                const cfg = PLATFORMS[p];
                const st = genStatuses[p];
                const isActive = activeTab === p;
                return (
                  <button
                    key={p}
                    onClick={() => setActiveTab(p)}
                    disabled={st !== 'done'}
                    className={`flex items-center gap-1.5 px-3.5 py-2 rounded-t-lg text-sm font-medium whitespace-nowrap transition-all border-b-2 -mb-px ${
                      isActive
                        ? 'border-gray-900 text-gray-900 bg-white'
                        : st === 'generating'
                        ? 'border-transparent text-gray-400 cursor-wait'
                        : st === 'error'
                        ? 'border-transparent text-red-400'
                        : 'border-transparent text-gray-400 hover:text-gray-700'
                    }`}
                  >
                    {st === 'generating' && <Loader2 size={12} className="animate-spin" />}
                    {cfg.short}
                  </button>
                );
              })}
            </div>

            {/* Active post */}
            <div className="p-4">
              {donePlatforms.includes(activeTab) ? (
                <PlatformCard
                  key={activeTab}
                  platform={activeTab}
                  text={texts[activeTab] || ''}
                  onChange={t => setTexts(prev => ({ ...prev, [activeTab]: t }))}
                  onPublish={() => publishOne(activeTab)}
                  status={pubStatuses[activeTab] || 'idle'}
                  error={pubErrors[activeTab]}
                />
              ) : (
                <div className="flex items-center justify-center py-12 text-gray-400 text-sm gap-2">
                  <Loader2 size={16} className="animate-spin" />
                  Генерирую текст для {PLATFORMS[activeTab]?.name}...
                </div>
              )}
            </div>

            {/* Publish all */}
            {donePlatforms.length > 1 && (
              <div className="px-4 pb-4 pt-0">
                <button
                  onClick={publishAll}
                  className="w-full py-2.5 rounded-xl border border-gray-200 text-sm font-medium text-gray-700 hover:bg-gray-50 flex items-center justify-center gap-2 transition-all"
                >
                  <Send size={14} />
                  Опубликовать на всех платформах сразу
                </button>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
