<?php

if ($_SERVER["REQUEST_METHOD"] == "POST") {

/* -------- SANITIZE EMAIL -------- */

$email = filter_var(trim($_POST['email'] ?? ''), FILTER_SANITIZE_EMAIL);

/* -------- BLOCK FREE EMAILS -------- */

$blocked_domains = [
"gmail.com","yahoo.com","yahoo.in","hotmail.com","outlook.com","live.com","aol.com"
];

$email_domain = strtolower(substr(strrchr($email, "@"), 1));

if(in_array($email_domain, $blocked_domains)){

echo "<h3 style='color:red;text-align:center;margin-top:40px'>
Please use your company email address.
</h3>";
exit;

}

/* -------- BASIC INFO -------- */

$form_name = htmlspecialchars($_POST['form_name'] ?? 'Website Form');

$ip = $_SERVER['REMOTE_ADDR'] ?? 'Unknown';
$time = date("Y-m-d H:i:s");

/* -------- SMART PAGE TRACKING (PHP ONLY) -------- */

$page_url = 'Unknown';

if (!empty($_SERVER['HTTP_REFERER'])) {

    $referer = $_SERVER['HTTP_REFERER'];

    // Ignore if coming from sendmail.php itself
    if (strpos($referer, 'sendmail.php') === false) {
        $page_url = $referer;
    }
}

// fallback if referer missing
if ($page_url === 'Unknown') {

    $protocol = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') ? "https://" : "http://";
    $domain = $_SERVER['HTTP_HOST'];
    $base_path = dirname($_SERVER['PHP_SELF']);

    $page_url = $protocol . $domain . $base_path . '/';
}

/* -------- BUILD MESSAGE DYNAMICALLY -------- */

$message = "New Website Lead\n\n";
$message .= "Form: $form_name\n\n";

/* Loop through all form fields */
foreach($_POST as $key => $value){

    if($key == 'form_name') continue;

    $label = ucfirst(str_replace("_", " ", $key));

    if(is_array($value)){
        $value = implode(", ", $value);
    }

    $value = htmlspecialchars(trim($value));

    if(!empty($value)){
        $message .= "$label: $value\n";
    }
}

/* -------- EXTRA TRACKING -------- */

$message .= "\n-----------------------------\n";
$message .= "Submitted From Page:\n$page_url\n\n";
$message .= "User IP:\n$ip\n\n";
$message .= "Submission Time:\n$time\n";

/* -------- EMAIL -------- */

$to = "info@rtsystems.info";
$subject = "Website Lead - $form_name";

/* -------- HEADERS (ANTI-SPAM IMPROVED) -------- */

$headers = "From: RTSystems <info@rtsystems.info>\r\n";
$headers .= "Reply-To: $email\r\n";
$headers .= "Return-Path: info@rtsystems.info\r\n";
$headers .= "X-Mailer: PHP/" . phpversion() . "\r\n";
$headers .= "MIME-Version: 1.0\r\n";
$headers .= "Content-Type: text/plain; charset=UTF-8\r\n";

/* -------- SEND -------- */

$mail_sent = mail($to, $subject, $message, $headers);

if ($mail_sent) {

    echo "<h2 style='text-align:center;color:green;margin-top:50px;'>
            Thank you! Your message has been submitted successfully.
          </h2>";

} else {

    echo "<h2 style='text-align:center;color:red;margin-top:50px;'>
            Sorry! Something went wrong. Please try again.
          </h2>";

}

exit;

}
?>