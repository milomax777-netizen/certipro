
<?php
require_once 'config.php';

$cert = null;
if (isset($_GET['id'])) {
    $stmt = $pdo->prepare("
        SELECT c.*, p.name as p_name, p.phone, crs.name as c_name, crs.hours, crs.start_date, crs.end_date
        FROM certificates c
        JOIN participants p ON c.participant_id = p.id
        JOIN courses crs ON c.course_id = crs.id
        WHERE c.unique_hash = ? OR c.id = ?
    ");
    $stmt->execute([$_GET['id'], $_GET['id']]);
    $cert = $stmt->fetch();
}
?>
<!DOCTYPE html>
<html lang="uz">
<head>
    <meta charset="UTF-8">
    <title>CertiPro - Verification</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;700&display=swap" rel="stylesheet">
    <script src="https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js"></script>
    <style>body { font-family: 'Inter', sans-serif; }</style>
</head>
<body class="bg-slate-50 min-h-screen flex items-center justify-center p-6">
    <?php if ($cert): ?>
        <div class="max-w-md w-full bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden text-center">
            <div class="bg-emerald-600 p-8 text-white">
                <div class="bg-emerald-500/30 inline-block px-4 py-1 rounded-full text-xs font-bold mb-4">VERIFIED</div>
                <h1 class="text-2xl font-bold">Sertifikat Haqiqiy</h1>
                <p class="text-emerald-100 text-sm mt-2">ID: <?php echo $cert['unique_hash']; ?></p>
            </div>
            <div class="p-8 space-y-4 text-left">
                <div>
                    <p class="text-xs font-bold text-slate-400 uppercase">Ishtirokchi</p>
                    <p class="text-lg font-bold text-slate-900"><?php echo htmlspecialchars($cert['p_name']); ?></p>
                </div>
                <div>
                    <p class="text-xs font-bold text-slate-400 uppercase">Kurs</p>
                    <p class="text-lg font-bold text-slate-900"><?php echo htmlspecialchars($cert['c_name']); ?></p>
                </div>
                <div class="grid grid-cols-2 gap-4">
                    <div>
                        <p class="text-xs font-bold text-slate-400 uppercase">Sana</p>
                        <p class="font-bold"><?php echo $cert['issue_date']; ?></p>
                    </div>
                    <div>
                        <p class="text-xs font-bold text-slate-400 uppercase">Davomiyligi</p>
                        <p class="font-bold"><?php echo $cert['hours']; ?> soat</p>
                    </div>
                </div>
                <button onclick="downloadPDF()" class="w-full bg-slate-900 text-white py-4 rounded-2xl font-bold mt-6 hover:bg-slate-800 transition-all">
                    Yuklab olish (PDF)
                </button>
            </div>
        </div>
        
        <script>
            function downloadPDF() {
                const { jsPDF } = window.jspdf;
                const doc = new jsPDF('l', 'mm', 'a4');
                doc.setFontSize(40);
                doc.text("SERTIFIKAT", 148, 50, { align: 'center' });
                doc.setFontSize(20);
                doc.text("<?php echo $cert['p_name']; ?>", 148, 80, { align: 'center' });
                doc.setFontSize(14);
                doc.text("Kurs: <?php echo $cert['c_name']; ?>", 148, 100, { align: 'center' });
                doc.text("ID: <?php echo $cert['unique_hash']; ?>", 148, 120, { align: 'center' });
                doc.save("Sertifikat_<?php echo $cert['unique_hash']; ?>.pdf");
            }
        </script>

    <?php else: ?>
        <div class="text-center">
            <h1 class="text-4xl font-black text-slate-900 mb-4">CertiPro</h1>
            <p class="text-slate-500 mb-8">Sertifikatni tekshirish uchun QR kodni skanerlang.</p>
            <a href="login.php" class="text-blue-600 font-bold hover:underline">Admin Panelga kirish</a>
        </div>
    <?php endif; ?>
</body>
</html>
