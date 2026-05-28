'use client';
import { useState } from 'react';
import { X, Eye, EyeOff, Check } from 'lucide-react';
import type { TokenConfig } from '@/lib/platforms';

interface Props {
  tokens: TokenConfig;
  onSave: (t: TokenConfig) => void;
  onClose: () => void;
}

interface Field { key: keyof TokenConfig; label: string; placeholder: string; secret?: boolean; help?: string; }

const FIELDS: Field[] = [
  { key: 'anthropicKey', label: 'Anthropic API Key', placeholder: 'sk-ant-...', secret: true, help: 'console.anthropic.com → API Keys' },
  { key: 'tgToken',     label: 'Telegram Bot Token', placeholder: '123456:ABCdef...', secret: true, help: '@BotFather → /newbot' },
  { key: 'tgChannel',   label: 'Telegram Channel ID', placeholder: '@mychannel или -100123456789', help: 'Добавь бота в канал как администратора' },
  { key: 'vkToken',     label: 'VK Access Token', placeholder: 'vkxxxxxxxx...', secret: true, help: 'vk.com/dev → Standalone app → Implicit Flow' },
  { key: 'vkGroupId',   label: 'VK Group ID', placeholder: '-123456789', help: 'ID группы со знаком минус' },
  { key: 'maxToken',    label: 'MAX Bot Token', placeholder: '...', secret: true, help: 'biz.mail.ru/botapi' },
  { key: 'maxChatId',   label: 'MAX Chat ID', placeholder: '...', help: 'ID канала/чата в MAX' },
];

export default function SettingsModal({ tokens, onSave, onClose }: Props) {
  const [form, setForm] = useState<TokenConfig>({ ...tokens });
  const [visible, setVisible] = useState<Record<string, boolean>>({});
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    onSave(form);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/30 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] flex flex-col shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <div>
            <h2 className="font-semibold text-gray-900">Настройки API</h2>
            <p className="text-xs text-gray-400 mt-0.5">Токены сохраняются локально в браузере</p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400">
            <X size={18} />
          </button>
        </div>

        {/* Fields */}
        <div className="overflow-y-auto px-5 py-4 space-y-4">
          {FIELDS.map(f => (
            <div key={f.key}>
              <label className="block text-xs font-medium text-gray-600 mb-1">{f.label}</label>
              <div className="relative">
                <input
                  type={f.secret && !visible[f.key] ? 'password' : 'text'}
                  value={form[f.key]}
                  onChange={e => setForm(prev => ({ ...prev, [f.key]: e.target.value }))}
                  placeholder={f.placeholder}
                  className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 pr-9 focus:outline-none focus:border-blue-400 font-mono placeholder:font-sans placeholder:text-gray-300"
                />
                {f.secret && (
                  <button
                    onClick={() => setVisible(v => ({ ...v, [f.key]: !v[f.key] }))}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-300 hover:text-gray-500"
                  >
                    {visible[f.key] ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                )}
              </div>
              {f.help && <p className="text-xs text-gray-400 mt-1">{f.help}</p>}
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="px-5 py-4 border-t border-gray-100">
          <button
            onClick={handleSave}
            className={`w-full py-2.5 rounded-xl text-sm font-medium transition-all flex items-center justify-center gap-2 ${
              saved ? 'bg-green-500 text-white' : 'bg-gray-900 text-white hover:bg-gray-700'
            }`}
          >
            {saved ? <><Check size={16} /> Сохранено!</> : 'Сохранить токены'}
          </button>
        </div>
      </div>
    </div>
  );
}
