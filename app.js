const inputNama = document.getElementById('nama-pelanggan');
const inputCari = document.getElementById('cari-menu');
const selectKopi = document.getElementById('pilih-kopi');
const btnTambahMenu = document.getElementById('btn-tambah-menu');
const btnSimpan = document.getElementById('btn-simpan-antrean');
const listPesanan = document.getElementById('daftar-pesanan');
const displayPendapatan = document.getElementById('rekap-pendapatan');
const displayTransaksi = document.getElementById('rekap-transaksi');
const textKeranjang = document.getElementById('text-keranjang');
const textSubtotal = document.getElementById('text-subtotal');

const semuaMenuAsli = Array.from(selectKopi.options);
let pesananArray = [];
let keranjangMenu = []; 
let subtotalSementara = 0;

// 1. FITUR CARI MENU (Filter Dropdown)
inputCari.addEventListener('input', function() {
    const kataKunci = this.value.toLowerCase();
    selectKopi.innerHTML = '';
    
    const hasilCari = semuaMenuAsli.filter(item => 
        item.text.toLowerCase().includes(kataKunci)
    );
    
    hasilCari.forEach(item => selectKopi.add(item));
});

// 2. TAMBAH MENU KE KERANJANG SEMENTARA
btnTambahMenu.addEventListener('click', () => {
    const pilihan = selectKopi.options[selectKopi.selectedIndex];
    
    if (!pilihan || pilihan.value === "") {
        alert("Pilih menu kopi dulu!");
        return;
    }

    const namaKopi = pilihan.value;
    const hargaKopi = parseInt(pilihan.getAttribute('data-harga'));

    keranjangMenu.push(namaKopi);
    subtotalSementara += hargaKopi;

    textKeranjang.innerText = keranjangMenu.join(", ");
    textSubtotal.innerText = subtotalSementara.toLocaleString('id-ID');
});

// 3. SIMPAN TRANSAKSI KE RIWAYAT
btnSimpan.addEventListener('click', () => {
    const nama = inputNama.value.trim();
    if (nama === "" || keranjangMenu.length === 0) {
        alert("Nama pelanggan dan menu tidak boleh kosong!");
        return;
    }

    const sekarang = new Date();
    const waktuTeks = sekarang.toLocaleDateString('id-ID', {
        day: '2-digit', month: 'short', year: 'numeric',
        hour: '2-digit', minute: '2-digit'
    });

    const transaksiBaru = {
        id: Date.now(),
        nama: nama,
        menu: keranjangMenu.join(", "),
        total: subtotalSementara,
        waktu: waktuTeks
    };

    pesananArray.push(transaksiBaru);
    
    // Reset State & Form
    keranjangMenu = []; subtotalSementara = 0;
    inputNama.value = ""; inputCari.value = "";
    textKeranjang.innerText = "Kosong"; textSubtotal.innerText = "0";
    
    // Reset dropdown ke posisi awal
    selectKopi.innerHTML = '';
    semuaMenuAsli.forEach(item => selectKopi.add(item));

    simpanDanTampilkan();
});

// 4. RENDER & UPDATE REKAP
function simpanDanTampilkan() {
    localStorage.setItem('Berkah_Coffe_ultimate', JSON.stringify(pesananArray));
    listPesanan.innerHTML = '';
    let totalDuit = 0;

    [...pesananArray].reverse().forEach((p) => {
        totalDuit += p.total;
        const li = document.createElement('li');
        li.innerHTML = `
            <div>
                <span class="info-date">${p.waktu}</span>
                <span class="info-nama">${p.nama}</span>
                <span class="info-menu">${p.menu}</span>
            </div>
            <div style="text-align: right;">
                <span style="font-weight:700; color:#2e7d32">Rp ${p.total.toLocaleString('id-ID')}</span>
                <div class="no-print" style="margin-top:5px">
                    <button class="btn-print" onclick="printNota(${p.id})"><i class="fas fa-print"></i></button>
                    <button class="btn-hapus" onclick="hapusPesanan(${p.id})"><i class="fas fa-trash"></i></button>
                </div>
            </div>
        `;
        listPesanan.appendChild(li);
    });

    displayPendapatan.innerText = `Rp ${totalDuit.toLocaleString('id-ID')}`;
    displayTransaksi.innerText = pesananArray.length;
}

// 5. HAPUS PESANAN
function hapusPesanan(id) {
    if(confirm("Hapus data transaksi ini?")) {
        pesananArray = pesananArray.filter(p => p.id !== id);
        simpanDanTampilkan();
    }
}

// 6. PRINT NOTA
function printNota(id) {
    const p = pesananArray.find(item => item.id === id);
    const contentOriginal = document.body.innerHTML;

    document.body.innerHTML = `
        <div style="font-family:monospace; width:260px; margin:auto; text-align:center; padding:20px; border:1px solid #000;">
            <h2 style="margin:0">Berkah Coffe</h2>
            <p style="font-size:10px">${p.waktu}</p>
            <p>---------------------------</p>
            <p style="text-align:left">Nama: ${p.nama}</p>
            <p style="text-align:left; font-size:11px">Menu: ${p.menu}</p>
            <p>---------------------------</p>
            <h3 style="text-align:right">TOTAL: Rp ${p.total.toLocaleString('id-ID')}</h3>
            <p>---------------------------</p>
            <p>Terima Kasih!</p>
        </div>
    `;
    window.print();
    location.reload(); 
}

// 7. RESET HARIAN
function resetHarian() {
    if(confirm("Hapus semua riwayat dan rekap hari ini?")) {
        pesananArray = [];
        simpanDanTampilkan();
    }
}

// Load Data Awal
window.onload = () => {
    const data = localStorage.getItem('kopi_pos_ultimate');
    if (data) {
        pesananArray = JSON.parse(data);
        simpanDanTampilkan();
    }
};