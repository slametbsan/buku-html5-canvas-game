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
// SISTEM LOADING AUDIO
// ==========================================
const audio = {
    tembakan: null,
    ledakan: null,
    alienHancur: null,
    alienBesarMuncul: null,  // ← BARU
    highScore: null,          // ← BARU
    musik: null
};

let audioDimuat = 0;
let totalAudio = 6;

function muatAudio(nama, path) {
    let snd = new Audio();
    snd.src = path;
    snd.preload = "auto"; // Preload audio ke memori
    
    snd.addEventListener("canplaythrough", function() {
        console.log(`✅ ${nama} berhasil dimuat!`);
        audio[nama] = snd;
        audioDimuat++;
        
        // Cek apakah semua audio sudah dimuat
        if (audioDimuat === totalAudio) {
            console.log("🎉 Semua audio berhasil dimuat!");
        }
    });
    
    snd.onerror = function() {
        console.error(`❌ Gagal memuat audio: ${path}`);
    };
}

// Muat semua audio
muatAudio("tembakan", "assets/audio/tembakan.mp3");
muatAudio("ledakan", "assets/audio/ledakan.mp3");
muatAudio("alienHancur", "assets/audio/alien-hancur.mp3");
muatAudio("musik", "assets/audio/musik.mp3");
muatAudio("alienBesarMuncul", "assets/audio/alien-besar-muncul.mp3");
muatAudio("highScore", "assets/audio/high-score.mp3");

// ==========================================
// SETUP BGM (Musik Latar)
// ==========================================
if (audio.musik) {
    audio.musik.loop = true;      // Putar berulang-ulang
    audio.musik.volume = 0.3;     // Volume 30% (tidak terlalu keras)
}

// Variabel untuk melacak apakah BGM sudah dimulai
let bgmDimulai = false;

// Fungsi untuk memulai BGM (dipanggil setelah interaksi pertama)
function mulaiBGM() {
    if (!bgmDimulai && audio.musik) {
        audio.musik.play().catch(error => {
            console.log("❌ Gagal memutar BGM:", error);
        });
        bgmDimulai = true;
        console.log("🎵 BGM dimulai!");
    }
}

// ==========================================
// FUNGSI PUTAR SFX
// ==========================================
function putarTembakan() {
    if (audio.tembakan) {
        // Clone audio supaya bisa diputar bersamaan
        let sfx = audio.tembakan.cloneNode();
        sfx.volume = 0.4;
        sfx.play().catch(error => {
            console.log("❌ Gagal memutar SFX tembakan:", error);
        });
    }
}

function putarLedakan() {
    if (audio.ledakan) {
        let sfx = audio.ledakan.cloneNode();
        sfx.volume = 0.5;
        sfx.play().catch(error => {
            console.log("❌ Gagal memutar SFX ledakan:", error);
        });
    }
}

function putarAlienHancur() {
    if (audio.alienHancur) {
        let sfx = audio.alienHancur.cloneNode();
        sfx.volume = 0.3;
        sfx.play().catch(error => {
            console.log("❌ Gagal memutar SFX alien hancur:", error);
        });
    }
}

function putarAlienBesarMuncul() {
    if (audio.alienBesarMuncul) {
        let sfx = audio.alienBesarMuncul.cloneNode();
        sfx.volume = 0.6;
        sfx.play().catch(error => {
            console.log("❌ Gagal memutar SFX:", error);
        });
    }
}

function putarHighScore() {
    if (audio.highScore) {
        let sfx = audio.highScore.cloneNode();
        sfx.volume = 0.7;
        sfx.play().catch(error => {
            console.log("❌ Gagal memutar SFX:", error);
        });
    }
}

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

    // ==========================================
    // TOMBOL MENU & NAVIGASI
    // ==========================================
    
    // ENTER: Mulai game dari MENU atau restart dari GAMEOVER
    if (event.key === "Enter") {
        if (gameState === "MENU" || gameState === "GAMEOVER") {
            // Fade to black, lalu mulai game, lalu fade in
            fadeTo(1, function() {
                mulaiBGM();
                mulaiGameBaru();
                fadeTo(0); // Fade in kembali
            });
        }
    }
    
    // P: Pause / Unpause (hanya saat PLAYING atau PAUSED)
    if (event.key === "p" || event.key === "P") {
        if (gameState === "PLAYING") {
            gameState = "PAUSED";
            console.log("⏸️ Game di-pause");
        } else if (gameState === "PAUSED") {
            gameState = "PLAYING";
            console.log("▶️ Game dilanjutkan");
        }
    }
    
    // R: Restart game (hanya saat GAMEOVER)
    if ((event.key === "r" || event.key === "R") && gameState === "GAMEOVER") {
        mulaiGameBaru();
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
        putarTembakan(); // 🔊 Putar SFX tembakan!
        
        console.log("🔫 Tembak! Total peluru:", peluru.length);
    }
}

