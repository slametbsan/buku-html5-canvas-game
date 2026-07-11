const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// ==========================================
// BAGIAN 1: KEPALA ROBOT (Kotak Abu-abu)
// ==========================================
ctx.fillStyle = " #888888"; // Warna abu-abu
ctx.fillRect(350, 150, 100, 100); // X:350, Y:150, Lebar:100, Tinggi:100

// ==========================================
// BAGIAN 2: MATA ROBOT (Dua Lingkaran Merah)
// ==========================================
ctx.fillStyle = "red";

// Mata Kiri
ctx.beginPath();
ctx.arc(380, 200, 10, 0, Math.PI * 2); // Pusat di 380,200
ctx.fill();

// Mata Kanan
ctx.beginPath();
ctx.arc(420, 200, 10, 0, Math.PI * 2); // Pusat di 420,200
ctx.fill();

// ==========================================
// BAGIAN 3: ANTENA (Garis di atas kepala)
// ==========================================
ctx.beginPath();
ctx.strokeStyle = "cyan";
ctx.lineWidth = 4;
ctx.moveTo(400, 150);  // Mulai dari tengah atas kepala
ctx.lineTo(400, 100);  // Tarik lurus ke atas
ctx.stroke();

// Bola di ujung antena (Lingkaran kecil)
ctx.fillStyle = "cyan";
ctx.beginPath();
ctx.arc(400, 95, 8, 0, Math.PI * 2);
ctx.fill();

// ==========================================
// BAGIAN 4: BADAN ROBOT (Kotak Biru)
// ==========================================
ctx.fillStyle = " #3366cc"; // Warna biru
ctx.fillRect(320, 260, 160, 180); // X:320, Y:260, Lebar:160, Tinggi:180

// ==========================================
// BAGIAN 5: TOMBOL DI BADAN (Lingkaran Kuning)
// ==========================================
ctx.fillStyle = "yellow";
ctx.beginPath();
ctx.arc(400, 320, 15, 0, Math.PI * 2); // Tombol besar di tengah badan
ctx.fill();

// ==========================================
// BAGIAN 6: KAKI ROBOT (Dua Kotak Abu-abu)
// ==========================================
ctx.fillStyle = " #888888";
// Kaki Kiri
ctx.fillRect(340, 440, 40, 80); 
// Kaki Kanan
ctx.fillRect(420, 440, 40, 80); 
