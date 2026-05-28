'use client';
import { useState } from 'react';
import { Send, Copy, ExternalLink, Check, Loader2, AlertCircle } from 'lucide-react';
import { PLATFORMS, Platform } from '@/lib/platforms';

interface Props {
  platform: Platform;
  text: string;
  onChange: (text: string) => void;
  onPublish: () => Promise<void>;
  status: 'idle' | 'publishing' | 'success' | 'error' | 'manual_copied';
  error?: string;
}

export default function PlatformCard({ platform, text, onChange, onPublish, status, error }: Props) {
  const cfg = PLATFORMS[platform];
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const charCount = text.length;
  const isLong = platform === 'dzen' || platform === 'vcru';
  const warnCount = isLong ? 1500 : 500;
  const maxCount = isLong ? 8000 : 2000;

  return (
    <div className="flex flex-col gap-3">
      {/* Textarea */}
      <div className="relative">
        <textarea
          value={text}
          onChange={e => onChange(e.target.value)}
          className="w-full resize-none rounded-xl border border-gray-200 p-3.5 text-sm leading-relaxed text-gray-800 focus:outline-none focus:border-gray-400 placeholder:text-gray-300 transition-colors"
          style={{ minHeight: isLong ? '320px' : '180px' }}
          placeholder={`Текст для ${cfg.name}...`}
        />
        <div className={`absolute bottom-3 right-3 text-xs tabular-nums ${
          charCount > maxCount ? 'text-red-400' : charCount > warnCount ? 'text-amber-400' : 'text-gray-300'
        }`}>
          {charCount.toLocaleString('ru')}
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2">
        {cfg.manual ? (
          <>
            <button
              onClick={handleCopy}
              className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl border border-gray-200 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-all"
            >
              {copied ? <><Check size={15} className="text-green-500" /> Скопировано</> : <><Copy size={15} /> Скопировать</>}
            </button>
            <a
              href={cfg.editorUrl} target="_blank" rel="noopener noreferrer"
              className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl border border-gray-200 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-all"
            >
              <ExternalLink size={15} /> Открыть редактор
            </a>
          </>
        ) : (
          <button
            onClick={onPublish}
            disabled={status === 'publishing' || status === 'success'}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-medium transition-all ${
              status === 'success'
                ? 'bg-green-500 text-white'
                : status === 'error'
                ? 'bg-red-50 border border-red-200 text-red-600 hover:bg-red-100'
                : 'bg-gray-900 text-white hover:bg-gray-700 disabled:opacity-50'
            }`}
          >
            {status === 'publishing' && <Loader2 size={15} className="animate-spin" />}
            {status === 'success'    && <Check size={15} />}
            {status === 'error'      && <AlertCircle size={15} />}
            {status === 'idle'       && <Send size={15} />}
            {status === 'publishing' ? 'Публикую...' :
             status === 'success'    ? 'Опубликовано!' :
             status === 'error'      ? (error || 'Ошибка') :
             `Опубликовать в ${cfg.name}`}
          </button>
        )}
      </div>

      {status === 'error' && error && (
        <p className="text-xs text-red-500 px-1">{error}</p>
      )}
      {cfg.manual && (
        <p className="text-xs text-gray-400 px-1">
          У {cfg.name} нет публичного API — скопируй текст и вставь вручную
        </p>
      )}
    </div>
  );
}
