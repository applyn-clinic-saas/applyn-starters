<?php
if (($_SERVER['REQUEST_URI'] ?? '/') === '/health') {
    header('Content-Type: application/json');
    echo json_encode(['ok' => true]);
    exit;
}
?>
<h1>PHP is running</h1>
<p>Edit index.php and push: Applyn Cloud deploys it.</p>
