const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// ==========================================
// SISTEM LOADING GAMBAR
// ==========================================
// Objek untuk menyimpan semua gambar
const gambar = {
    pesawat: null,
    alien: null,
    peluru: null
};

// Array untuk melacak berapa gambar yang sudah dimuat
let gambarDimuat = 0;
let totalGambar = 3; // Kita punya 3 gambar

// Fungsi untuk memuat satu gambar
function muatGambar(nama, path) {
    let img = new Image();
    img.src = path;
    
    img.onload = function() {
        console.log(`✅ ${nama} berhasil dimuat!`);
        gambar[nama] = img; // Simpan ke objek gambar
        gambarDimuat++;
        
        // Cek apakah semua gambar sudah dimuat
        if (gambarDimuat === totalGambar) {
            console.log("🎉 Semua gambar berhasil dimuat! Game siap dimulai!");
            mulaiGame();
        }
    };
    
    img.onerror = function() {
        console.error(`❌ Gagal memuat gambar: ${path}`);
    };
}

// Muat semua gambar
muatGambar("pesawat", "assets/images/pesawat.png");
muatGambar("alien", "assets/images/alien.png");
muatGambar("peluru", "assets/images/peluru.png");

// ==========================================
// OBJEK PLAYER
// ==========================================
const player = {
    x: 375,
    y: 500,
    width: 64,
    height: 64,
    speed: 6
};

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
    
    // Background luar angkasa
    ctx.fillStyle = " #0a0a2e";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Bintang dekorasi
    ctx.fillStyle = "white";
    ctx.fillRect(50, 30, 2, 2);
    ctx.fillRect(150, 100, 1, 1);
    ctx.fillRect(300, 50, 2, 2);
    ctx.fillRect(450, 150, 1, 1);
    ctx.fillRect(600, 80, 2, 2);
    ctx.fillRect(720, 200, 1, 1);
    
    // Gambar pesawat player
    ctx.drawImage(gambar.pesawat, player.x, player.y, player.width, player.height);
}

// ==========================================
// FUNGSI UPDATE
// ==========================================
function update() {
    // Gerakkan player
    if (isKeyLeft) {
        player.x -= player.speed;
    }
    if (isKeyRight) {
        player.x += player.speed;
    }
    
    // Batasan player
    if (player.x < 0) {
        player.x = 0;
    }
    if (player.x + player.width > canvas.width) {
        player.x = canvas.width - player.width;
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

// ==========================================
// FUNGSI MULAI GAME (dipanggil setelah semua gambar dimuat)
// ==========================================
function mulaiGame() {
    console.log("🎮 Game dimulai!");
    gameLoop();
}
