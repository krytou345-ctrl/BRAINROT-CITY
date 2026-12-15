BRAINROT CITY — Telegram Stars backend для Netlify

Содержимое:
- index.html — исходная игра с обработчиком обновления баланса после оплаты
- netlify/functions — серверные функции создания счёта, чтения баланса и Telegram webhook
- supabase/schema.sql — таблицы и SQL-функция начисления BG
- netlify.toml — маршрутизация /api/*

ВАЖНО:
1. Это включает backend для приёма оплаты и начисления купленных BG.
2. Остальная игровая экономика HTML пока хранит баланс локально (localStorage). Это НЕ защищает траты/заработок от подмены. Не называйте всю экономику игры серверно-защищённой.
3. Секреты не помещать в HTML, GitHub публичные репозитории или чат.

Переменные Netlify (Functions / Live app):
BOT_TOKEN
SUPABASE_URL
SUPABASE_SERVICE_ROLE_KEY
TELEGRAM_WEBHOOK_SECRET

TELEGRAM_WEBHOOK_SECRET — случайная строка 32+ символов из букв, цифр, "_" или "-".
После добавления/изменения переменных нужно запустить новый deploy.

Порядок:
1. Загрузить ВСЕ файлы архива в GitHub-репозиторий (или deploy через Netlify CLI).
   В корне репозитория должны лежать index.html и netlify.toml, а папка netlify должна быть на верхнем уровне.
2. Подключить репозиторий к Netlify и выполнить deploy.
3. Применить supabase/schema.sql в Supabase SQL Editor (если ещё не применял этот SQL).
4. Настроить Telegram webhook на:
   https://ВАШ-САЙТ.netlify.app/.netlify/functions/telegram-webhook
   Использовать Telegram Bot API setWebhook с secret_token равным TELEGRAM_WEBHOOK_SECRET.
5. Проверить оплату небольшим количеством Stars.

Webhook можно зарегистрировать через Telegram Bot API:
https://api.telegram.org/botВАШ_BOT_TOKEN/setWebhook
Параметры запроса:
url = https://ВАШ-САЙТ.netlify.app/.netlify/functions/telegram-webhook
secret_token = значение TELEGRAM_WEBHOOK_SECRET

Никогда не отправляйте BOT_TOKEN или SUPABASE_SERVICE_ROLE_KEY кому-либо.

