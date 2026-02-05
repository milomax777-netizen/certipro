
<?php
require_once 'config.php';
checkAuth();

$role = $_SESSION['role'];

// Stats
$total_certs = $pdo->query("SELECT COUNT(*) FROM certificates")->fetchColumn();
$total_courses = $pdo->query("SELECT COUNT(*) FROM courses")->fetchColumn();
$total_students = $pdo->query("SELECT COUNT(*) FROM participants")->fetchColumn();

// Recent Certs
$certs = $pdo->query("
    SELECT c.*, p.name as p_name, crs.name as c_name 
    FROM certificates c 
    JOIN participants p ON c.participant_id = p.id 
    JOIN courses crs ON c.course_id = crs.id 
    ORDER BY c.id DESC LIMIT 10
")->fetchAll();
?>
<!DOCTYPE html>
<html lang="uz">
<head>
    <meta charset="UTF-8">
    <title>Dashboard - CertiPro</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <link href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css" rel="stylesheet">
</head>
<body class="bg-slate-50 min-h-screen flex">
    <!-- Sidebar -->
    <div class="w-64 bg-slate-900 text-slate-400 p-6 flex flex-col">
        <h1 class="text-white text-2xl font-bold mb-10">CertiPro</h1>
        <nav class="space-y-2 flex-1">
            <a href="dashboard.php" class="block p-3 bg-blue-600 text-white rounded-xl"><i class="fa fa-home mr-2"></i> Dashboard</a>
            <a href="issue.php" class="block p-3 hover:bg-slate-800 rounded-xl"><i class="fa fa-plus mr-2"></i> Sertifikat berish</a>
            <?php if ($role === 'SUPER_ADMIN'): ?>
                <a href="courses.php" class="block p-3 hover:bg-slate-800 rounded-xl"><i class="fa fa-book mr-2"></i> Kurslar</a>
                <a href="settings.php" class="block p-3 hover:bg-slate-800 rounded-xl"><i class="fa fa-cog mr-2"></i> Sozlamalar</a>
            <?php endif; ?>
        </nav>
        <div class="pt-6 border-t border-slate-800">
            <p class="text-sm font-bold text-white mb-1"><?php echo $_SESSION['name']; ?></p>
            <p class="text-xs mb-4 uppercase"><?php echo $role; ?></p>
            <a href="logout.php" class="text-red-400 text-sm hover:underline">Chiqish</a>
        </div>
    </div>

    <!-- Content -->
    <div class="flex-1 p-10">
        <header class="mb-10">
            <h1 class="text-3xl font-bold text-slate-900">Dashboard</h1>
            <p class="text-slate-500">Tizim holati bo'yicha qisqacha ma'lumot.</p>
        </header>

        <div class="grid grid-cols-3 gap-6 mb-10">
            <div class="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                <p class="text-sm font-bold text-slate-400 uppercase">Jami Sertifikatlar</p>
                <p class="text-3xl font-black text-slate-900"><?php echo $total_certs; ?></p>
            </div>
            <div class="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                <p class="text-sm font-bold text-slate-400 uppercase">Kurslar soni</p>
                <p class="text-3xl font-black text-slate-900"><?php echo $total_courses; ?></p>
            </div>
            <div class="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                <p class="text-sm font-bold text-slate-400 uppercase">O'quvchilar</p>
                <p class="text-3xl font-black text-slate-900"><?php echo $total_students; ?></p>
            </div>
        </div>

        <div class="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
            <div class="p-6 border-b border-slate-100">
                <h2 class="font-bold text-slate-900">Oxirgi berilgan sertifikatlar</h2>
            </div>
            <table class="w-full text-left">
                <thead class="bg-slate-50 text-xs font-bold uppercase text-slate-400">
                    <tr>
                        <th class="p-4">O'quvchi</th>
                        <th class="p-4">Kurs</th>
                        <th class="p-4">Sana</th>
                        <th class="p-4">Action</th>
                    </tr>
                </thead>
                <tbody class="divide-y divide-slate-100 text-sm text-slate-600">
                    <?php foreach($certs as $c): ?>
                        <tr>
                            <td class="p-4 font-bold text-slate-900"><?php echo htmlspecialchars($c['p_name']); ?></td>
                            <td class="p-4"><?php echo htmlspecialchars($c['c_name']); ?></td>
                            <td class="p-4"><?php echo $c['issue_date']; ?></td>
                            <td class="p-4">
                                <a href="index.php?id=<?php echo $c['unique_hash']; ?>" target="_blank" class="text-blue-600 hover:underline">Ko'rish</a>
                            </td>
                        </tr>
                    <?php endforeach; ?>
                </tbody>
            </table>
        </div>
    </div>
</body>
</html>
