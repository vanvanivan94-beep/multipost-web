# 🚀 Multipost Web

Веб-приложение для генерации и публикации постов в **Telegram · VK · MAX · Dzen · VC.ru**.

Открывается на любом устройстве — iPhone, Android, компьютер.

---

## Деплой на Vercel (бесплатно, ~3 минуты)

### 1. Залей код на GitHub
```bash
git init
git add .
git commit -m "init"
gh repo create multipost-web --public --push
```
Или вручную: создай репозиторий на github.com и залей файлы.

### 2. Задеплой на Vercel
1. Зайди на [vercel.com](https://vercel.com) → Sign in with GitHub
2. Нажми **Add New Project** → выбери репозиторий `multipost-web`
3. Framework Preset: **Next.js** (определится автоматически)
4. Нажми **Deploy** — готово!

Vercel даст тебе адрес вида `multipost-web-xxxx.vercel.app` — открывай с любого устройства.

### Опционально: Anthropic ключ на сервере
В Vercel → Settings → Environment Variables добавь:
```
ANTHROPIC_API_KEY = sk-ant-...
```
Тогда ключ не нужно вводить в интерфейсе каждый раз.

---

## Запуск локально

```bash
npm install
npm run dev
# открой http://localhost:3000
```

---

## Стек

- **Next.js 14** (App Router)
- **TypeScript**
- **Tailwind CSS**
- **Anthropic SDK** — генерация текстов через Claude
- API маршруты для публикации (серверная сторона — токены не светятся в браузере)

---

## Получение токенов

| Платформа | Где получить |
|-----------|-------------|
| Anthropic | [console.anthropic.com](https://console.anthropic.com) → API Keys |
| Telegram  | @BotFather → `/newbot`, добавь бота в канал как администратора |
| VK        | [vk.com/dev](https://vk.com/dev) → Standalone app → Implicit Flow (scope: wall,groups,offline) |
| MAX       | [biz.mail.ru/botapi](https://biz.mail.ru/botapi) |
| Dzen / VC.ru | API нет — тексты копируются вручную |

Токены хранятся в `localStorage` браузера — на сервер не передаются (кроме Anthropic key при генерации).
