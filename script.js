// *******************************************************************
// ⚠️ PASTIKAN URL DEPLOYMENT GOOGLE APPS SCRIPT ANDA DI SINI
// Ini adalah URL yang Anda berikan, dijamin sudah benar.
const GAS_WEB_APP_URL = 'https://script.google.com/macros/s/AKfycbz_jXIpLvNsmUURxAjCFv43KNY8avsz5yVitnNS2F_MmluNV7aPKi2JJDrbcE4CKlDf/exec'; 
// *******************************************************************


// Data Soal 20 Pertanyaan (Sesuai permintaan terakhir Anda)
const questions = [
    "1. Apakah remaja mengkonsumsi minuman beralkohol",
    "2. Apakah remaja menggunakan obat-obatan/ Narkoba",
    "3. Apakah remaja merokok",
    "4. Apakah remaja suka menggunakan celana ketat (model pensil)",
    "5. Apakah remaja memakai celana dalam",
    "6. Apakah remaja sudah tertarik dengan lawan jenis",
    "7. Apakah ada pengaturan usia pernikahan dalam keluarga",
    "8. Kesehatan reproduksi merupakan keadaan fisik, mental dan sosial secara menyeluruh, dalam segala hal yang berhubungan dengan system reproduksi berikut fungsi-fungsi dan proses-prosesnya",
    "9. Mimpi basah merupakan perubahan fisik laki-laki awal setelah memasuki masa pubertas",
    "10. Awal pubertas pada remaja laki-laki dimulai pada usia 10-13 tahun",
    "11. Penyakit menular seksual merupakan Penyakit yang timbul akibat hubungan seksual",
    "12. Kencing nanah merupakan tanda dari salah satu penyakit menular seksual yaitu GONORE",
    "13. HIV/AIDS juga merupakan penyakit menular seksual yang sangat berbahaya",
    "14. Pubertas adalah masa peralihan menjadi orang dewasa dimana organ seksual mulai tumbuh dan berkembang dan mampu melakukan fungsi reproduksi",
    "15. Pubertas adalah masa peralihan menjadi orang dewasa dimana organ reproduksi mulai matang dan berkembang dan mampu melakukan fungsi reproduksi",
    "16. Berganti-ganti pasangan tidak meningkatkan resiko tertular penyakit menular seksual",
    "17. Penggunaan kondom saat melakukan hubungan seksual dapat 100% mencegah kehamilan",
    "18. Kita akan beresiko tertular penyakit menular seksual hanya bila berhubungan seks dengan pekerja seks komersial",
    "19. Penyakit menular seksual hanya terjadi pada orang yang homoseksual",
    "20. Seks diluar nikah sama dengan seks bebas atau seks tidak aman" 
];

// Variabel status global
let currentPage = 0; // 0=Identitas, 1-20=Soal, 21=Reward
const userAnswers = {}; 
const kuisionerForm = document.getElementById('kuisioner-form');


// --- FUNGSI UTAMA RENDER HALAMAN ---
function renderPage() {
    kuisionerForm.innerHTML = ''; 

    if (currentPage === 0) {
        renderIdentitasPage();
    } else if (currentPage >= 1 && currentPage <= questions.length) {
        renderQuestionPage(currentPage);
    } else if (currentPage === questions.length + 1) {
        renderRewardPage();
    }
}


// --- 1. RENDER HALAMAN IDENTITAS ---
function renderIdentitasPage() {
    kuisionerForm.innerHTML = `
        <h2>Selamat Datang di Kuisioner DYNA Squad 9B</h2>
        <h3>Mohon Isi Data Diri Anda</h3>
        <div class="input-group">
            <label for="nama">Nama Lengkap:</label>
            <input type="text" id="nama" value="${userAnswers.nama || ''}" required>
        </div>
        <div class="input-group">
            <label for="kelas">Kelas:</label>
            <input type="text" id="kelas" value="${userAnswers.kelas || ''}" required>
        </div>
        <div class="input-group">
            <label for="absen">Nomor Absen:</label>
            <input type="number" id="absen" value="${userAnswers.absen || ''}" required>
        </div>
        <div style="text-align: center; margin-top: 30px;">
            <button class="btn-primary" onclick="nextPageIdentitas()">Lanjut ke Soal</button>
        </div>
    `;
}