// ==========================================
// ARRAY PARTIKEL
// ==========================================
let partikel = [];

// ==========================================
// VARIABEL SCREEN SHAKE
// ==========================================
let shakeIntensity = 0;      // Seberapa kuat getaran (piksel)
let shakeDuration = 0;       // Berapa frame getaran bertahan
let shakeOffsetX = 0;        // Offset horizontal saat ini
let shakeOffsetY = 0;        // Offset vertikal saat ini

// variabel untuk slow motion
let slowMotion = false;
let slowMotionDuration = 0;
let slowMotionFactor = 0.3; // 30% kecepatan normal

// ==========================================
// VARIABEL FADE TRANSITION
// ==========================================
let fadeAlpha = 0;           // Transparansi overlay (0 = tidak ada, 1 = hitam total)
let fadeTarget = 0;          // Target transparansi
let fadeSpeed = 0.05;        // Kecepatan fade (per frame)
let isFading = false;        // Apakah sedang fade?

// ==========================================
// VARIABEL FLASH EFFECT
// ==========================================
let flashAlpha = 0;
let flashDecay = 0.1; // Seberapa cepat flash memudar

// ==========================================
// VARIABEL GAME STATE
// ==========================================
let gameState = "MENU"; // "MENU", "PLAYING", "PAUSED", "GAMEOVER"
let score = 0;
let highScore = Number(localStorage.getItem("pertarunganLuarAngkasaHighScore")) || 0;

// ==========================================
// ARRAY ALIEN (Musuh!)
// ==========================================
let alien = [];
let spawnRateAlien = 90;  // Spawn alien setiap 90 frame (1.5 detik)

// ==========================================
// FUNGSI TRIGGER FLASH
// ==========================================
function triggerFlash() {
    flashAlpha = 1;
    console.log("⚡ Flash!");
}

// ==========================================
// FUNGSI TRIGGER SCREEN SHAKE
// ==========================================
function triggerScreenShake(intensity, duration) {
    shakeIntensity = intensity;
    shakeDuration = duration;
    console.log(`💥 Screen shake! Intensitas: ${intensity}, Durasi: ${duration} frame`);
}

// fungsi trigger slow motion
function triggerSlowMotion(duration) {
    slowMotion = true;
    slowMotionDuration = duration;
    console.log(`🐌 Slow motion! Durasi: ${duration} frame`);
}

// ==========================================
// FUNGSI FADE IN/OUT
// ==========================================
function fadeTo(targetAlpha, callback) {
    fadeTarget = targetAlpha;
    isFading = true;
    
    // Simpan callback untuk dipanggil setelah fade selesai
    if (callback) {
        fadeCallback = callback;
    }
}

let fadeCallback = null;

