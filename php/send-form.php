<?php
/* ASEES: form to email (cPanel / PHP mail). Every submission goes to sales. */
header('Content-Type: application/json; charset=utf-8');
$to = 'sales@asees-co.com';
$from = 'noreply@asees-co.com';
if ($_SERVER['REQUEST_METHOD'] !== 'POST') { http_response_code(405); echo json_encode(['ok'=>false]); exit; }
// honeypot
if (!empty($_POST['website'])) { echo json_encode(['ok'=>true]); exit; }
function clean($v){ return trim(str_replace(["\r","\n"],' ', strip_tags((string)$v))); }
$type = clean($_POST['form_type'] ?? 'quote');
$name = clean($_POST['name'] ?? ''); $phone = clean($_POST['phone'] ?? '');
if ($name === '' || $phone === '') { http_response_code(422); echo json_encode(['ok'=>false]); exit; }
$email = filter_var($_POST['email'] ?? '', FILTER_VALIDATE_EMAIL) ? $_POST['email'] : '';
$fields = ['name','company','phone','email','service','container_size','scrap_type','quantity','city','message'];
$lines = [];
foreach ($fields as $f) { if (isset($_POST[$f]) && trim($_POST[$f]) !== '') { $lines[] = ucfirst(str_replace('_',' ',$f)).': '.trim(strip_tags($_POST[$f])); } }
$subject = '[ASEES website] ' . ($type === 'scrap' ? 'Scrap offer request' : 'Quote request') . ' - ' . $name;
$body = implode("\n", $lines);
$boundary = md5(uniqid('', true));
$headers = "From: ASEES Website <$from>\r\n" . ($email ? "Reply-To: $email\r\n" : '') . "MIME-Version: 1.0\r\n";
$hasPhoto = isset($_FILES['photo']) && $_FILES['photo']['error'] === UPLOAD_ERR_OK && $_FILES['photo']['size'] <= 5*1024*1024 && strpos(mime_content_type($_FILES['photo']['tmp_name']), 'image/') === 0;
if ($hasPhoto) {
  $headers .= "Content-Type: multipart/mixed; boundary=\"$boundary\"\r\n";
  $msg = "--$boundary\r\nContent-Type: text/plain; charset=UTF-8\r\n\r\n$body\r\n";
  $data = chunk_split(base64_encode(file_get_contents($_FILES['photo']['tmp_name'])));
  $fn = preg_replace('/[^A-Za-z0-9._-]/','_', $_FILES['photo']['name']);
  $msg .= "--$boundary\r\nContent-Type: ".mime_content_type($_FILES['photo']['tmp_name'])."; name=\"$fn\"\r\nContent-Transfer-Encoding: base64\r\nContent-Disposition: attachment; filename=\"$fn\"\r\n\r\n$data\r\n--$boundary--";
} else {
  $headers .= "Content-Type: text/plain; charset=UTF-8\r\n"; $msg = $body;
}
$ok = mail($to, '=?UTF-8?B?'.base64_encode($subject).'?=', $msg, $headers);
echo json_encode(['ok'=>(bool)$ok]);
