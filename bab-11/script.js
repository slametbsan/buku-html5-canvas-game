const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// ==========================================
// OBJEK PLAYER
// ==========================================
const player = {
    x: 375,
    y: 550,
    width: 50,
    height: 20,
    speed: 6
};

// ==========================================
// ARRAY METEOR
// ==========================================
let meteors = [];  // Array untuk meteor (musuh)
let koin = [];     // Array untuk koin (teman!)

// ==========================================
// VARIABEL SPAWNING (Jam internal)
// ==========================================
let frameCounter = 0;
let spawnRateMeteor = 60;  // Spawn meteor setiap 60 frame (1 detik)
let spawnRateKoin = 180;   // Spawn koin setiap 180 frame (3 detik)

// ==========================================
// VARIABEL GAME
// ==========================================
let score = 0;           // Skor pemain (dari koin)
let gameState = "PLAYING"; // "PLAYING" atau "GAMEOVER"
let highScore = 0;       // Skor tertinggi (disimpan sementara)

// ==========================================
// FUNGSI SPAWN METEOR
// ==========================================
function spawnMeteor() {
    // Buat objek meteor baru dengan properti acak
    let meteorBaru = {
        x: Math.random() * canvas.width,        // Posisi X acak (0 sampai 800)
        y: -30,                                  // Mulai dari atas layar (di luar view)
        radius: 10 + Math.random() * 20,        // Radius acak antara 10 - 30
        speed: 2 + Math.random() * 3,           // Kecepatan acak antara 2 - 5
        warna: "orange"                          // Warna default
    };
    
    // 20% kemungkinan meteor berwarna MERAH (lebih cepat & berbahaya!)
    if (Math.random() < 0.2) {
        meteorBaru.warna = "red";
        meteorBaru.speed += 2; // Meteor merah lebih cepat
    }
    
    // Masukkan ke array meteors
    meteors.push(meteorBaru);
    
    console.log("Meteor baru muncul! Total:", meteors.length);
}

// ==========================================
// FUNGSI SPAWN KOIN
// ==========================================
function spawnKoin() {
    // Tentukan jenis koin secara acak
    let jenisKoin = "perak"; // Default
    let nilaiKoin = 5;
    let warnaKoin = "silver";
    let radiusKoin = 10;
    
    // 50% perak, 35% emas, 15% berlian
    let angkaAcak = Math.random();
    if (angkaAcak < 0.15) {
        // 15% kesempatan dapat BERLIAN
        jenisKoin = "berlian";
        nilaiKoin = 50;
        warnaKoin = "cyan";
        radiusKoin = 16;
    } else if (angkaAcak < 0.50) {
        // 35% kesempatan dapat EMAS (0.15 sampai 0.50)
        jenisKoin = "emas";
        nilaiKoin = 15;
        warnaKoin = "gold";
        radiusKoin = 13;
    } else {
        // 50% kesempatan dapat PERAK
        jenisKoin = "perak";
        nilaiKoin = 5;
        warnaKoin = "silver";
        radiusKoin = 10;
    }
    
    let koinBaru = {
        x: Math.random() * (canvas.width - 40) + 20,
        y: -20,
        radius: radiusKoin,
        speed: 2.5,
        rotasi: 0,
        jenis: jenisKoin,
        nilai: nilaiKoin,
        warna: warnaKoin
    };
    
    koin.push(koinBaru);
    
    // Kalau dapat berlian, beri tahu player!
    if (jenisKoin === "berlian") {
        console.log("💎 KOIN BERLIAN LANGKA MUNCUL!");
    }
}

// ==========================================
// VARIABEL KONTROL
// ==========================================
let isKeyLeft = false;
let isKeyRight = false;

// ==========================================
// EVENT LISTENER
// ==========================================
window.addEventListener("keydown", function(event) {
    if (event.key === "ArrowLeft" || event.key === "a" || event.key === "A") {
        isKeyLeft = true;
    }
    if (event.key === "ArrowRight" || event.key === "d" || event.key === "D") {
        isKeyRight = true;
    }

    // ==========================================
    // TOMBOL RESTART (R)
    // ==========================================
    if ((event.key === "r" || event.key === "R") && gameState === "GAMEOVER") {
        // Reset skor
        score = 0;
        
        // Kosongkan array meteor dan koin
        meteors = [];
        koin = [];
        
        // Reset frame counter
        frameCounter = 0;
        
        // Kembalikan posisi player ke tengah
        player.x = 375;
        
        // Kembalikan mode game ke PLAYING
        gameState = "PLAYING";
        
        console.log("🔄 Game dimulai ulang!");
    }
});