// ==========================================
// FUNGSI SPAWN ALIEN
// ==========================================
function spawnAlien() {
    // Tentukan tipe alien secara acak
    let tipeAlien = "biasa"; // Default
    let radiusAlien = 24;
    let speedAlien = 2;
    let warnaAlien = "lime";
    let hpAlien = 1;
    
    let angkaAcak = Math.random();
    
    if (angkaAcak < 0.15) {
        // 15%: Alien CEPAT (kecil, merah, sulit ditembak)
        tipeAlien = "cepat";
        radiusAlien = 18;
        speedAlien = 4;
        warnaAlien = "red";
    } else if (angkaAcak < 0.35) {
        // 20%: Alien ZIG-ZAG (bergerak menyamping)
        tipeAlien = "zigzag";
        radiusAlien = 26;
        speedAlien = 2.5;
        warnaAlien = "purple";
    } else if (angkaAcak < 0.50) {
        // 15%: Alien BESAR (butuh 3 tembakan!)
        tipeAlien = "besar";
        radiusAlien = 40;
        speedAlien = 1.5;
        warnaAlien = "orange";
        hpAlien = 3;
    }
    
    let alienBaru = {
        x: Math.random() * (canvas.width - 80) + 50, // Posisi X acak (margin 40px)
        y: -50,                                        // Mulai di atas layar
        radius: radiusAlien,
        speed: speedAlien,
        warna: warnaAlien,
        tipe: tipeAlien,
        hp: hpAlien,
        waktuLahir: frameCounter, // Untuk animasi zig-zag
        rotasi: 0                 // Untuk animasi putar
    };
    
    alien.push(alienBaru);
    
    if (tipeAlien === "besar") {
        console.log("⚠️ ALIEN BESAR MUNCUL! Butuh 3 tembakan!");
        putarAlienBesarMuncul();  // ← BARU: SFX warning
        triggerScreenShake(5, 10);  // BARU: Screen shake kecil saat alien besar muncul
    }
}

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
// FUNGSI BUAT LEDAKAN BESAR
// ==========================================
function buatLedakanBesar(x, y) {
    // Buat 30 partikel dengan variasi
    for (let i = 0; i < 30; i++) {
        // Warna acak: orange, yellow, red
        let warnaAcak = ["orange", "yellow", "red"][Math.floor(Math.random() * 3)];
        
        let partikelBaru = {
            x: x,
            y: y,
            // Kecepatan ke segala arah (360 derajat)
            vx: (Math.random() - 0.5) * 12, // -6 sampai 6
            vy: (Math.random() - 0.5) * 12, // -6 sampai 6
            radius: 3 + Math.random() * 5,  // 3 sampai 8
            life: 40 + Math.random() * 20,  // 40 sampai 60 frame
            warna: warnaAcak
        };
        
        partikel.push(partikelBaru);
    }
    
    console.log("💥 Ledakan besar! 30 partikel dibuat");
}

// ==========================================
// FUNGSI BUAT PERCIKAN (saat peluru kena alien)
// ==========================================
function buatPercikan(x, y) {
    for (let i = 0; i < 3; i++) {
        let partikelBaru = {
            x: x,
            y: y,
            vx: (Math.random() - 0.5) * 3,
            vy: (Math.random() - 0.5) * 3,
            radius: 1 + Math.random() * 2,
            life: 10,
            warna: "white"
        };
        partikel.push(partikelBaru);
    }
}

// ==========================================
// FUNGSI BUAT LEDAKAN ALIEN (saat alien hancur)
// ==========================================
function buatLedakanAlien(x, y, warna) {
    // Buat 20 partikel dengan warna alien
    for (let i = 0; i < 20; i++) {
        let partikelBaru = {
            x: x,
            y: y,
            vx: (Math.random() - 0.5) * 10,
            vy: (Math.random() - 0.5) * 10,
            radius: 2 + Math.random() * 4,
            life: 30 + Math.random() * 20,
            warna: warna // Pakai warna alien yang hancur!
        };
        partikel.push(partikelBaru);
    }
    
    console.log(`💥 Ledakan ${warna}! 20 partikel dibuat`);
}

// ==========================================
// FUNGSI DETEKSI TABRAKAN: LINGKARAN vs LINGKARAN
// ==========================================
function checkCircleCollision(lingkaran1, lingkaran2) {
    // Hitung jarak horizontal dan vertikal antara dua pusat
    let dx = lingkaran1.x - lingkaran2.x;
    let dy = lingkaran1.y - lingkaran2.y;
    
    // Gunakan teorema Pythagoras untuk hitung jarak kuadrat
    let jarakKuadrat = (dx * dx) + (dy * dy);
    
    // Jumlah radius kuadrat (ambang tabrakan)
    let radiusTotal = lingkaran1.radius + lingkaran2.radius;
    let radiusTotalKuadrat = radiusTotal * radiusTotal;
    
    // Jika jarak < jumlah radius, berarti tabrakan!
    return jarakKuadrat < radiusTotalKuadrat;
}

