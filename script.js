const SUPABASE_URL = "https://wqodyqzlfmcoexcoxueu.supabase.co";
const SUPABASE_KEY = "sb_publishable_73E71kQFWcWYE-6039f6AA_66k-B-52";

const supabaseClient = supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);

function formatTanggalIndonesia(tanggal) {

    const bulan = [
        "Januari",
        "Februari",
        "Maret",
        "April",
        "Mei",
        "Juni",
        "Juli",
        "Agustus",
        "September",
        "Oktober",
        "November",
        "Desember"
    ];

    const tgl = new Date(tanggal);

    const hari = String(tgl.getDate()).padStart(2, "0");
    const namaBulan = bulan[tgl.getMonth()];
    const tahun = tgl.getFullYear();

    return `${hari} ${namaBulan} ${tahun}`;
}

async function cekKelulusan() {

    const nisn = document.getElementById("nisn").value.trim();

    const hasil = document.getElementById("hasil");

    if (!nisn) {

        alert("Silakan masukkan NISN");

        return;
    }

    hasil.innerHTML = `
        <div class="hasil-card">
            Memproses data...
        </div>
    `;

    const { data, error } = await supabaseClient
        .from("siswa")
        .select("*")
        .eq("nisn", nisn);

    if (error) {

        console.error(error);

        hasil.innerHTML = `
            <div class="hasil-card">
                Terjadi kesalahan saat mengambil data.
            </div>
        `;

        return;
    }

    if (!data || data.length === 0) {

        hasil.innerHTML = `
            <div class="hasil-card">
                <h3>Data Tidak Ditemukan</h3>
                <p>NISN yang Anda masukkan tidak terdaftar.</p>
            </div>
        `;

        return;
    }

    const siswa = data[0];

    if (
        siswa.status &&
        siswa.status.toLowerCase() === "lulus"
    ) {

        confetti({
            particleCount: 100,
            spread: 80,
            origin: { y: 0.6 }
        });

    }

    const statusClass =
        siswa.status.toLowerCase() === "lulus"
        ? "status-lulus"
        : "status-tidak";

    hasil.innerHTML = `
        <div class="hasil-card">

            <h2>${siswa.nama}</h2>

            <hr style="margin:15px 0;">

            <p><strong>NISN:</strong> ${siswa.nisn}</p>

            <p><strong>Kelas:</strong> ${siswa.kelas}</p>

            <p>
                <strong>Tanggal Lahir:</strong>
                ${formatTanggalIndonesia(siswa.tanggal_lahir)}
            </p>

            <br>

            <div class="${statusClass}">
                ${
                    siswa.status.toLowerCase() === "lulus"
                    ? "🎉 SELAMAT! 🎉<br>LULUS"
                    : "TIDAK LULUS"
                }
            </div>

            ${
                siswa.link_skl
                ? `
                <a
                    href="${siswa.link_skl}"
                    target="_blank"
                    class="download-btn">
                    📄 Download SKL
                </a>
                `
                : ""
            }

        </div>
    `;
}