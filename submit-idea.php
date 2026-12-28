<?php
// Same-origin, adult-only idea submissions. No database or third-party form service.
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
$wantsJson = strpos($_SERVER['HTTP_ACCEPT'] ?? '', 'application/json') !== false;
function finish($code, $ok, $message) {
    global $wantsJson;
    http_response_code($code);
    if ($wantsJson) {
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode(['ok' => $ok, 'message' => $message]);
    } else {
        header('Content-Type: text/html; charset=utf-8');
        $safe = htmlspecialchars($message, ENT_QUOTES, 'UTF-8');
        echo '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Mindless ideas</title><link rel="stylesheet" href="assets/site.css"><main class="page"><h1>Mindless ideas</h1><p>' . $safe . '</p><p><a href="./#studio">Back to the idea form</a></p></main></html>';
    }
    exit;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    finish(405, false, 'Use the idea form to send us your game idea.');
}
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if ($origin !== '' && !in_array($origin, ['https://mindlessgamestudio.com', 'https://www.mindlessgamestudio.com'], true)) {
    finish(403, false, 'Please submit the form from our website.');
}
if ((int)($_SERVER['CONTENT_LENGTH'] ?? 0) > 20000) finish(413, false, 'Your idea is too long.');
foreach (['idea','email','website','adult'] as $field) {
    if (isset($_POST[$field]) && !is_string($_POST[$field])) finish(400, false, 'Please check the form and try again.');
}
$idea = trim($_POST['idea'] ?? '');
$email = trim($_POST['email'] ?? '');
$website = trim($_POST['website'] ?? '');
$adult = $_POST['adult'] ?? '';
if ($website !== '') finish(400, false, 'Submission not accepted.');
if ($adult !== 'yes') finish(400, false, 'An adult must submit the idea.');
if ($idea === '' || strlen($idea) > 12000 || preg_match('//u', $idea) !== 1 || preg_match_all('/./us', $idea) > 3000) {
    finish(400, false, 'Please describe your idea in 3,000 characters or fewer.');
}
if ($email !== '' && (strlen($email) > 254 || preg_match('/[\r\n]/', $email) || !filter_var($email, FILTER_VALIDATE_EMAIL))) {
    finish(400, false, 'Please enter a valid email or leave email blank.');
}

// Reject unsolicited marketing before it can reach the studio inbox.
// Require a marketing topic and a sales/outreach signal; a keyword or URL alone is not spam.
function looksLikeMarketingPitch($idea) {
    $text = html_entity_decode($idea, ENT_QUOTES | ENT_HTML5, 'UTF-8');
    $text = preg_replace('/\p{Cf}/u', '', $text) ?? $text;
    $text = preg_replace('/\s+/u', ' ', strip_tags($text)) ?? $text;
    $topic = preg_match('~\b(?:seo|search[\s-]+engine[\s-]+optimi[sz]ation|back[\s-]?links?|link[\s-]?building|guest[\s-]?posts?|digital[\s-]+marketing|lead[\s-]+generation|domain[\s-]+authority|(?:google|search|keyword)[\s-]+rank(?:ing|ings|s)?|organic[\s-]+traffic|website[\s-]+traffic|website[\s-]+audit|website[\s-]+redesign|web[\s-]+design[\s-]+services)\b~iu', $text) === 1;
    if (!$topic) return false;
    $target = preg_match('~\b(?:your\s+(?:web[\s-]?site|site|domain|business|company|brand|search rankings|online presence|organic traffic)|mindlessgamestudio\.com)\b~iu', $text) === 1;
    $outreach = preg_match('~\b(?:would you (?:be interested|like|consider)|are you interested|let me know|book a (?:call|meeting)|schedule a (?:call|meeting)|can (?:i|we) (?:send|help|offer|share)|(?:i|we) (?:noticed|checked|reviewed|visited|came across|found|can help|would like to|want to)|(?:get|rank)\s+(?:on|to)\s+(?:the\s+)?(?:first|1st)\s+page|free\s+(?:audit|consultation|proposal)|pricing\s+(?:details|plans|packages)|(?:interested|available)\s+in\s+(?:a\s+)?(?:partnership|collaboration))\b~iu', $text) === 1;
    $offer = preg_match('~\b(?:i|we)\s+(?:can\s+|would\s+like\s+to\s+)?(?:offer|provide|sell|speciali[sz]e\s+in)\s+[^.!?]{0,55}\b(?:seo|back[\s-]?links?|link[\s-]?building|guest[\s-]?posts?|digital\s+marketing|lead\s+generation|search\s+engine\s+optimi[sz]ation|web\s+design\s+services)\b~iu', $text) === 1;
    $directAsk = preg_match('~\b(?:buy\s+(?:high[\s-]+quality\s+)?back[\s-]?links?|back[\s-]?links?\s+for\s+sale|(?:would you be interested|are you interested)\s+in\s+(?:our\s+)?(?:seo|back[\s-]?links?|guest[\s-]?posts?|link[\s-]?building|digital\s+marketing)|(?:i|we)\s+(?:am|are)\s+(?:an?\s+)?(?:seo|digital\s+marketing)\s+(?:expert|specialist|agency|consultant|professional))\b~iu', $text) === 1;
    return $offer || $directAsk || ($target && $outreach);
}