// ==========================================
// FUNGSI DRAW
// ==========================================
function draw() {
    // ==========================================
    // TERAPKAN SCREEN SHAKE
    // ==========================================
    if (shakeDuration > 0) {
        // Hitung offset acak berdasarkan intensitas
        shakeOffsetX = (Math.random() - 0.5) * shakeIntensity * 2;
        shakeOffsetY = (Math.random() - 0.5) * shakeIntensity * 2;
        
        // Kurangi durasi
        shakeDuration--;
        
        // Kurangi intensitas secara gradual (supaya getaran makin lemah)
        shakeIntensity *= 0.9;
    } else {
        // Reset offset kalau tidak ada shake
        shakeOffsetX = 0;
        shakeOffsetY = 0;
    }
    
    // ==========================================
    // TERAPKAN OFFSET KE SEMUA GAMBAR
    // ==========================================
    ctx.save(); // Simpan state canvas sebelum translate
    ctx.translate(shakeOffsetX, shakeOffsetY); // Geser seluruh canvas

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

    // ==========================================
    // GAMBAR SKOR (HUD - Heads Up Display)
    // ==========================================
    if (gameState === "PLAYING" || gameState === "PAUSED") {
        ctx.shadowBlur = 0;
        ctx.font = "bold 24px Arial";
        ctx.textAlign = "left";
        ctx.fillStyle = "gold";
        ctx.fillText(`💰 Skor: ${score}`, 20, 35);
        
        ctx.fillStyle = "white";
        ctx.font = "18px Arial";
        ctx.fillText(`🏆 Best: ${highScore}`, 20, 60);
    }
    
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
    // GAMBAR SEMUA ALIEN
    // ==========================================
    for (let i = 0; i < alien.length; i++) {
        let a = alien[i];
        
        // Simpan state canvas
        ctx.save();
        
        // Pindahkan pusat rotasi ke posisi alien
        ctx.translate(a.x, a.y);
        
        // Rotasi alien
        ctx.rotate(a.rotasi);
        
        // Gambar alien (pakai gambar sprite kalau ada, atau lingkaran warna)
        if (gambar.alien) {
            // Gambar sprite alien (kalau sudah load)
            ctx.shadowColor = a.warna;
            ctx.shadowBlur = 15;
            ctx.drawImage(
                gambar.alien,
                -a.radius, -a.radius, // Offset supaya pusat gambar di tengah
                a.radius * 2, a.radius * 2
            );
            ctx.shadowBlur = 0;
        } else {
            // Fallback: gambar lingkaran warna (kalau gambar belum load)
            ctx.shadowColor = a.warna;
            ctx.shadowBlur = 15;
            ctx.fillStyle = a.warna;
            ctx.beginPath();
            ctx.arc(0, 0, a.radius, 0, Math.PI * 2);
            ctx.fill();
            ctx.shadowBlur = 0;
            
            // Tambahkan "mata" alien
            ctx.fillStyle = "white";
            ctx.beginPath();
            ctx.arc(-a.radius / 3, -a.radius / 4, a.radius / 5, 0, Math.PI * 2);
            ctx.arc(a.radius / 3, -a.radius / 4, a.radius / 5, 0, Math.PI * 2);
            ctx.fill();
        }
        
        // Kalau alien besar, tampilkan HP bar
        if (a.tipe === "besar" && a.hp < 3) {
            // Kembalikan rotasi dulu supaya HP bar tidak ikut miring
            ctx.rotate(-a.rotasi);
            
            let barWidth = a.radius * 2;
            let barHeight = 5;
            let barX = -barWidth / 2;
            let barY = -a.radius - 15;
            
            // Background bar (merah)
            ctx.fillStyle = "red";
            ctx.fillRect(barX, barY, barWidth, barHeight);
            
            // HP bar (hijau)
            ctx.fillStyle = "lime";
            ctx.fillRect(barX, barY, barWidth * (a.hp / 3), barHeight);
        }
        
        // Kembalikan state canvas
        ctx.restore();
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

    // ==========================================
    // LAYAR MENU
    // ==========================================
    if (gameState === "MENU") {
        // Overlay gelap
        ctx.fillStyle = "rgba(0, 0, 0, 0.85)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // Judul game
        ctx.font = "bold 60px Arial";
        ctx.textAlign = "center";
        ctx.shadowColor = "cyan";
        ctx.shadowBlur = 30;
        ctx.fillStyle = "cyan";
        ctx.fillText("PERTARUNGAN", canvas.width / 2, canvas.height / 2 - 80);
        ctx.fillText("LUAR ANGKASA", canvas.width / 2, canvas.height / 2 - 20);
        ctx.shadowBlur = 0;
        
        // Instruksi
        ctx.font = "24px Arial";
        ctx.fillStyle = "white";
        ctx.fillText("Tekan ENTER untuk Mulai", canvas.width / 2, canvas.height / 2 + 60);
        
        // Kontrol
        ctx.font = "18px Arial";
        ctx.fillStyle = "#aaa";
        ctx.fillText("Kontrol: A/D atau ←/→ untuk Gerak | SPACE untuk Tembak | P untuk Pause", canvas.width / 2, canvas.height / 2 + 120);
        
        // High score
        if (highScore > 0) {
            ctx.font = "20px Arial";
            ctx.fillStyle = "gold";
            ctx.fillText(`🏆 High Score: ${highScore}`, canvas.width / 2, canvas.height / 2 + 170);
        }
    }
    
    // ==========================================
    // LAYAR PAUSED
    // ==========================================
    if (gameState === "PAUSED") {
        // Overlay semi-transparan
        ctx.fillStyle = "rgba(0, 0, 0, 0.7)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // Teks PAUSED
        ctx.font = "bold 80px Arial";
        ctx.textAlign = "center";
        ctx.shadowColor = "yellow";
        ctx.shadowBlur = 30;
        ctx.fillStyle = "yellow";
        ctx.fillText("PAUSED", canvas.width / 2, canvas.height / 2);
        ctx.shadowBlur = 0;
        
        // Instruksi
        ctx.font = "24px Arial";
        ctx.fillStyle = "white";
        ctx.fillText("Tekan P untuk Lanjut", canvas.width / 2, canvas.height / 2 + 60);
    }
    
    // ==========================================
    // LAYAR GAME OVER
    // ==========================================
    if (gameState === "GAMEOVER") {
        // Overlay gelap
        ctx.fillStyle = "rgba(0, 0, 0, 0.85)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // Teks GAME OVER
        ctx.font = "bold 80px Arial";
        ctx.textAlign = "center";
        ctx.shadowColor = "red";
        ctx.shadowBlur = 30;
        ctx.fillStyle = "red";
        ctx.fillText("GAME OVER", canvas.width / 2, canvas.height / 2 - 60);
        ctx.shadowBlur = 0;
        
        // Skor akhir
        ctx.font = "32px Arial";
        ctx.fillStyle = "gold";
        ctx.fillText(`Skor Akhir: ${score}`, canvas.width / 2, canvas.height / 2);
        
        // High score
        ctx.font = "24px Arial";
        ctx.fillStyle = "white";
        ctx.fillText(`High Score: ${highScore}`, canvas.width / 2, canvas.height / 2 + 40);
        
        // Pesan khusus kalau dapat high score baru
        if (score >= highScore && score > 0) {
            // ✅ BARU: Animasi teks high score (berkedip)
            let kedipAlpha = (Math.sin(frameCounter * 0.1) + 1) / 2; // 0 sampai 1
            
            ctx.font = "bold 28px Arial";
            ctx.fillStyle = `rgba(255, 255, 0, ${kedipAlpha})`;
            ctx.shadowColor = "yellow";
            ctx.shadowBlur = 20 + (kedipAlpha * 10);
            ctx.fillText("🎉 HIGH SCORE BARU! 🎉", canvas.width / 2, canvas.height / 2 + 90);
            ctx.shadowBlur = 0;
        }
        
        // Instruksi restart
        ctx.font = "20px Arial";
        ctx.fillStyle = "#aaa";
        ctx.fillText("Tekan ENTER atau R untuk Main Lagi", canvas.width / 2, canvas.height / 2 + 140);
    }

    // ==========================================
    // GAMBAR FADE OVERLAY
    // ==========================================
    if (fadeAlpha > 0) {
        ctx.fillStyle = `rgba(0, 0, 0, ${fadeAlpha})`;
        ctx.fillRect(-100, -100, canvas.width + 200, canvas.height + 200);
        // Catatan: kita gambar lebih besar dari canvas untuk menghindari edge saat screen shake
    }

    // ==========================================
    // GAMBAR FLASH EFFECT
    // ==========================================
    if (flashAlpha > 0) {
        ctx.fillStyle = `rgba(255, 255, 255, ${flashAlpha})`;
        ctx.fillRect(-100, -100, canvas.width + 200, canvas.height + 200);
        
        // Kurangi flash alpha
        flashAlpha -= flashDecay;
        if (flashAlpha < 0) {
            flashAlpha = 0;
        }
    }

    // ==========================================
    // RESTORE CANVAS STATE
    // ==========================================
    ctx.restore(); // Kembalikan canvas ke posisi normal

}

// ==========================================
// FUNGSI UPDATE
// ==========================================
function update() {
    // ==========================================
    // UPDATE FADE TRANSITION
    // ==========================================
    if (isFading) {
        // Gerakkan fadeAlpha menuju fadeTarget
        if (fadeAlpha < fadeTarget) {
            fadeAlpha += fadeSpeed;
            if (fadeAlpha >= fadeTarget) {
                fadeAlpha = fadeTarget;
                isFading = false;
                
                // Panggil callback kalau ada
                if (fadeCallback) {
                    fadeCallback();
                    fadeCallback = null;
                }
            }
        } else if (fadeAlpha > fadeTarget) {
            fadeAlpha -= fadeSpeed;
            if (fadeAlpha <= fadeTarget) {
                fadeAlpha = fadeTarget;
                isFading = false;
                
                if (fadeCallback) {
                    fadeCallback();
                    fadeCallback = null;
                }
            }
        }
    }

    // ✅ BARU: Update slow motion
    if (slowMotion) {
        slowMotionDuration--;
        if (slowMotionDuration <= 0) {
            slowMotion = false;
        }
    }

    // ==========================================
    // CEK GAME STATE: Jangan update kalau tidak PLAYING!
    // ==========================================
    if (gameState !== "PLAYING") {
        return; // Keluar dari fungsi, jangan jalankan kode di bawahnya
    }

    // ✅ BARU: Frame counter hanya bertambah kalau tidak slow motion
    // Atau bertambah lebih lambat kalau slow motion
    if (!slowMotion || frameCounter % 3 === 0) {
        frameCounter++;
    }

    // ==========================================
    // TAMBAH SKOR (setiap 60 frame = 1 detik)
    // ==========================================
    if (frameCounter % 60 === 0) {
        score += 1;
    }

    // ==========================================
    // SPAWNING ALIEN OTOMATIS
    // ==========================================
    if (frameCounter % spawnRateAlien === 0) {
        spawnAlien();
    }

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
    // GERAKKAN ALIEN & HAPUS YANG KELUAR LAYAR
    // ==========================================
    let alienLolos = false;

    for (let i = alien.length - 1; i >= 0; i--) {
        let a = alien[i];
        
        // Gerakan vertikal (semua alien turun ke bawah)
        a.y += a.speed;
        
        // Gerakan horizontal berdasarkan tipe
        if (a.tipe === "zigzag") {
            // Zig-zag: bergerak kiri-kanan menggunakan sin()
            let waktuBerjalan = frameCounter - a.waktuLahir;
            a.x += Math.sin(waktuBerjalan * 0.05) * 3;

            // ✅ BARU: Buat particle trail setiap 5 frame
            if (frameCounter % 5 === 0) {
                let trailPartikel = {
                    x: a.x,
                    y: a.y,
                    vx: 0,
                    vy: 0.5,
                    radius: 3,
                    life: 15,
                    warna: "purple"
                };
                partikel.push(trailPartikel);
            }
        }
        
        // Animasi rotasi (semua alien berputar pelan)
        a.rotasi += 0.02;

        // Cek apakah ada alien yang sudah mencapai "zona bahaya" (tepi bawah)
        for (let i = 0; i < alien.length; i++) {
            let a = alien[i];
            // Zona bahaya: alien sudah melewati 90% tinggi layar
            if (a.y + a.radius >= canvas.height - 50) {
                alienLolos = true;
                break;
            }
        }
        
        // Kalau alien sudah keluar bawah layar, hapus dari array
        if (a.y - a.radius > canvas.height) {
            alien.splice(i, 1);
        }
    }
    
    // ==========================================
    // DETEKSI TABRAKAN PELURU vs ALIEN
    // ==========================================
    // Kita pakai nested loop: untuk setiap peluru, cek semua alien
    for (let i = peluru.length - 1; i >= 0; i--) {
        let p = peluru[i];
        
        // Bungkas peluru jadi "lingkaran" untuk deteksi tabrakan
        let peluruLingkaran = {
            x: p.x + p.width / 2,  // Pusat horizontal peluru
            y: p.y + p.height / 2, // Pusat vertikal peluru
            radius: p.width / 2    // Radius = setengah lebar peluru
        };
        
        for (let j = alien.length - 1; j >= 0; j--) {
            let a = alien[j];
            
            // Cek tabrakan
            if (checkCircleCollision(peluruLingkaran, a)) {
                // Peluru kena alien!
                a.hp--; // Kurangi HP alien
                
                // Hapus peluru (sudah terpakai)
                peluru.splice(i, 1);
                
                // Buat efek percikan kecil saat peluru kena
                buatPercikan(p.x + p.width / 2, p.y);
                
                // Kalau HP alien = 0, alien hancur!
                if (a.hp <= 0) {
                    // Tambah skor berdasarkan tipe alien
                    let poinAlien = 10;
                    if (a.tipe === "cepat") poinAlien = 25;
                    if (a.tipe === "zigzag") poinAlien = 20;
                    if (a.tipe === "besar") poinAlien = 50;
                    
                    score += poinAlien;
                    
                    // Buat ledakan partikel di posisi alien
                    buatLedakanAlien(a.x, a.y, a.warna);
                    putarAlienHancur();

                    if (a.tipe === "besar") {
                        triggerScreenShake(8, 15);
                        triggerSlowMotion(30);  //BARU: Slow motion 0.5s saat alien besar hancur
                    }
                    
                    // Hapus alien dari array
                    alien.splice(j, 1);
                    
                    console.log(`💥 Alien ${a.tipe} hancur! +${poinAlien} poin. Skor: ${score}`);
                }
                
                // Keluar dari loop alien (peluru sudah dihapus, tidak perlu cek alien lain)
                break;
            }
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

    // ==========================================
    // CEK GAME OVER (sementara: kalau pesawat di tepi atas)
    // ==========================================
    // Nanti ini akan diganti dengan deteksi tabrakan dengan musuh
    if (alienLolos) {
        gameState = "GAMEOVER";
        
        putarLedakan();
        triggerScreenShake(15, 30); // Getar layar! Intensitas 15, durasi 30 frame
        triggerFlash(); // ⚡ Flash putih!
        buatLedakanBesar(player.x + player.width / 2, player.y + player.height / 2);
        
        if (score > highScore) {
            highScore = score;
            localStorage.setItem("pertarunganLuarAngkasaHighScore", String(highScore));
            putarHighScore();  // ← BARU: SFX high score
            triggerFlash();  // ← BARU: Flash putih saat high score baru
            console.log("🏆 HIGH SCORE BARU tersimpan:", highScore);
        }
        
        console.log("💥 GAME OVER! Skor:", score);
    }
}

// ==========================================
// FUNGSI MULAI GAME BARU
// ==========================================
function mulaiGameBaru() {
    score = 0;
    player.x = 375;
    player.y = 500;
    peluru = [];
    partikel = [];
    alien = [];  // ✅ BARU: Reset array alien
    frameCounter = 0;
    lastShotFrame = 0;
    isKeyLeft = false;
    isKeyRight = false;
    isKeyShoot = false;
    gameState = "PLAYING";
    
    console.log("🎮 Game dimulai!");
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
