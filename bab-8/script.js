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
let meteors = [];

// Isi array dengan 5 meteor awal
meteors.push({ x: 100, y: 50, radius: 15, speed: 2 });
meteors.push({ x: 250, y: -30, radius: 20, speed: 3 });
meteors.push({ x: 400, y: -80, radius: 12, speed: 1.5 });
meteors.push({ x: 550, y: -10, radius: 18, speed: 2.5 });
meteors.push({ x: 700, y: -120, radius: 25, speed: 3.5 });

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
        
        ctx.shadowColor = "orange";
        ctx.shadowBlur = 15;
        ctx.fillStyle = "orange";
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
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
    // GERAKKAN SEMUA METEOR (menggunakan for loop!)
    // ==========================================
    for (let i = 0; i < meteors.length; i++) {
        let m = meteors[i];
        
        // Gerakkan meteor ke bawah
        m.y += m.speed;
        
        // Jika meteor sudah keluar dari bawah layar
        if (m.y - m.radius > canvas.height) {
            // Kembalikan ke atas dengan posisi X acak
            m.y = -m.radius; // Mulai dari atas layar
            m.x = Math.random() * canvas.width; // Posisi X acak
            
            // Acak juga kecepatan dan ukurannya supaya lebih bervariasi
            m.speed = 1 + Math.random() * 3; // Kecepatan antara 1 sampai 4
            m.radius = 10 + Math.random() * 15; // Radius antara 10 sampai 25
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
