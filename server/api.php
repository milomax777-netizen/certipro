<?php
require_once 'config.php';
header("Content-Type: application/json");

// Error reporting for debugging (disable in production if needed)
error_reporting(E_ALL);
ini_set('display_errors', 0);

$method = $_SERVER['REQUEST_METHOD'];
$action = $_GET['action'] ?? '';

function response($success, $data = null, $error = null) {
    echo json_encode([
        'success' => $success,
        'data' => $data,
        'error' => $error
    ]);
    exit;
}

// GET: Ma'lumotlarni yuklash
if ($method === 'GET' && $action === 'sync') {
    try {
        $courses = $pdo->query("SELECT * FROM courses ORDER BY created_at DESC")->fetchAll();
        $participants = $pdo->query("SELECT * FROM participants ORDER BY created_at DESC")->fetchAll();
        $certificates = $pdo->query("SELECT * FROM certificates ORDER BY created_at DESC")->fetchAll();
        $settings_raw = $pdo->query("SELECT * FROM settings WHERE setting_key = 'org_info'")->fetch();
        
        response(true, [
            'courses' => $courses,
            'participants' => $participants,
            'certificates' => $certificates,
            'settings' => $settings_raw ? json_decode($settings_raw['setting_value']) : null
        ]);
    } catch (Exception $e) {
        response(false, null, $e->getMessage());
    }
}

// POST: Ma'lumotlarni saqlash yoki o'chirish
if ($method === 'POST') {
    $data = json_decode(file_get_contents("php://input"), true);
    
    if (!$data && $action !== 'delete_certificate' && $action !== 'delete_course') {
        response(false, null, "No data provided or invalid JSON");
    }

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
            
            default:
                throw new Exception("Noma'lum amal: " . $action);
        }
        response(true, "Muvaffaqiyatli bajarildi");
    } catch (Exception $e) {
        response(false, null, $e->getMessage());
    }
}

response(false, null, "Noto'g'ri so'rov");
?>