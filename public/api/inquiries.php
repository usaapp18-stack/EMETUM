<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');

// ============================================================================
// Настройки приёма заявок EMETUM на виртуальном хостинге BEGET
// Укажите здесь вашу почту для уведомлений о новых заявках с сайта:
$RECIPIENT_EMAIL = 'hello@emetum.ru';
// ============================================================================

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Method Not Allowed'], JSON_UNESCAPED_UNICODE);
    exit;
}

// Проверка Origin (если передан браузером)
$originHeader = trim((string)($_SERVER['HTTP_ORIGIN'] ?? ''));
if ($originHeader !== '') {
    $originHost = (string)(parse_url($originHeader, PHP_URL_HOST) ?? '');
    $serverHost = preg_replace('/:\d+$/', '', (string)($_SERVER['HTTP_HOST'] ?? ''));
    if ($originHost === '' || $serverHost === '' || strcasecmp($originHost, $serverHost) !== 0) {
        http_response_code(403);
        echo json_encode(['error' => 'Запрос отклонён политикой безопасности.'], JSON_UNESCAPED_UNICODE);
        exit;
    }
}

$contentLength = (int)($_SERVER['CONTENT_LENGTH'] ?? 0);
if ($contentLength > 16384) {
    http_response_code(413);
    echo json_encode(['error' => 'Превышен допустимый размер запроса.'], JSON_UNESCAPED_UNICODE);
    exit;
}

$raw = file_get_contents('php://input', false, null, 0, 16385);
if ($raw === false || strlen($raw) > 16384) {
    http_response_code(413);
    echo json_encode(['error' => 'Превышен допустимый размер запроса.'], JSON_UNESCAPED_UNICODE);
    exit;
}

$data = json_decode($raw ?: '', true);

if (!is_array($data)) {
    http_response_code(400);
    echo json_encode(['error' => 'Некорректный формат данных.'], JSON_UNESCAPED_UNICODE);
    exit;
}

