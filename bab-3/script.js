const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// Kita gunakan 'let' karena nilai X dan Y akan terus berubah
let posisiX = 50; 
let posisiY = 300;
let kecepatan = 3; // Seberapa cepat objek bergerak (satuan: piksel per frame)

// FUNGSI UPDATE: Otak yang menghitung posisi baru
function update() {
    // Tambah posisiX dengan kecepatan setiap detak
    posisiX = posisiX + kecepatan; 
    
    // Jika bola sudah keluar layar kanan (misal lewat 850), kembalikan ke kiri (-50)
    if (posisiX > 850) {
        posisiX = -50; 
    }
}

// FUNGSI DRAW: Tangan yang menggambar ke layar
function draw() {
    // 1. HAPUS LAYAR (Penghapus papan tulis)
    // Format: clearRect(X_awal, Y_awal, Lebar, Tinggi)
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // 2. GAMBAR OBJEK (Bola Cahaya)
    ctx.fillStyle = "cyan";
    ctx.shadowColor = "cyan"; // Efek cahaya neon
    ctx.shadowBlur = 15;
    
    ctx.beginPath();
    ctx.arc(posisiX, posisiY, 20, 0, Math.PI * 2);
    ctx.fill();
}

// FUNGSI GAME LOOP: Jantung permainan
function gameLoop() {
    update(); // Hitung posisi baru
    draw();   // Gambar objek di posisi baru
    
    // Perintah ajaib: Minta browser menggambar frame selanjutnya
    // Browser akan memanggil fungsi gameLoop() ini lagi sekitar 60 kali per detik!
    requestAnimationFrame(gameLoop); 
}

// TOMBOL START: Memanggil gameLoop untuk pertama kali
gameLoop();