// Short-lived anti-spam throttle outside the public directory. No raw IP stored.
$ratePath = sys_get_temp_dir() . '/mindless-ideas-' . hash('sha256', __DIR__) . '.json';
$fh = @fopen($ratePath, 'c+');
if (!$fh || !flock($fh, LOCK_EX)) {
    if ($fh) fclose($fh);
    finish(503, false, 'The form is temporarily unavailable. Please email info@mindlessgamestudio.com.');
}
@chmod($ratePath, 0600);
$now = time();
$stored = json_decode(stream_get_contents($fh), true);
if (!is_array($stored) || !isset($stored['salt'], $stored['events']) || !is_array($stored['events'])) {
    $stored = ['salt' => bin2hex(random_bytes(32)), 'events' => []];
}
$key = hash_hmac('sha256', $_SERVER['REMOTE_ADDR'] ?? 'unknown', $stored['salt']);
$events = [];
foreach ($stored['events'] as $id => $timestamps) {
    if (!is_array($timestamps)) continue;
    $recent = array_values(array_filter($timestamps, function ($t) use ($now) { return is_int($t) && $t > $now - 600; }));
    if ($recent) $events[$id] = $recent;
}
$current = $events[$key] ?? [];
if (count($current) >= 4 || count($events) > 2000) {
    flock($fh, LOCK_UN); fclose($fh);
    finish(429, false, 'Too many ideas at once. Please try again in a few minutes.');
}
$current[] = $now;
$events[$key] = $current;
$stored['events'] = $events;
rewind($fh); ftruncate($fh, 0); fwrite($fh, json_encode($stored)); fflush($fh);
flock($fh, LOCK_UN); fclose($fh);

if (looksLikeMarketingPitch($idea)) {
    finish(422, false, 'This form is for game ideas, not promotional or sales messages. Please revise your idea and try again.');
}

$to = 'info@mindlessgamestudio.com';
$subject = 'New game idea — Mindless Game Studio';
$body = "A visitor submitted a game idea.\n\n" . $idea . "\n\nReply email: " . ($email !== '' ? $email : 'Not provided');
$headers = "From: Mindless Game Studio <info@mindlessgamestudio.com>\r\n";
$headers .= "MIME-Version: 1.0\r\nContent-Type: text/plain; charset=UTF-8\r\n";
if ($email !== '') $headers .= "Reply-To: " . $email . "\r\n";
if (!function_exists('mail') || !@mail($to, '=?UTF-8?B?' . base64_encode($subject) . '?=', $body, $headers)) {
    finish(503, false, 'We could not send your idea. Please try again or email info@mindlessgamestudio.com.');
}
finish(200, true, 'Idea received! Thanks for doing the thinking.');
