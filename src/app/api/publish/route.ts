import { NextRequest, NextResponse } from 'next/server';
import { Platform } from '@/lib/platforms';

interface PublishBody {
  platform: Platform;
  text: string;
  imageBase64?: string;
  imageMime?: string;
  tokens: {
    tgToken: string; tgChannel: string;
    vkToken: string; vkGroupId: string;
    maxToken: string; maxChatId: string;
  };
}

export async function POST(req: NextRequest) {
  try {
    const body: PublishBody = await req.json();
    const { platform, text, imageBase64, imageMime, tokens } = body;

    switch (platform) {
      case 'telegram': return NextResponse.json(await publishTelegram(text, tokens, imageBase64, imageMime));
      case 'vk':       return NextResponse.json(await publishVK(text, tokens, imageBase64, imageMime));
      case 'max':      return NextResponse.json(await publishMAX(text, tokens));
      case 'dzen':
      case 'vcru':
        return NextResponse.json({ ok: true, manual: true });
      default:
        return NextResponse.json({ ok: false, error: 'Неизвестная платформа' });
    }
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Ошибка публикации';
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}

// ── Telegram ──────────────────────────────────────────────────────────────────

async function publishTelegram(
  text: string,
  tokens: PublishBody['tokens'],
  imageBase64?: string,
  imageMime?: string
) {
  const { tgToken, tgChannel } = tokens;
  if (!tgToken || !tgChannel) return { ok: false, error: 'Нет токена Telegram или ID канала' };

  const baseUrl = `https://api.telegram.org/bot${tgToken}`;

  if (imageBase64 && imageMime) {
    const imgBuffer = Buffer.from(imageBase64, 'base64');
    const form = new FormData();
    form.append('chat_id', tgChannel);
    form.append('caption', text);
    form.append('parse_mode', 'Markdown');
    form.append('photo', new Blob([imgBuffer], { type: imageMime }), 'photo.jpg');
    const r = await fetch(`${baseUrl}/sendPhoto`, { method: 'POST', body: form });
    const d = await r.json();
    return { ok: d.ok, error: d.description };
  }

  const r = await fetch(`${baseUrl}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: tgChannel, text, parse_mode: 'Markdown' }),
  });
  const d = await r.json();
  return { ok: d.ok, error: d.description, postId: d.result?.message_id };
}

// ── VK ────────────────────────────────────────────────────────────────────────

async function publishVK(
  text: string,
  tokens: PublishBody['tokens'],
  imageBase64?: string,
  imageMime?: string
) {
  const { vkToken, vkGroupId } = tokens;
  if (!vkToken || !vkGroupId) return { ok: false, error: 'Нет токена VK или ID группы' };

  let attachments = '';
  if (imageBase64 && imageMime) {
    try {
      attachments = await uploadVKPhoto(vkToken, vkGroupId, imageBase64, imageMime);
    } catch {
      // продолжаем без фото
    }
  }

  const params = new URLSearchParams({
    owner_id: vkGroupId, message: text,
    access_token: vkToken, v: '5.199', from_group: '1',
    ...(attachments ? { attachments } : {}),
  });

  const r = await fetch(`https://api.vk.com/method/wall.post?${params}`);
  const d = await r.json();
  if (d.response) return { ok: true, postId: d.response.post_id };
  return { ok: false, error: `${d.error?.error_code}: ${d.error?.error_msg}` };
}

async function uploadVKPhoto(token: string, groupId: string, imageBase64: string, imageMime: string) {
  const gid = groupId.replace('-', '');

  const s1 = await fetch(
    `https://api.vk.com/method/photos.getWallUploadServer?group_id=${gid}&access_token=${token}&v=5.199`
  ).then(r => r.json());
  const uploadUrl = s1.response.upload_url;

  const form = new FormData();
  form.append('photo', new Blob([Buffer.from(imageBase64, 'base64')], { type: imageMime }), 'photo.jpg');
  const s2 = await fetch(uploadUrl, { method: 'POST', body: form }).then(r => r.json());

  const s3 = await fetch(
    `https://api.vk.com/method/photos.saveWallPhoto?group_id=${gid}&photo=${encodeURIComponent(s2.photo)}&server=${s2.server}&hash=${s2.hash}&access_token=${token}&v=5.199`
  ).then(r => r.json());

  const ph = s3.response[0];
  return `photo${ph.owner_id}_${ph.id}`;
}

// ── MAX ───────────────────────────────────────────────────────────────────────

async function publishMAX(text: string, tokens: PublishBody['tokens']) {
  const { maxToken, maxChatId } = tokens;
  if (!maxToken || !maxChatId) return { ok: false, error: 'Нет токена MAX или ID чата' };

  const r = await fetch('https://botapi.max.ru/messages/sendMessage', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${maxToken}` },
    body: JSON.stringify({ chat_id: maxChatId, text }),
  });
  const d = await r.json();
  return { ok: r.ok, error: d.message };
}
