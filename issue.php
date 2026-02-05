
<?php
require_once 'config.php';
checkAuth();

$courses = $pdo->query("SELECT * FROM courses")->fetchAll();
$participants = $pdo->query("SELECT * FROM participants")->fetchAll();

if ($_SERVER['REQUEST_METHOD'] == 'POST') {
    $p_id = $_POST['participant_id'];
    $c_id = $_POST['course_id'];
    $date = $_POST['issue_date'];
    
    // Create new participant if requested
    if ($_POST['type'] == 'new') {
        $stmt = $pdo->prepare("INSERT INTO participants (name, phone) VALUES (?, ?)");
        $stmt->execute([$_POST['name'], $_POST['phone']]);
        $p_id = $pdo->lastInsertId();
    }

    $hash = bin2hex(random_bytes(16)); // Unique ID
    
    $stmt = $pdo->prepare("INSERT INTO certificates (participant_id, course_id, issue_date, unique_hash, created_by) VALUES (?, ?, ?, ?, ?)");
    $stmt->execute([$p_id, $c_id, $date, $hash, $_SESSION['user_id']]);
    
    header("Location: dashboard.php?success=1");
    exit;
}
?>
<!DOCTYPE html>
<html lang="uz">
<head>
    <meta charset="UTF-8">
    <title>Sertifikat berish - CertiPro</title>
    <script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="bg-slate-50 min-h-screen p-10 flex flex-col items-center">
    <div class="max-w-2xl w-full bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden">
        <div class="bg-slate-900 p-8 text-white">
            <h1 class="text-2xl font-bold">Yangi Sertifikat berish</h1>
        </div>
        <form method="POST" class="p-8 space-y-6">
            <input type="hidden" name="type" id="p_type" value="existing">
            
            <div id="existing_p">
                <label class="block text-xs font-bold text-slate-400 uppercase mb-2">O'quvchini tanlang</label>
                <select name="participant_id" class="w-full bg-slate-50 border p-4 rounded-xl">
                    <?php foreach($participants as $p): ?>
                        <option value="<?php echo $p['id']; ?>"><?php echo $p['name']; ?></option>
                    <?php endforeach; ?>
                </select>
                <button type="button" onclick="toggleP('new')" class="text-blue-600 text-sm mt-2">+ Yangi qo'shish</button>
            </div>

            <div id="new_p" class="hidden space-y-4">
                <label class="block text-xs font-bold text-slate-400 uppercase">Yangi O'quvchi ma'lumotlari</label>
                <input type="text" name="name" placeholder="F.I.SH" class="w-full bg-slate-50 border p-4 rounded-xl">
                <input type="text" name="phone" placeholder="Telefon" class="w-full bg-slate-50 border p-4 rounded-xl">
                <button type="button" onclick="toggleP('existing')" class="text-blue-600 text-sm">Ro'yxatdan tanlash</button>
            </div>

            <div>
                <label class="block text-xs font-bold text-slate-400 uppercase mb-2">Kurs</label>
                <select name="course_id" required class="w-full bg-slate-50 border p-4 rounded-xl">
                    <?php foreach($courses as $c): ?>
                        <option value="<?php echo $c['id']; ?>"><?php echo $c['name']; ?> (<?php echo $c['hours']; ?> soat)</option>
                    <?php endforeach; ?>
                </select>
            </div>

            <div>
                <label class="block text-xs font-bold text-slate-400 uppercase mb-2">Berilgan sana</label>
                <input type="date" name="issue_date" value="<?php echo date('Y-m-d'); ?>" required class="w-full bg-slate-50 border p-4 rounded-xl">
            </div>

            <button type="submit" class="w-full bg-blue-600 text-white py-4 rounded-xl font-bold">Sertifikat yaratish</button>
            <a href="dashboard.php" class="block text-center text-slate-400 text-sm">Bekor qilish</a>
        </form>
    </div>

    <script>
        function toggleP(type) {
            document.getElementById('p_type').value = type;
            document.getElementById('existing_p').classList.toggle('hidden', type === 'new');
            document.getElementById('new_p').classList.toggle('hidden', type === 'existing');
        }
    </script>
</body>
</html>
