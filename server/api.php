<?php
require_once 'config.php';
header("Content-Type: application/json");

$method = $_SERVER['REQUEST_METHOD'];
$action = $_GET['action'] ?? '';

// Sync Data: GET ALL
if ($method === 'GET' && $action === 'sync') {
    try {
        $courses = $pdo->query("SELECT * FROM courses ORDER BY created_at DESC")->fetchAll();
        $participants = $pdo->query("SELECT * FROM participants ORDER BY created_at DESC")->fetchAll();
        $certificates = $pdo->query("SELECT * FROM certificates ORDER BY created_at DESC")->fetchAll();
        $settings_raw = $pdo->query("SELECT * FROM settings WHERE setting_key = 'org_info'")->fetch();
        
        echo json_encode([
            'success' => true,
            'courses' => $courses,
            'participants' => $participants,
            'certificates' => $certificates,
            'settings' => $settings_raw ? json_decode($settings_raw['setting_value']) : null
        ]);
    } catch (Exception $e) {
        echo json_encode(['success' => false, 'error' => $e->getMessage()]);
    }
    exit;
}

// Single Certificate Fetch (for verification)
if ($method === 'GET' && $action === 'get_certificate') {
    $id = $_GET['id'] ?? '';
    try {
        $stmt = $pdo->prepare("SELECT * FROM certificates WHERE id = ? OR uniqueHash = ?");
        $stmt->execute([$id, $id]);
        $cert = $stmt->fetch();
        echo json_encode(['success' => true, 'certificate' => $cert]);
    } catch (Exception $e) {
        echo json_encode(['success' => false, 'error' => $e->getMessage()]);
    }
    exit;
}

// Save/Delete Operations: POST
if ($method === 'POST') {
    $data = json_decode(file_get_contents("php://input"), true);

    try {
        switch ($action) {
            case 'save_certificate':
                $stmt = $pdo->prepare("REPLACE INTO certificates (id, participantId, courseId, issueDate, startDate, endDate, uniqueHash, certSeries, certNumber, serialNumber, diplomaSeries, diplomaNumber, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");
                $stmt->execute([
                    $data['id'], $data['participantId'], $data['courseId'], $data['issueDate'],
                    $data['startDate'], $data['endDate'], $data['uniqueHash'], $data['certSeries'],
                    $data['certNumber'], $data['serialNumber'], $data['diplomaSeries'], $data['diplomaNumber'], $data['status']
                ]);
                break;

            case 'save_course':
                $stmt = $pdo->prepare("REPLACE INTO courses (id, code, name, cycleType, studyType, hours, credits, departmentHead, extraInfo) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)");
                $stmt->execute([
                    $data['id'], $data['code'], $data['name'], $data['cycleType'],
                    $data['studyType'], $data['hours'], $data['credits'], $data['departmentHead'], $data['extraInfo']
                ]);
                break;

            case 'save_participant':
                $stmt = $pdo->prepare("REPLACE INTO participants (id, name, phone) VALUES (?, ?, ?)");
                $stmt->execute([$data['id'], $data['name'], $data['phone']]);
                break;

            case 'save_settings':
                $json = json_encode($data);
                $stmt = $pdo->prepare("REPLACE INTO settings (setting_key, setting_value) VALUES ('org_info', ?)");
                $stmt->execute([$json]);
                break;
                
            case 'delete_certificate':
                $id = $data['id'] ?? $_GET['id'];
                $stmt = $pdo->prepare("DELETE FROM certificates WHERE id = ?");
                $stmt->execute([$id]);
                break;

            case 'delete_course':
                $id = $data['id'] ?? $_GET['id'];
                $stmt = $pdo->prepare("DELETE FROM courses WHERE id = ?");
                $stmt->execute([$id]);
                break;
        }
        echo json_encode(['success' => true]);
    } catch (Exception $e) {
        echo json_encode(['success' => false, 'error' => $e->getMessage()]);
    }
    exit;
}
?>