window.addEventListener("keyup", function(event) {
    if (event.key === "ArrowLeft" || event.key === "a" || event.key === "A") {
        isKeyLeft = false;
    }
    if (event.key === "ArrowRight" || event.key === "d" || event.key === "D") {
        isKeyRight = false;
    }
});

// ==========================================
// FUNGSI DRAW
// ==========================================
function draw() {
    // Hapus layar
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Background
    ctx.fillStyle = " #0a0a2e"; // Warna biru gelap (luar angkasa)
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Gambar bintang-bintang kecil (dekorasi)
    ctx.fillStyle = "white";

    // Kita gambar beberapa titik statis sebagai bintang
    ctx.fillRect(50, 30, 2, 2);
    ctx.fillRect(150, 100, 1, 1);
    ctx.fillRect(300, 50, 2, 2);
    ctx.fillRect(450, 150, 1, 1);
    ctx.fillRect(600, 80, 2, 2);
    ctx.fillRect(720, 200, 1, 1);
    ctx.fillRect(200, 300, 2, 2);
    ctx.fillRect(500, 400, 1, 1);
    ctx.fillRect(650, 350, 2, 2);

    // ==========================================
    // GAMBAR SKOR (HUD - Heads Up Display)
    // ==========================================
    ctx.shadowBlur = 0;
    ctx.font = "bold 24px Arial";
    ctx.textAlign = "left";
    ctx.fillStyle = "gold";
    ctx.fillText(`💰 Skor: ${score}`, 20, 35);
    
    ctx.fillStyle = "white";
    ctx.font = "18px Arial";
    ctx.fillText(`🏆 High Score: ${highScore}`, 20, 60);

    
    // ==========================================
    // GAMBAR SEMUA METEOR (menggunakan for loop!)
    // ==========================================
    for (let i = 0; i < meteors.length; i++) {
        let m = meteors[i]; // Ambil meteor ke-i
        
        ctx.shadowColor = m.warna;
        ctx.shadowBlur = 15;
        ctx.fillStyle = m.warna;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
    }

    // ==========================================
    // GAMBAR SEMUA KOIN (Lingkaran Kuning dengan Simbol "$")
    // ==========================================
    for (let i = 0; i < koin.length; i++) {
        let k = koin[i];
        
        // Efek glow sesuai warna koin
        ctx.shadowColor = k.warna;
        ctx.shadowBlur = k.jenis === "berlian" ? 30 : 15;
        ctx.fillStyle = k.warna;
        ctx.beginPath();
        ctx.arc(k.x, k.y, k.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
        
        // Simbol di tengah koin
        let simbol = "$";
        let warnaSimbol = " #555";
        
        if (k.jenis === "perak") {
            simbol = "5";
            warnaSimbol = " #666";
        } else if (k.jenis === "emas") {
            simbol = "15";
            warnaSimbol = " #8B6914";
        } else if (k.jenis === "berlian") {
            simbol = "💎";
            warnaSimbol = "white";
        }
        
        ctx.fillStyle = warnaSimbol;
        ctx.font = `bold ${k.radius}px Arial`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(simbol, k.x, k.y);
    }
    
    // ==========================================
    // GAMBAR PLAYER (Pesawat)
    // ==========================================
    ctx.shadowColor = "cyan";
    ctx.shadowBlur = 15;
    ctx.fillStyle = "cyan";

    // Gambar badan pesawat (segitiga sederhana menggunakan kotak)
    ctx.fillRect(player.x, player.y, player.width, player.height);

    // Tambahkan "kokpit" di atas
    ctx.fillRect(player.x + 15, player.y - 10, 20, 10);
    ctx.shadowBlur = 0;

    // ==========================================
    // LAYAR GAME OVER
    // ==========================================
    if (gameState === "GAMEOVER") {
        // Overlay gelap
        ctx.fillStyle = " rgba(0, 0, 0, 0.8)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // Teks GAME OVER (besar dan merah)
        ctx.font = "bold 80px Arial";
        ctx.textAlign = "center";
        ctx.shadowColor = "red";
        ctx.shadowBlur = 30;
        ctx.fillStyle = "red";
        ctx.fillText("GAME OVER", canvas.width / 2, canvas.height / 2 - 40);
        ctx.shadowBlur = 0;
        
        // Teks skor akhir
        ctx.font = "32px Arial";
        ctx.fillStyle = "gold";
        ctx.fillText(`Skor Akhir: ${score}`, canvas.width / 2, canvas.height / 2 + 20);
        
        // Teks high score
        ctx.font = "24px Arial";
        ctx.fillStyle = "white";
        ctx.fillText(`High Score: ${highScore}`, canvas.width / 2, canvas.height / 2 + 60);
        
        // Instruksi restart
        ctx.font = "20px Arial";
        ctx.fillStyle = " #aaa";
        ctx.fillText("Tekan R untuk Main Lagi", canvas.width / 2, canvas.height / 2 + 110);
    }

}

// ==========================================
// FUNGSI DETEKSI TABRAKAN: LINGKARAN vs KOTAK
// ==========================================
function checkCircleRectCollision(circle, rect) {
    // Cari titik terdekat di kotak ke lingkaran
    let closestX = Math.max(rect.x, Math.min(circle.x, rect.x + rect.width));
    let closestY = Math.max(rect.y, Math.min(circle.y, rect.y + rect.height));
    
    // Hitung jarak dari titik terdekat ke pusat lingkaran
    let distanceX = circle.x - closestX;
    let distanceY = circle.y - closestY;
    
    // Gunakan teorema Pythagoras untuk hitung jarak
    let distanceSquared = (distanceX * distanceX) + (distanceY * distanceY);
    
    // Jika jarak kuadrat kurang dari radius kuadrat, berarti tabrakan!
    let radiusSquared = circle.radius * circle.radius;
    
    return distanceSquared < radiusSquared;
}

// ==========================================
// FUNGSI UPDATE
// ==========================================
function update() {
    // Jangan update kalau game sudah selesai!
    if (gameState !== "PLAYING") {
        return;
    }

    // Tambah frame counter
    frameCounter++;
    
    // ==========================================
    // SPAWNING OTOMATIS
    // ==========================================
    
    // Spawn meteor setiap spawnRateMeteor frame
    if (frameCounter % spawnRateMeteor === 0) {
        spawnMeteor();
    }
    
    // Spawn koin setiap spawnRateKoin frame
    if (frameCounter % spawnRateKoin === 0) {
        spawnKoin();
    }

    // ==========================================
    // GERAKKAN PLAYER (Horizontal: Kiri-Kanan)
    // ==========================================
    if (isKeyLeft) {
        player.x -= player.speed;
    }
    if (isKeyRight) {
        player.x += player.speed;
    }
    
    // Batasan player (kiri dan kanan)
    if (player.x < 0) {
        player.x = 0;
    }
    if (player.x + player.width > canvas.width) {
        player.x = canvas.width - player.width;
    }
    
    // ==========================================
    // GERAKKAN METEOR & HAPUS YANG KELUAR LAYAR
    // ==========================================
    // PENTING: Loop dari BELAKANG ke DEPAN saat menghapus item!
    for (let i = meteors.length - 1; i >= 0; i--) {
        let m = meteors[i];
        m.y += m.speed;
        
        // Kalau meteor sudah keluar bawah layar, hapus dari array
        if (m.y - m.radius > canvas.height) {
            meteors.splice(i, 1);
        }
    }
    
    // ==========================================
    // GERAKKAN KOIN & HAPUS YANG KELUAR LAYAR
    // ==========================================
    for (let i = koin.length - 1; i >= 0; i--) {
        let k = koin[i];
        k.y += k.speed;
        k.rotasi += 0.1; // Animasi rotasi (untuk nanti)
        
        if (k.y - k.radius > canvas.height) {
            koin.splice(i, 1);
        }
    }

    // ==========================================
    // DETEKSI TABRAKAN PLAYER vs METEOR
    // ==========================================
    for (let i = meteors.length - 1; i >= 0; i--) {
        let m = meteors[i];
        
        // Cek apakah meteor ini menabrak player
        if (checkCircleRectCollision(m, player)) {
            // GAME OVER!
            gameState = "GAMEOVER";
            
            // Simpan high score kalau skor sekarang lebih tinggi
            if (score > highScore) {
                highScore = score;
                // SIMPAN ke brankas browser!
                localStorage.setItem("hujanMeteorHighScore", String(highScore));
                console.log("🏆 HIGH SCORE BARU tersimpan:", highScore);
            }
            
            console.log("💥 GAME OVER! Skor:", score);
            break; // Keluar dari loop, tidak perlu cek meteor lain
        }
    }

    // ==========================================
    // DETEKSI TABRAKAN PLAYER vs KOIN
    // ==========================================
    for (let i = koin.length - 1; i >= 0; i--) {
        let k = koin[i];
        
        // Cek apakah koin ini ditabrak player
        if (checkCircleRectCollision(k, player)) {
            // Tambahkan nilai sesuai jenis koin!
            score += k.nilai;
            koin.splice(i, 1);
            
            // Pesan berbeda sesuai jenis koin
            if (k.jenis === "berlian") {
                console.log("💎 BERLIAN! +" + k.nilai + " poin!");
            } else if (k.jenis === "emas") {
                console.log("🥇 EMAS! +" + k.nilai + " poin!");
            } else {
                console.log("💰 +" + k.nilai + " poin. Skor:", score);
            }
        }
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

gameLoop();