function nextPageIdentitas() {
    const nama = document.getElementById('nama').value.trim();
    const kelas = document.getElementById('kelas').value.trim();
    const absen = document.getElementById('absen').value.trim();

    if (!nama || !kelas || !absen) {
        alert('Mohon lengkapi semua data identitas.');
        return;
    }

    userAnswers.nama = nama;
    userAnswers.kelas = kelas;
    userAnswers.absen = absen;
    
    currentPage = 1; 
    renderPage();
}


// --- 2. RENDER HALAMAN SOAL ---
function renderQuestionPage(qNumber) {
    const questionIndex = qNumber - 1;
    const questionText = questions[questionIndex];

    kuisionerForm.innerHTML = `
        <h2>Soal ${qNumber} dari ${questions.length}</h2>
        <div class="question-content">
            ${questionText}
        </div>
        <div class="button-group">
            <button class="btn-primary" onclick="submitAnswer(${qNumber}, 'YA')">YA</button>
            <button class="btn-secondary" onclick="submitAnswer(${qNumber}, 'TIDAK')">TIDAK</button>
        </div>
    `;
}

// Fungsi untuk Menyimpan Jawaban (MENGGUNAKAN KUNCI 'soalN')
function submitAnswer(qNumber, answer) {
    // Menyimpan jawaban user dengan kunci 'soal' + Nomor (e.g., soal1: 'YA')
    userAnswers['soal' + qNumber] = answer; 

    currentPage++;

    if (currentPage <= questions.length) {
        renderPage(); 
    } else {
        submitDataToSheets(); // Soal terakhir, kirim data ke Sheets
    }
}


// --- 3. KIRIM DATA KE GOOGLE SHEETS ---
async function submitDataToSheets() {
    // Tampilkan pesan loading
    kuisionerForm.innerHTML = '<div id="loading-message"><h3>Sedang Mengirim Data...</h3><p>Mohon tunggu sebentar hingga muncul ucapan terima kasih.</p></div>';
    
    // Konversi objek jawaban menjadi format URL-encoded (form data)
    const params = new URLSearchParams();
    for (const key in userAnswers) {
        params.append(key, userAnswers[key]);
    }

    try {
        const response = await fetch(GAS_WEB_APP_URL, {
            method: 'POST',
            mode: 'cors', 
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
            },
            body: params.toString()
        });

        const result = await response.json();

        if (response.ok && result.result === "success") {
            // Sukses: Pindah ke halaman reward
            currentPage = questions.length + 1; 
            renderPage();
        } else {
            // Error dari Apps Script atau Respons HTTP non-200
            kuisionerForm.innerHTML = '<h3 style="color:red;">ERROR Pengiriman:</h3><p>Gagal menyimpan data ke Google Sheets. Pastikan Apps Script di-deploy dengan akses "Anyone". Detail: ' + (result.message || 'Unknown Error') + '</p>';
        }

    } catch (error) {
        console.error('Submission Error:', error);
        // Error jaringan/koneksi
        kuisionerForm.innerHTML = `
            <h3 style="color:red;">KESALAHAN JARINGAN/SISTEM</h3>
            <p>Terjadi kesalahan saat menghubungi server Google Apps Script. (${error.message})</p>
            <button class="btn-primary" style="margin-top:20px;" onclick="window.location.reload()">Coba Lagi</button>
        `;
    }
}


// --- 4. RENDER HALAMAN TERIMA KASIH (REWARD) ---
function renderRewardPage() {
    kuisionerForm.innerHTML = `
        <div id="reward-page">
            <h2>🎉 Kuisioner Selesai 🎉</h2>
            <h3>Terima kasih banyak, **${userAnswers.nama || 'Pengguna'}**!</h3>
            <p>Anda telah meluangkan waktu untuk mengisi kuisioner ini.</p>
            <p>Data Anda telah berhasil direkam dan disimpan.</p>
            <hr style="margin: 30px auto; width: 50%;">
            <p style="font-size: 0.9em; color: #666;">Silakan tutup halaman ini.</p>
        </div>
    `;
}


// --- INISIALISASI ---
document.addEventListener('DOMContentLoaded', renderPage);