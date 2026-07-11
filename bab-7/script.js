const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// ==========================================
// OBJEK BOLA
// ==========================================
const bola = {
    x: 400,           // Posisi awal di tengah layar (800/2)
    y: 300,           // Posisi awal di tengah vertikal (600/2)
    radius: 10,       // Ukuran bola
    dx: 4,            // Kecepatan horizontal (dx = delta X)
    dy: 3,            // Kecepatan vertikal (dy = delta Y)
    speed: 1          // Pengali kecepatan (untuk nanti)
};

// ==========================================
// OBJEK PLAYER (Raket Kiri - Kamu!)
// ==========================================
const player = {
    x: 20,            // Posisi dekat tepi kiri
    y: 250,           // Posisi awal vertikal
    width: 15,        // Lebar raket
    height: 100,      // Tinggi raket
    speed: 5,         // Kecepatan gerak
    score: 0          // Skor awal
};

// ==========================================
// OBJEK KOMPUTER (Raket Kanan - Musuh!)
// ==========================================
const komputer = {
    x: 765,           // Posisi dekat tepi kanan (800 - 15 - 20)
    y: 250,           // Posisi awal vertikal
    width: 15,
    height: 100,
    speed: 3,         // Komputer lebih lambat dari player (biar adil!)
    score: 0
};

// ==========================================
// VARIABEL GAME
// ==========================================
let skorTarget = 5;       // Skor untuk menang
let gameState = "PLAYING"; // "PLAYING", "GAMEOVER", "MENU"

// ==========================================
// VARIABEL KONTROL (Saklar untuk melacak tombol)
// ==========================================
let isKeyUp = false;    // true jika tombol UP ditekan
let isKeyDown = false;  // true jika tombol DOWN ditekan

// ==========================================
// EVENT LISTENER: Mendeteksi input keyboard
// ==========================================

// Satpam 1: Saat tombol DITEKAN
window.addEventListener("keydown", function(event) {
    // event.key berisi nama tombol yang ditekan
    
    // Cek tombol UP (Arrow Up atau W)
    if (event.key === "ArrowUp" || event.key === "w" || event.key === "W") {
        isKeyUp = true; // Nyalakan saklar UP
    }
    
    // Cek tombol DOWN (Arrow Down atau S)
    if (event.key === "ArrowDown" || event.key === "s" || event.key === "S") {
        isKeyDown = true; // Nyalakan saklar DOWN
    }

    // ==========================================
    // TOMBOL RESTART (R)
    // ==========================================
    if ((event.key === "r" || event.key === "R") && gameState === "GAMEOVER") {
        // Reset skor
        player.score = 0;
        komputer.score = 0;
        
        // Reset bola ke tengah
        resetBola();
        
        // Kembalikan mode game ke PLAYING
        gameState = "PLAYING";
    }
});

// Satpam 2: Saat tombol DILEPAS
window.addEventListener("keyup", function(event) {
    // Cek tombol UP
    if (event.key === "ArrowUp" || event.key === "w" || event.key === "W") {
        isKeyUp = false; // Matikan saklar UP
    }
    
    // Cek tombol DOWN
    if (event.key === "ArrowDown" || event.key === "s" || event.key === "S") {
        isKeyDown = false; // Matikan saklar DOWN
    }
});


