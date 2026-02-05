<?php
/**
 * Database credentials for aixan.uz - Fixed and Direct
 */
define('DB_HOST', 'localhost');
define('DB_NAME', 'aixanuz_certipro_db');
define('DB_USER', 'aixan_admin');
define('DB_PASS', 'U7jh6@12');

try {
    $pdo = new PDO("mysql:host=" . DB_HOST . ";dbname=" . DB_NAME . ";charset=utf8mb4", DB_USER, DB_PASS);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $pdo->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
} catch(PDOException $e) {
    header('Content-Type: application/json');
    die(json_encode(['success' => false, 'error' => "Connection failed: " . $e->getMessage()]));
}

// Global CORS headers
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS, DELETE");
header("Access-Control-Allow-Headers: Content-Type, Authorization");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit;
}
?>