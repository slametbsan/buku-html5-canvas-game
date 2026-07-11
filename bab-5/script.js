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
}

// ==========================================
// FUNGSI UPDATE: Logika permainan
// ==========================================
function update() {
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
    
    // CATATAN: Kita BELUM menangani jika bola keluar kiri/kanan.
    // Itu akan kita bahas di Bab 7 (Sistem Skor)!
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