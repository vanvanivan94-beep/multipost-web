export type Platform = 'telegram' | 'vk' | 'max' | 'dzen' | 'vcru';

export interface PlatformConfig {
  name: string;
  short: string;
  color: string;
  bgColor: string;
  manual: boolean;
  editorUrl?: string;
  description: string;
}

export interface TokenConfig {
  anthropicKey: string;
  tgToken: string;
  tgChannel: string;
  vkToken: string;
  vkGroupId: string;
  maxToken: string;
  maxChatId: string;
}

export interface PostResult {
  ok: boolean;
  manual?: boolean;
  error?: string;
  url?: string;
  postId?: string | number;
}

export const PLATFORMS: Record<Platform, PlatformConfig> = {
  telegram: {
    name: 'Telegram', short: 'TG',
    color: '#229ED9', bgColor: '#E8F4FB',
    manual: false, description: 'Пост для канала',
  },
  vk: {
    name: 'VK', short: 'VK',
    color: '#0077FF', bgColor: '#E5F0FF',
    manual: false, description: 'Пост на стену группы',
  },
  max: {
    name: 'MAX', short: 'MAX',
    color: '#FF6B00', bgColor: '#FFF0E5',
    manual: false, description: 'Пост в канал',
  },
  dzen: {
    name: 'Dzen', short: 'DZ',
    color: '#1a1a1a', bgColor: '#F0F0EE',
    manual: true, editorUrl: 'https://dzen.ru/profile/editor/new-article',
    description: 'Статья (вручную)',
  },
  vcru: {
    name: 'VC.ru', short: 'VC',
    color: '#2563EB', bgColor: '#EEF2FF',
    manual: true, editorUrl: 'https://vc.ru/editor',
    description: 'Статья (вручную)',
  },
};

export const PLATFORM_PROMPTS: Record<Platform, string> = {
  telegram: `Напиши пост для Telegram-канала.
ТЕМА: {topic}
ТОНАЛЬНОСТЬ: {tone}
{context}
Требования: 300–1200 символов, умеренные эмодзи, Markdown (*жирный*, _курсив_), призыв к действию в конце.
Верни ТОЛЬКО текст поста без пояснений.`,

  vk: `Напиши пост для группы ВКонтакте.
ТЕМА: {topic}
ТОНАЛЬНОСТЬ: {tone}
{context}
Требования: 500–1500 символов, эмодзи уместны, 3–5 хэштегов в конце, без Markdown.
Верни ТОЛЬКО текст поста без пояснений.`,

  max: `Напиши короткий пост для мессенджера MAX.
ТЕМА: {topic}
ТОНАЛЬНОСТЬ: {tone}
{context}
Требования: 150–600 символов, разговорный стиль, можно эмодзи.
Верни ТОЛЬКО текст поста без пояснений.`,

  dzen: `Напиши статью для платформы Дзен.
ТЕМА: {topic}
ТОНАЛЬНОСТЬ: {tone}
{context}
Требования: 2000–5000 символов, структура: введение → 3–4 раздела с подзаголовками → вывод, публицистический стиль, без эмодзи, SEO-ключевые слова.
Верни ТОЛЬКО текст статьи без пояснений.`,

  vcru: `Напиши статью для VC.ru.
ТЕМА: {topic}
ТОНАЛЬНОСТЬ: {tone}
{context}
Требования: 3000–7000 символов, деловой аналитический стиль, структура: лид → разделы с подзаголовками → вывод + CTA, без эмодзи, можно цифры и кейсы.
Верни ТОЛЬКО текст статьи без пояснений.`,
};
