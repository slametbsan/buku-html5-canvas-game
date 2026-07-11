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
// ARRAY PELURU & VARIABEL TEMBAK
// ==========================================
let peluru = [];
let frameCounter = 0;
let cooldownTembak = 15; // Jeda 15 frame antara setiap tembakan (0.25 detik)
let lastShotFrame = 0;   // Frame terakhir kali menembak
let isKeyShoot = false;  // Saklar untuk tombol tembak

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

    // Tombol TEMBAK (SPACE)
    if (event.key === " " || event.key === "Spacebar") {
        isKeyShoot = true;
        event.preventDefault(); // Mencegah browser scroll saat tekan SPACE
    }

});
window.addEventListener("keyup", function(event) {
    if (event.key === "ArrowLeft" || event.key === "a" || event.key === "A") {
        isKeyLeft = false;
    }
    if (event.key === "ArrowRight" || event.key === "d" || event.key === "D") {
        isKeyRight = false;
    }

    if (event.key === " " || event.key === "Spacebar") {
        isKeyShoot = false;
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

    // ==========================================
    // GAMBAR SEMUA PELURU
    // ==========================================
    for (let i = 0; i < peluru.length; i++) {
        let p = peluru[i];
        
        ctx.shadowColor = p.warna;
        ctx.shadowBlur = 10;
        ctx.fillStyle = p.warna;
        ctx.fillRect(p.x, p.y, p.width, p.height);
        ctx.shadowBlur = 0;
    }
    
    // ==========================================
    // GAMBAR SEMUA PARTIKEL
    // ==========================================
    for (let i = 0; i < partikel.length; i++) {
        let pt = partikel[i];
        
        // Opacity berkurang seiring umur partikel
        let opacity = pt.life / 20;
        ctx.fillStyle = `rgba(255, 165, 0, ${opacity})`; // Orange dengan transparansi
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.radius, 0, Math.PI * 2);
        ctx.fill();
    }

}

// ==========================================
// FUNGSI TEMBAK
// ==========================================
function tembak() {
    // Cek apakah cooldown sudah selesai
    if (frameCounter - lastShotFrame >= cooldownTembak) {
        // Buat peluru baru di posisi atas pesawat
        let peluruBaru = {
            x: player.x + player.width / 2 - 4, // Tengah pesawat (dikurangi setengah lebar peluru)
            y: player.y - 10,                    // Sedikit di atas pesawat
            width: 8,
            height: 20,
            speed: 10,
            warna: "cyan"
        };
        
        peluru.push(peluruBaru);
        lastShotFrame = frameCounter; // Update frame terakhir menembak
        
        // Buat efek partikel saat menembak
        buatEfekTembakan(player.x + player.width / 2, player.y);
        
        console.log("🔫 Tembak! Total peluru:", peluru.length);
    }
}

// ==========================================
// ARRAY PARTIKEL
// ==========================================
let partikel = [];

// ==========================================
// FUNGSI BUAT EFEK TEMBAKAN
// ==========================================
function buatEfekTembakan(x, y) {
    // Buat 5 partikel kecil
    for (let i = 0; i < 5; i++) {
        let partikelBaru = {
            x: x,
            y: y,
            vx: (Math.random() - 0.5) * 4, // Kecepatan horizontal acak (-2 sampai 2)
            vy: Math.random() * 3 + 2,     // Kecepatan vertikal ke bawah (2 sampai 5)
            radius: 2 + Math.random() * 2, // Radius acak (2 sampai 4)
            life: 20,                       // Umur partikel (frame)
            warna: "orange"
        };
        
        partikel.push(partikelBaru);
    }
}

// ==========================================
// FUNGSI UPDATE
// ==========================================
function update() {
    frameCounter++;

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

    // ==========================================
    // TEMBAK kalau tombol SPACE ditekan
    // ==========================================
    if (isKeyShoot) {
        tembak();
    }
    
    // ==========================================
    // GERAKKAN PELURU & HAPUS YANG KELUAR LAYAR
    // ==========================================
    for (let i = peluru.length - 1; i >= 0; i--) {
        let p = peluru[i];
        p.y -= p.speed; // Peluru bergerak ke atas (Y berkurang)
        
        // Kalau peluru sudah keluar atas layar, hapus dari array
        if (p.y + p.height < 0) {
            peluru.splice(i, 1);
        }
    }
    
    // ==========================================
    // GERAKKAN PARTIKEL & HAPUS YANG SUDAH MATI
    // ==========================================
    for (let i = partikel.length - 1; i >= 0; i--) {
        let pt = partikel[i];
        
        pt.x += pt.vx; // Gerak horizontal
        pt.y += pt.vy; // Gerak vertikal
        pt.life--;     // Kurangi umur
        
        // Kalau umur sudah 0, hapus dari array
        if (pt.life <= 0) {
            partikel.splice(i, 1);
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

// ==========================================
// FUNGSI MULAI GAME (dipanggil setelah semua gambar dimuat)
// ==========================================
function mulaiGame() {
    console.log("🎮 Game dimulai!");
    gameLoop();
}
