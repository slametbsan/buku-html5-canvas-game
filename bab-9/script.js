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
    let koinBaru = {
        x: Math.random() * (canvas.width - 40) + 20, // Acak, tapi tidak terlalu dekat tepi
        y: -20,
        radius: 12,
        speed: 2.5,
        rotasi: 0 // Untuk animasi berputar nanti
    };
    
    koin.push(koinBaru);
    
    console.log("Koin baru muncul! Total:", koin.length);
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
        
        // Lingkaran emas
        ctx.shadowColor = "gold";
        ctx.shadowBlur = 20;
        ctx.fillStyle = "gold";
        ctx.beginPath();
        ctx.arc(k.x, k.y, k.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
        
        // Simbol "$" di tengah koin
        ctx.fillStyle = " #8B6914"; // Warna cokelat tua
        ctx.font = "bold 14px Arial";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("$", k.x, k.y);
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
}

// ==========================================
// FUNGSI UPDATE
// ==========================================
function update() {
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