// Honeypot против ботов: тихо возвращаем успешный ответ без сохранения и отправки почты
if (trim((string)($data['website'] ?? '')) !== '') {
    http_response_code(201);
    echo json_encode([
        'ok' => true,
        'id' => 'EM-0100',
        'receivedAt' => gmdate('c'),
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

// Ограничение частоты запросов по IP (максимум 5 заявок за 10 минут)
$clientIp = (string)($_SERVER['REMOTE_ADDR'] ?? 'unknown');
$rateFile = __DIR__ . '/.ht_ratelimit.json';
$now = time();
$windowSeconds = 600;
$maxRequests = 5;

$rateHandle = @fopen($rateFile, 'c+');
if ($rateHandle !== false) {
    if (flock($rateHandle, LOCK_EX)) {
        $rateRaw = stream_get_contents($rateHandle);
        $rateData = is_string($rateRaw) && $rateRaw !== '' ? json_decode($rateRaw, true) : [];
        if (!is_array($rateData)) {
            $rateData = [];
        }

        // Очистка устаревших записей
        foreach ($rateData as $ipKey => $timestamps) {
            if (!is_array($timestamps)) {
                unset($rateData[$ipKey]);
                continue;
            }
            $fresh = array_values(array_filter($timestamps, static fn($ts) => is_int($ts) && $ts > ($now - $windowSeconds)));
            if (count($fresh) === 0) {
                unset($rateData[$ipKey]);
            } else {
                $rateData[$ipKey] = $fresh;
            }
        }

        $ipHits = $rateData[$clientIp] ?? [];
        if (count($ipHits) >= $maxRequests) {
            flock($rateHandle, LOCK_UN);
            fclose($rateHandle);
            http_response_code(429);
            echo json_encode([
                'error' => 'Слишком много отправок подряд. Пожалуйста, подождите несколько минут или напишите нам в Telegram.',
            ], JSON_UNESCAPED_UNICODE);
            exit;
        }

        $ipHits[] = $now;
        $rateData[$clientIp] = $ipHits;

        ftruncate($rateHandle, 0);
        rewind($rateHandle);
        fwrite($rateHandle, json_encode($rateData));
        fflush($rateHandle);
        flock($rateHandle, LOCK_UN);
    }
    fclose($rateHandle);
}

$stripLine = static function (string $val): string {
    return trim((string)preg_replace('/[\x00-\x1F\x7F]+/u', ' ', $val));
};

$name = $stripLine((string)($data['name'] ?? ''));
$contact = $stripLine((string)($data['contact'] ?? ''));
$message = trim(str_replace("\0", '', (string)($data['message'] ?? '')));
$subjectRaw = $stripLine((string)($data['subject'] ?? ''));
$subject = $subjectRaw !== '' ? mb_substr($subjectRaw, 0, 200, 'UTF-8') : 'Обращение на сайт EMETUM';
$rawProductId = trim((string)($data['productId'] ?? ''));
$productId = preg_match('/^[a-z0-9-]{1,64}$/', $rawProductId) === 1 ? $rawProductId : '';
$rawType = (string)($data['type'] ?? 'general');
$type = in_array($rawType, ['product', 'custom'], true) ? $rawType : 'general';

if (($data['consent'] ?? false) !== true) {
    http_response_code(400);
    echo json_encode(['error' => 'Подтвердите согласие на обработку контактных данных.'], JSON_UNESCAPED_UNICODE);
    exit;
}

if (mb_strlen($name, 'UTF-8') < 2 || mb_strlen($name, 'UTF-8') > 120) {
    http_response_code(400);
    echo json_encode(['error' => 'Укажите имя (от 2 до 120 символов).'], JSON_UNESCAPED_UNICODE);
    exit;
}

if (mb_strlen($contact, 'UTF-8') < 4 || mb_strlen($contact, 'UTF-8') > 160) {
    http_response_code(400);
    echo json_encode(['error' => 'Укажите контакт для ответа (от 4 до 160 символов).'], JSON_UNESCAPED_UNICODE);
    exit;
}

if (mb_strlen($message, 'UTF-8') < 10 || mb_strlen($message, 'UTF-8') > 3000) {
    http_response_code(400);
    echo json_encode(['error' => 'Опишите вопрос или задачу (от 10 до 3000 символов).'], JSON_UNESCAPED_UNICODE);
    exit;
}

$storageFile = __DIR__ . '/.ht_inquiries.jsonl';
$count = 0;
$maxStoredRecords = 1000;

$storageHandle = @fopen($storageFile, 'c+');
if ($storageHandle !== false) {
    if (flock($storageHandle, LOCK_EX)) {
        $existingRaw = stream_get_contents($storageHandle);
        $lines = is_string($existingRaw) && $existingRaw !== ''
            ? array_values(array_filter(explode("\n", str_replace("\r\n", "\n", $existingRaw)), static fn($l) => trim($l) !== ''))
            : [];
        $count = count($lines);
    } else {
        fclose($storageHandle);
        $storageHandle = false;
    }
}

$inquiryId = 'EM-' . str_pad((string)($count + 101), 4, '0', STR_PAD_LEFT);
$receivedAt = gmdate('c');

$record = [
    'id' => $inquiryId,
    'type' => $type,
    'subject' => $subject,
    'productId' => $productId !== '' ? $productId : null,
    'name' => $name,
    'contact' => $contact,
    'message' => $message,
    'createdAt' => $receivedAt,
    'ip' => $clientIp,
];

if ($storageHandle !== false) {
    $lines[] = json_encode($record, JSON_UNESCAPED_UNICODE);
    if (count($lines) > $maxStoredRecords) {
        $lines = array_slice($lines, -$maxStoredRecords);
    }
    ftruncate($storageHandle, 0);
    rewind($storageHandle);
    fwrite($storageHandle, implode(PHP_EOL, $lines) . PHP_EOL);
    fflush($storageHandle);
    flock($storageHandle, LOCK_UN);
    fclose($storageHandle);
}

// Отправка уведомления на почту через стандартный sendmail хостинга Beget
$host = preg_replace('/[^a-zA-Z0-9.-]/', '', (string)($_SERVER['HTTP_HOST'] ?? 'emetum.ru'));
$host = preg_replace('/^www\./', '', $host ?: 'emetum.ru');
$fromEmail = 'noreply@' . $host;

$emailSubject = '=?UTF-8?B?' . base64_encode("[$inquiryId] EMETUM: $subject") . '?=';
$emailBody = "Новая заявка с сайта EMETUM ($inquiryId)\n\n"
    . "Тема: $subject\n"
    . "Тип: $type\n"
    . ($productId !== '' ? "Продукт: $productId\n" : '')
    . "Имя: $name\n"
    . "Контакт: $contact\n\n"
    . "Сообщение:\n$message\n\n"
    . "Время: $receivedAt\n";

$headers = [
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    "From: EMETUM <$fromEmail>",
    'X-Mailer: PHP/' . phpversion(),
];

@mail($RECIPIENT_EMAIL, $emailSubject, $emailBody, implode("\r\n", $headers));

http_response_code(201);
echo json_encode([
    'ok' => true,
    'id' => $inquiryId,
    'receivedAt' => $receivedAt,
], JSON_UNESCAPED_UNICODE);
