# Инструкция по развёртыванию EMETUM на Beget VPS и подключению почты Beget

Сайт, личный кабинет клиента (`/cabinet`), панель собственника (`/admin`), база данных SQLite и почтовые уведомления работают на едином сервере **Node.js 22+**.

---

## 1. Требования к серверу (Beget VPS)

- ОС: Ubuntu 22.04 / 24.04 или Debian 12
- **Node.js 22 LTS и новее** (используется встроенный модуль `node:sqlite`, внешняя СУБД не требуется)
- **Nginx** с SSL-сертификатом Let's Encrypt (обратный прокси на порт `3000`)
- Менеджер процессов **PM2** (или `systemd`) для автозапуска приложения

---

## 2. Настройка почты Beget (SMTP)

1. В панели управления Beget откройте раздел **Почта** и создайте служебный почтовый ящик на вашем домене, например `noreply@emetum.ru` (и при необходимости рабочий ящик для приёма уведомлений собственнику, например `hello@emetum.ru`).
2. Задайте надёжный пароль для ящика `noreply@emetum.ru`.
3. Настройки подключения Beget SMTP (используются в `.env`):
   - `SMTP_HOST=smtp.beget.com`
   - `SMTP_PORT=465`
   - `SMTP_SECURE=true`
   - `SMTP_USER=noreply@emetum.ru`
   - `SMTP_PASS=пароль_от_ящика`
   - `SMTP_FROM="EMETUM <noreply@emetum.ru>"`
   - `INQUIRY_NOTIFY_EMAIL=hello@emetum.ru`

Пока `SMTP_USER` и `SMTP_PASS` не заполнены (например, до переезда на боевой домен), сайт и личные кабинеты продолжают работать штатно, а попытки отправки фиксируются в разделе **«Журнал писем»** админки.

---

## 3. Установка и настройка переменных окружения (`.env`)

Скопируйте проект на VPS, перейдите в каталог проекта и выполните:

```bash
npm ci
cp .env.example .env
```

Заполните `.env` своими боевыми значениями (секреты хранятся только на сервере, префикс `VITE_` только у публичных контактов):

```dotenv
# Публичные контакты на сайте
VITE_SITE_URL="https://emetum.ru"
VITE_CONTACT_EMAIL="hello@emetum.ru"
VITE_TELEGRAM_HANDLE="@emetum_team"
VITE_WHATSAPP_NUMBER=""
VITE_LEGAL_INFO=""

# Серверные параметры (Beget VPS)
PUBLIC_SITE_URL="https://emetum.ru"
DATABASE_PATH="./data/emetum.sqlite"

# Почта Beget SMTP
SMTP_HOST="smtp.beget.com"
SMTP_PORT="465"
SMTP_SECURE="true"
SMTP_USER="noreply@emetum.ru"
SMTP_PASS="ЗАМЕНИТЕ_НА_ПАРОЛЬ_ПОЧТЫ"
SMTP_FROM="EMETUM <noreply@emetum.ru>"
INQUIRY_NOTIFY_EMAIL="hello@emetum.ru"

# Собственник проекта (опционально; если оставить пустым, при первом заходе на /login
# отобразится форма однократной регистрации кабинета собственника)
ADMIN_EMAIL=""
ADMIN_PASSCODE=""
```

---

## 4. Сборка и запуск в production

```bash
npm run build
NODE_ENV=production npm start
```

Для постоянной работы в фоне через PM2:

```bash
npm install -g pm2
NODE_ENV=production pm2 start "node server.ts" --name emetum
pm2 save
pm2 startup
```

Проверка работоспособности сервера:

```bash
curl -s http://127.0.0.1:3000/api/health
# Ожидается: {"status":"ok","db":"ready","smtpConfigured":true}
```

---

## 5. Настройка Nginx (HTTPS и заголовки прокси)

В конфигурации виртуального хоста Nginx обязательно передавайте `X-Forwarded-Proto` и `X-Forwarded-Host` — они нужны для защищённых сессионных cookie и корректных ссылок в письмах:

```nginx
server {
    listen 443 ssl http2;
    server_name emetum.ru www.emetum.ru;

    # ssl_certificate / ssl_certificate_key (Let's Encrypt / certbot)

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header X-Forwarded-Host $host;
    }
}
```

---

## 6. Первый вход собственника и резервное копирование

1. Если `ADMIN_EMAIL` / `ADMIN_PASSCODE` не заданы в `.env`, откройте `https://ваш-домен/login` — внизу формы входа будет блок **«Первичная настройка кабинета собственника»**. После создания администратора этот блок автоматически отключается навсегда.
2. Настройте ежедневное резервное копирование файла базы данных `./data/emetum.sqlite` (например, через `sqlite3 ./data/emetum.sqlite ".backup '/var/backups/emetum-$(date +%F).sqlite'"`).