// ==========================================
// FUNGSI DRAW: Menggambar semua objek
// ==========================================
function draw() {
    // 1. Hapus layar
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // 2. Gambar background (opsional, biar lebih hidup)
    ctx.fillStyle = " #0a0a0a";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // 3. Gambar garis tengah (net)
    ctx.setLineDash([10, 10]); // Garis putus-putus
    ctx.strokeStyle = " #333";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(400, 0);
    ctx.lineTo(400, 600);
    ctx.stroke();
    ctx.setLineDash([]); // Reset ke garis normal

    // ==========================================
    // GAMBAR SKOR (Gaya Stadion Neon)
    // ==========================================
    ctx.shadowBlur = 0; // Matikan efek neon dulu
    
    // Skor Player (di kiri)
    ctx.font = "bold 60px Arial";
    ctx.fillStyle = " rgba(0, 255, 0, 0.3)"; // Hijau transparan
    ctx.textAlign = "center";
    ctx.fillText(player.score, canvas.width / 4, 80);
    
    // Skor Komputer (di kanan)
    ctx.fillStyle = " rgba(255, 0, 0, 0.3)"; // Merah transparan
    ctx.fillText(komputer.score, (canvas.width / 4) * 3, 80);
    
    // 4. Gambar BOLA (dengan efek neon)
    ctx.shadowColor = "cyan";
    ctx.shadowBlur = 20;
    ctx.fillStyle = "cyan";
    ctx.beginPath();
    ctx.arc(bola.x, bola.y, bola.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0; // Matikan efek neon untuk objek lain
    
    // 5. Gambar PLAYER (warna hijau neon)
    ctx.shadowColor = "lime";
    ctx.shadowBlur = 15;
    ctx.fillStyle = "lime";
    ctx.fillRect(player.x, player.y, player.width, player.height);
    ctx.shadowBlur = 0;
    
    // 6. Gambar KOMPUTER (warna merah neon)
    ctx.shadowColor = "red";
    ctx.shadowBlur = 15;
    ctx.fillStyle = "red";
    ctx.fillRect(komputer.x, komputer.y, komputer.width, komputer.height);
    ctx.shadowBlur = 0;

    // ==========================================
    // GAMBAR LAYAR GAME OVER (jika gameState = "GAMEOVER")
    // ==========================================
    if (gameState === "GAMEOVER") {
        // Overlay gelap di seluruh layar
        ctx.fillStyle = " rgba(0, 0, 0, 0.7)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // Tentukan teks berdasarkan pemenang
        let pesanMenang = "";
        let warnaMenang = "";
        
        if (player.score >= skorTarget) {
            pesanMenang = "KAMU MENANG!";
            warnaMenang = "lime";
        } else {
            pesanMenang = "KOMPUTER MENANG!";
            warnaMenang = "red";
        }
        
        // Teks utama (besar dan neon)
        ctx.font = "bold 70px Arial";
        ctx.textAlign = "center";
        ctx.shadowColor = warnaMenang;
        ctx.shadowBlur = 30;
        ctx.fillStyle = warnaMenang;
        ctx.fillText(pesanMenang, canvas.width / 2, canvas.height / 2);
        ctx.shadowBlur = 0;
        
        // Teks instruksi restart (lebih kecil)
        ctx.font = "24px Arial";
        ctx.fillStyle = "white";
        ctx.fillText("Tekan R untuk Main Lagi", canvas.width / 2, canvas.height / 2 + 60);
        
        // Teks skor akhir
        ctx.font = "20px Arial";
        ctx.fillStyle = " #aaa";
        ctx.fillText(
            `Skor Akhir: ${player.score} - ${komputer.score}`, 
            canvas.width / 2, 
            canvas.height / 2 + 100
        );
    }
}

// ==========================================
// FUNGSI DETEKSI TABRAKAN
// ==========================================
function checkCollision(bola, raket) {
    // Cek apakah bola berada di dalam "kotak" raket
    
    // Kondisi 1: Sisi kanan bola lebih ke kanan dari sisi kiri raket
    let kondisi1 = bola.x + bola.radius > raket.x;
    
    // Kondisi 2: Sisi kiri bola lebih ke kiri dari sisi kanan raket
    let kondisi2 = bola.x - bola.radius < raket.x + raket.width;
    
    // Kondisi 3: Sisi bawah bola lebih ke bawah dari sisi atas raket
    let kondisi3 = bola.y + bola.radius > raket.y;
    
    // Kondisi 4: Sisi atas bola lebih ke atas dari sisi bawah raket
    let kondisi4 = bola.y - bola.radius < raket.y + raket.height;
    
    // Jika KEEMPAT kondisi terpenuhi, berarti tabrakan!
    return kondisi1 && kondisi2 && kondisi3 && kondisi4;
}

// ==========================================
// FUNGSI RESET BOLA
// ==========================================
function resetBola() {
    // Kembalikan bola ke tengah layar
    bola.x = canvas.width / 2;
    bola.y = canvas.height / 2;
    
    // Reset kecepatan ke kecepatan awal
    bola.dx = 4;  // Kecepatan horizontal awal
    bola.dy = 3;  // Kecepatan vertikal awal
    
    // Acak arah bola (kiri atau kanan) supaya tidak bisa ditebak
    // Math.random() menghasilkan angka acak antara 0 dan 1
    let arahAcak = Math.random() < 0.5 ? -1 : 1;
    bola.dx = bola.dx * arahAcak;
}

// ==========================================
// FUNGSI UPDATE: Logika permainan
// ==========================================
function update() {
    // ==========================================
    // CEK GAME STATE: Jangan update kalau game sudah selesai!
    // ==========================================
    if (gameState !== "PLAYING") {
        return; // Keluar dari fungsi, jangan jalankan kode di bawahnya
    }

    // Gerakkan bola
    bola.x += bola.dx;
    bola.y += bola.dy;
    
    // Pantulkan bola di dinding ATAS dan BAWAH
    // Jika bola menyentuh tepi atas (y - radius <= 0)
    if (bola.y - bola.radius <= 0) {
        bola.dy = -bola.dy; // Balik arah vertikal
        bola.y = bola.radius; // Cegah bola "nyangkut" di dinding
    }
    
    // Jika bola menyentuh tepi bawah (y + radius >= 600)
    if (bola.y + bola.radius >= canvas.height) {
        bola.dy = -bola.dy;
        bola.y = canvas.height - bola.radius;
    }

    // ==========================================
    // DETEKSI TABRAKAN DENGAN RAKET PLAYER
    // ==========================================
    if (checkCollision(bola, player)) {
        // Balik arah horizontal bola
        bola.dx = -bola.dx;
        
        // Dorong bola keluar dari raket (mencegah bola nyangkut)
        bola.x = player.x + player.width + bola.radius;
        
        // Efek tambahan: Ubah arah vertikal berdasarkan posisi tabrakan
        // Jika bola menabrak bagian atas raket, bola akan bergerak ke atas
        let relativeIntersectY = (player.y + player.height / 2) - bola.y;
        let normalizedRelativeIntersectionY = relativeIntersectY / (player.height / 2);
        bola.dy = normalizedRelativeIntersectionY * 5; // Angka 5 menentukan sudut pantulan
    }
    
    // ==========================================
    // DETEKSI TABRAKAN DENGAN RAKET KOMPUTER
    // ==========================================
    if (checkCollision(bola, komputer)) {
        // Balik arah horizontal bola
        bola.dx = -bola.dx;
        
        // Dorong bola keluar dari raket
        bola.x = komputer.x - bola.radius;
        
        // Efek tambahan: Ubah arah vertikal berdasarkan posisi tabrakan
        let relativeIntersectY = (komputer.y + komputer.height / 2) - bola.y;
        let normalizedRelativeIntersectionY = relativeIntersectY / (komputer.height / 2);
        bola.dy = normalizedRelativeIntersectionY * 5;
    }

    // ==========================================
    // LOGIKA PLAYER: Cek saklar dan gerakkan raket
    // ==========================================
    
    // Jika saklar UP menyala, gerakkan raket ke atas
    if (isKeyUp) {
        player.y -= player.speed; // Kurangi Y = gerak ke atas
    }
    
    // Jika saklar DOWN menyala, gerakkan raket ke bawah
    if (isKeyDown) {
        player.y += player.speed; // Tambah Y = gerak ke bawah
    }
    
    // ==========================================
    // BATASAN: Cegah raket keluar dari layar!
    // ==========================================
    
    // Jika raket terlalu ke atas (Y < 0), paksa kembali ke 0
    if (player.y < 0) {
        player.y = 0;
    }
    
    // Jika raket terlalu ke bawah (Y + height > 600), paksa kembali
    if (player.y + player.height > canvas.height) {
        player.y = canvas.height - player.height;
    }

    // ==========================================
    // LOGIKA KOMPUTER (AI SEDERHANA)
    // ==========================================
    // Komputer mengikuti posisi Y bola
    if (komputer.y + komputer.height / 2 < bola.y) {
        // Jika tengah raket komputer di atas bola, gerakkan ke bawah
        komputer.y += komputer.speed;
    } else if (komputer.y + komputer.height / 2 > bola.y) {
        // Jika tengah raket komputer di bawah bola, gerakkan ke atas
        komputer.y -= komputer.speed;
    }
    
    // Batasan komputer (agar tidak keluar layar)
    if (komputer.y < 0) {
        komputer.y = 0;
    }
    
    if (komputer.y + komputer.height > canvas.height) {
        komputer.y = canvas.height - komputer.height;
    }

    // ==========================================
    // DETEKSI BOLA KELUAR LAYAR (KIRI & KANAN)
    // ==========================================
    
    // Bola keluar dari KIRI -> Komputer dapat poin
    if (bola.x + bola.radius < 0) {
        komputer.score++;
        resetBola();
    }
    
    // Bola keluar dari KANAN -> Player dapat poin
    if (bola.x - bola.radius > canvas.width) {
        player.score++;
        resetBola();
    }
    
    // ==========================================
    // CEK KONDISI MENANG
    // ==========================================
    if (player.score >= skorTarget) {
        gameState = "GAMEOVER"; // Ubah mode game
    }
    
    if (komputer.score >= skorTarget) {
        gameState = "GAMEOVER";
    }
}

// ==========================================
// GAME LOOP
// ==========================================
function gameLoop() {
    update();
    draw();
    requestAnimationFrame(gameLoop);
}

// Mulai permainan!
gameLoop();