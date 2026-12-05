const layarLoading = document.getElementById('layar-loading');
const bagianHalaman = document.querySelectorAll('.hud-topbar, .wadah-utama, .modal-overlay, .tombol-scroll-atas');
if (layarLoading) {
    bagianHalaman.forEach((bagian) => { bagian.inert = true; });
    const kurangiGerakan = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const durasiLoading = kurangiGerakan ? 400 : 3800;
    window.setTimeout(() => {
        layarLoading.classList.add('selesai');
        window.setTimeout(() => {
            document.documentElement.classList.remove('has-loader');
            bagianHalaman.forEach((bagian) => { bagian.inert = false; });
            layarLoading.remove();
        }, kurangiGerakan ? 10 : 500);
    }, durasiLoading);
}


let sfxAktif = true;
let audioContextSFX = null;
let hpHero = 100;
let hpMonster = 100;
let kalkulatorBaru = true;


function toggleSFX() {
    sfxAktif = !sfxAktif;
    const tombol = document.getElementById('tombol-sfx');
    if (tombol) tombol.textContent = sfxAktif ? '🔊 SFX' : '🔇 SFX';
}


function mainkanSFXRetro() {
    const AudioContextSFX = window.AudioContext || window.webkitAudioContext;
    if (!sfxAktif || !AudioContextSFX) return;


    audioContextSFX ??= new AudioContextSFX();
    if (audioContextSFX.state === 'suspended') audioContextSFX.resume();


    const waktu = audioContextSFX.currentTime;
    const nada = audioContextSFX.createOscillator();
    const volume = audioContextSFX.createGain();
    nada.type = 'square';
    nada.frequency.setValueAtTime(660, waktu);
    nada.frequency.setValueAtTime(990, waktu + 0.045);
    volume.gain.setValueAtTime(0.0001, waktu);
    volume.gain.exponentialRampToValueAtTime(0.12, waktu + 0.01);
    volume.gain.exponentialRampToValueAtTime(0.0001, waktu + 0.11);
    nada.connect(volume);
    volume.connect(audioContextSFX.destination);
    nada.start(waktu);
    nada.stop(waktu + 0.12);
}


document.addEventListener('click', (event) => {
    if (event.target.closest('button, a')) mainkanSFXRetro();
});


function toggleCRT() {
    document.getElementById('crt-overlay')?.classList.toggle('matikan');
}


function toggleMenuMobile() {
    document.getElementById('nav-menu')?.classList.toggle('aktif');
}


function tutupMenuMobile() {
    document.getElementById('nav-menu')?.classList.remove('aktif');
}


function picuSeranganHero() {
    const hero = document.getElementById('petarung-hero');
    const enemy = document.getElementById('petarung-enemy');
    const log = document.getElementById('teks-log-battle');
    const barHero = document.getElementById('hero-hp-bar');
    const barEnemy = document.getElementById('enemy-hp-bar');
    if (!hero || !enemy || !log || !barHero || !barEnemy) return;


    if (hpMonster <= 0) {
        hpMonster = 100;
        hpHero = 100;
    }


    hpMonster = Math.max(0, hpMonster - 35);
    hpHero = Math.max(0, hpHero - 10);
    barEnemy.style.width = `${hpMonster}%`;
    barHero.style.width = `${hpHero}%`;


    hero.classList.remove('hero-serang');
    enemy.classList.remove('enemy-kena-hit');
    void hero.offsetWidth;
    hero.classList.add('hero-serang');
    enemy.classList.add('enemy-kena-hit');
    window.setTimeout(() => {
        hero.classList.remove('hero-serang');
        enemy.classList.remove('enemy-kena-hit');
    }, 450);


    if (hpMonster === 0) {
        log.textContent = bahasaAktif === 'en'
            ? '> CLEAN CODE SLASH! Bug Monster defeated! The next round begins automatically.'
            : '> CLEAN CODE SLASH! Monster Bug dikalahkan! Ronde berikutnya segera dimulai otomatis.';
    } else if (hpHero === 0) {
        log.textContent = bahasaAktif === 'en'
            ? '> Marcelino took a counterattack! HP restored; auto-battle continues.'
            : '> Marcelino terkena serangan balik! HP pulih, pertarungan otomatis berlanjut.';
        hpHero = 100;
        barHero.style.width = '100%';
    } else {
        log.textContent = bahasaAktif === 'en'
            ? `> CLEAN CODE SLASH hit the monster! Monster HP: ${hpMonster}/100 — Marcelino HP: ${hpHero}/100.`
            : `> CLEAN CODE SLASH mengenai monster! HP Monster: ${hpMonster}/100 — HP Marcelino: ${hpHero}/100.`;
    }
}


function filterQuest(kategori, tombol) {
    document.querySelectorAll('.item-quest').forEach((quest) => {
        quest.style.display = kategori === 'all' || quest.dataset.kategori === kategori ? '' : 'none';
    });
    document.querySelectorAll('.tombol-filter').forEach((item) => item.classList.remove('aktif'));
    tombol?.classList.add('aktif');
}


function bukaModalProyek(judul, deskripsi, tags, status, gambar = '') {
    document.getElementById('modal-judul').textContent = terjemahkanTeks(judul, bahasaAktif);
    document.getElementById('modal-deskripsi').textContent = terjemahkanTeks(deskripsi, bahasaAktif);
    document.getElementById('modal-status').textContent = terjemahkanTeks(status, bahasaAktif);
    const pratinjauProyek = document.getElementById('modal-gambar-proyek');
    pratinjauProyek.hidden = !gambar;
    pratinjauProyek.src = gambar;
    pratinjauProyek.alt = gambar ? (bahasaAktif === 'en' ? `Project image: ${judul}` : `Gambar proyek: ${judul}`) : '';
    const wadahTags = document.getElementById('modal-tags');
    wadahTags.replaceChildren(...tags.map((tag) => {
        const label = document.createElement('span');
        label.className = 'label-teknologi';
        label.textContent = terjemahkanTeks(tag, bahasaAktif);
        return label;
    }));
    document.getElementById('modal-proyek').classList.add('aktif');
}


function tutupModalProyek() {
    document.getElementById('modal-proyek').classList.remove('aktif');
}


function bukaDemoKalkulator() {
    document.getElementById('modal-kalkulator').classList.add('aktif');
}


function tutupDemoKalkulator() {
    document.getElementById('modal-kalkulator').classList.remove('aktif');
}


function tambahInputKalkulator(nilai) {
    const display = document.getElementById('calc-display');
    if (kalkulatorBaru && /[0-9.]/.test(nilai)) {
        display.value = nilai === '.' ? '0.' : nilai;
        kalkulatorBaru = false;
        return;
    }
    display.value = display.value === '0' && /[0-9]/.test(nilai) ? nilai : display.value + nilai;
    kalkulatorBaru = false;
}


function hapusKalkulator() {
    document.getElementById('calc-display').value = '0';
    document.getElementById('calc-history').textContent = 'Calculated result:';
    kalkulatorBaru = true;
}


function backspaceKalkulator() {
    const display = document.getElementById('calc-display');
    display.value = display.value.length > 1 ? display.value.slice(0, -1) : '0';
}


function hitungKalkulator() {
    const display = document.getElementById('calc-display');
    const history = document.getElementById('calc-history');
    const ekspresi = display.value;
    if (!/^[0-9+*/%.()\s-]+$/.test(ekspresi)) {
        history.textContent = terjemahkanTeks('Invalid expression', bahasaAktif);
        kalkulatorBaru = true;
        return;
    }
    try {
        const hasil = Function(`"use strict"; return (${ekspresi})`)();
        if (!Number.isFinite(hasil)) throw new Error('Invalid result');
        history.textContent = `${ekspresi} =`;
        display.value = String(hasil);
    } catch {
        history.textContent = terjemahkanTeks('Invalid calculation', bahasaAktif);
        display.value = '0';
    }
    kalkulatorBaru = true;
}


function keAtasHalaman() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
}


window.addEventListener('scroll', () => {
    const tombol = document.getElementById('tombol-scroll-atas');
    if (tombol) tombol.style.display = window.scrollY > 300 ? 'inline-block' : 'none';
});


function bukaPratinjauGambar(gambar) {
    const modal = document.getElementById('modal-gambar');
    const pratinjau = document.getElementById('gambar-pratinjau');
    pratinjau.src = gambar.src;
    pratinjau.alt = gambar.alt;
    modal.classList.add('aktif');
}


function tutupPratinjauGambar(event) {
    if (event && event.target !== event.currentTarget) return;
    document.getElementById('modal-gambar').classList.remove('aktif');
}


document.querySelectorAll('.foto-pencapaian, .foto-pratinjau, .gambar-struk-proyek').forEach((gambar) => {
    gambar.tabIndex = 0;
    gambar.setAttribute('role', 'button');
    gambar.setAttribute('aria-label', `Perbesar gambar: ${gambar.alt}`);
    gambar.addEventListener('click', () => bukaPratinjauGambar(gambar));
    gambar.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            bukaPratinjauGambar(gambar);
        }
    });
});


window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
        tutupModalProyek();
        tutupDemoKalkulator();
        tutupPratinjauGambar();
    }
});


let bahasaAktif = 'id';
const teksAsliUI = new WeakMap();
const terjemahanUI = {
    en: {
        '✦ PLAYER 01 / PORTFOLIO ✦': '✦ PLAYER 01 / PORTFOLIO ✦',
        'HALO, PETUALANG!': 'HELLO, ADVENTURER!',
        '< SISWA PPLG / DEVELOPER PEMULA />': '< SOFTWARE STUDENT / JUNIOR DEVELOPER />',
        'Selamat datang di dunia kecil saya. Di sini, setiap baris kode adalah langkah baru dalam perjalanan menjadi developer.': 'Welcome to my little world. Here, every line of code is another step on my journey as a developer.',
        '📜 JELAJAHI PROYEK': '📜 EXPLORE PROJECTS',
        '✉ HUBUNGI SAYA': '✉ CONTACT ME',
        '▼ SCROLL UNTUK MULAI': '▼ SCROLL TO BEGIN',
        'MARCELINO': 'MARCELINO',
        '[1] BERANDA': '[1] HOME',
        '[2] STATUS': '[2] STATUS',
        '[3] QUESTS': '[3] QUESTS',
        '[4] KONTAK': '[4] CONTACT',
        '⚔️ LIVE PIXEL BATTLE ARENA ⚔️': '⚔️ LIVE PIXEL BATTLE ARENA ⚔️',
        'MARCELINO VS BUG MONSTER': 'MARCELINO VS BUG MONSTER',
        'BUG MONSTER': 'BUG MONSTER',
        '-99 CRIT!': '-99 CRIT!',
        '> Marcelino melancarkan "CLEAN CODE SLASH"! Monster terkena 99 Damage!': '> Marcelino used "CLEAN CODE SLASH"! The monster took 99 damage!',
        '⚔️ AUTO BATTLE ACTIVE': '⚔️ AUTO BATTLE ACTIVE',
        'GUILD MASTER': 'GUILD MASTER',
        'MARCELINO CHRISTIAN': 'MARCELINO CHRISTIAN',
        'Selamat datang, Petualang! Saya adalah Siswa dari SMK Krian 1 Sidoarjo. Siap mengeksplorasi Quest dan Skill milik saya?': 'Welcome, adventurer! I am a student at SMK Krian 1 Sidoarjo. Ready to explore my quests and skills?',
        '📜 LIHAT QUEST LOG': '📜 VIEW QUEST LOG',
        '✉️ KIRIM SCROLL (EMAIL)': '✉️ SEND A SCROLL (EMAIL)',
        '📊 PLAYER STATS & SKILL TREE': '📊 PLAYER STATS & SKILL TREE',
        'NAME:': 'NAME:',
        'CLASS:': 'CLASS:',
        'Small Developer': 'Junior Developer',
        'GUILD:': 'GUILD:',
        'SPECIALTY:': 'SPECIALTY:',
        'Yapping & Coding': 'Talking & Coding',
        'PERSONALITY:': 'PERSONALITY:',
        'Creative & Quiet': 'Creative & Quiet',
        '📜 ABOUT ME': '📜 ABOUT ME',
        'Hello! I’m Marcelino Christian, a Software Engineering student at SMK Krian 1 Sidoarjo. I’m interested in games and programming.': 'Hello! I’m Marcelino Christian, a Software Engineering student at SMK Krian 1 Sidoarjo. I’m interested in games and programming.',
        '⚔️ ACTIVE ABILITIES': '⚔️ ACTIVE ABILITIES',
        'HTML [FRONTEND]': 'HTML [FRONTEND]',
        'ini web nya, liat sendiri': 'Here is the website—see for yourself.',
        'CSS / FLEXBOX': 'CSS / FLEXBOX',
        'JAVASCRIPT [LOGIC]': 'JAVASCRIPT [LOGIC]',
        'PYTHON [ALGORITHM]': 'PYTHON [ALGORITHMS]',
        'JAVA [DESKTOP/CLI]': 'JAVA [DESKTOP/CLI]',
        '📜 QUEST LOG (PROJECTS)': '📜 QUEST LOG (PROJECTS)',
        '🏆 PRESTASI & PENCAPAIAN': '🏆 ACHIEVEMENTS',
        'Milestone dari proyek yang telah diselesaikan dalam perjalanan belajar pemrograman.': 'Milestones from projects completed during my programming journey.',
        '✔ HTML EXAM': '✔ HTML EXAM',
        '✔ CSS EXAM': '✔ CSS EXAM',
        '✔ JAVASCRIPT EXAM': '✔ JAVASCRIPT EXAM',
        '✔ MILESTONE PROYEK': '✔ PROJECT MILESTONE',
        'Menyelesaikan Materi HTML Dan Ujian HTML.': 'Completed HTML lessons and the HTML exam.',
        'HTML Certificate': 'HTML Certificate',
        'CSS Certificate': 'CSS Certificate',
        'JavaScript Certificate': 'JavaScript Certificate',
        'Slot untuk sertifikat JavaScript.': 'Space for a JavaScript certificate.',
        'Kalkulator Python': 'Python Calculator',
        'Membangun aplikasi konsol untuk operasi aritmetika dan menerapkan logika pemrograman dasar.': 'Built a console application for arithmetic operations and basic programming logic.',
        'Mini Project Kasir Java': 'Java Cashier Mini Project',
        'Membuat program kasir Java dengan kalkulasi transaksi dan validasi diskon member.': 'Created a Java cashier program with transaction calculations and member discount validation.',
        '[4] PRESTASI': '[4] ACHIEVEMENTS',
        '[5] KONTAK': '[5] CONTACT',
        '[ALL QUESTS]': '[ALL QUESTS]',
        '[WEB UI]': '[WEB UI]',
        '[PERPUSTAKAAN]': '[LIBRARY]',
        '[PYTHON]': '[PYTHON]',
        '[JAVA]': '[JAVA]',
        '✔ COMPLETED': '✔ COMPLETED',
        '+500 EXP': '+500 EXP',
        '+350 EXP': '+350 EXP',
        '+400 EXP': '+400 EXP',
        'Data Manajemen Perpustakaan Mini': 'Mini Library Management Data',
        'Pengelolaan data buku dan peminjaman untuk perpustakaan mini dengan pencatatan yang terstruktur.': 'Managing book and borrowing records for a mini library with structured record-keeping.',
        'Sistem pengelolaan data buku dan peminjaman perpustakaan mini dengan pencatatan yang terstruktur.': 'A mini library system for managing book and borrowing records with structured record-keeping.',
        'KALKULATOR PYTHON': 'PYTHON CALCULATOR',
        'Aplikasi konsol Python interaktif untuk menghitung operasi aritmatika dan logika pemrograman dasar.': 'An interactive Python console app for arithmetic operations and basic programming logic.',
        '▶ COBA DEMO KALKULATOR': '▶ TRY THE CALCULATOR DEMO',
        'MINI PROJECT KASIR JAVA': 'JAVA CASHIER MINI PROJECT',
        'Program kasir toko berbasis Java menggunakan tipe data dasar, kalkulasi total, dan validasi diskon member.': 'A Java-based store cashier program featuring basic data types, total calculations, and member discount validation.',
        'INSPECT QUEST': 'INSPECT QUEST',
        'Demo Live': 'Live Demo',
        '📬 TAVERN BULLETIN (HUBUNGI SAYA)': '📬 TAVERN BULLETIN (CONTACT ME)',
        'NAMA PETUALANG / ADVENTURER:': 'ADVENTURER NAME:',
        'BURUNG MERPATI / EMAIL:': 'CARRIER PIGEON / EMAIL:',
        'ISI PESAN QUEST:': 'YOUR MESSAGE:',
        'Masukkan namamu...': 'Enter your name...',
        'Tuliskan pesan atau penawaran kerja sama...': 'Write your message or collaboration proposal...',
        'SEND MESSAGE SCROLL ✉️': 'SEND MESSAGE SCROLL ✉️',
        '🎒 EQUIPMENT & SOCIAL SLOTS': '🎒 EQUIPMENT & SOCIAL SLOTS',
        'MARCELINO CHRISTIAN UI/UX RPG PORTFOLIO © 2026 - SMK KRIAN 1 SIDOARJO': 'MARCELINO CHRISTIAN UI/UX RPG PORTFOLIO © 2026 - SMK KRIAN 1 SIDOARJO',
        'POWERED BY VITE + RETRO PIXEL ENGINE': 'POWERED BY VITE + RETRO PIXEL ENGINE',
        'NAMA QUEST': 'QUEST NAME',
        'Deskripsi rinci quest akan dimuat di sini...': 'A detailed quest description will appear here...',
        'CLOSE DIALOG [ESC]': 'CLOSE DIALOG [ESC]',
        'COMPLETED': 'COMPLETED',
        'Invalid expression': 'Invalid expression',
        'Invalid calculation': 'Invalid calculation',
        '🐍 PYTHON 3.12 CLI DEMO': '🐍 PYTHON 3.12 CLI DEMO',
        '🧮 INTERACTIVE PYTHON CALCULATOR': '🧮 INTERACTIVE PYTHON CALCULATOR',
        'Coba langsung kalkulator Python tanpa meninggalkan halaman portofolio!': 'Try the Python calculator without leaving the portfolio!',
        'Calculated result:': 'Calculated result:',
        'TUTUP DEMO [ESC]': 'CLOSE DEMO [ESC]',
        'EMAIL': 'EMAIL',
        'GITHUB': 'GITHUB',
        'INSTAGRAM': 'INSTAGRAM',
        'LINKEDIN': 'LINKEDIN'
    },
    id: {
        'MARCELINO': 'MARCELINO',
        '[1] BERANDA': '[1] BERANDA',
        '[2] STATUS': '[2] STATUS',
        '[3] QUESTS': '[3] QUEST',
        '[4] KONTAK': '[4] KONTAK',
        '⚔️ LIVE PIXEL BATTLE ARENA ⚔️': '⚔️ ARENA PERTARUNGAN PIXEL ⚔️',
        'MARCELINO VS BUG MONSTER': 'MARCELINO VS MONSTER BUG',
        'BUG MONSTER': 'MONSTER BUG',
        '-99 CRIT!': '-99 KRITIS!',
        '> Marcelino melancarkan "CLEAN CODE SLASH"! Monster terkena 99 Damage!': '> Marcelino menggunakan "TEBASAN CLEAN CODE"! Monster terkena 99 damage!',
        '⚔️ AUTO BATTLE ACTIVE': '⚔️ PERTARUNGAN OTOMATIS AKTIF',
        'GUILD MASTER': 'KETUA GUILD',
        'MARCELINO CHRISTIAN': 'MARCELINO CHRISTIAN',
        'Selamat datang, Petualang! Saya adalah Siswa dari SMK Krian 1 Sidoarjo. Siap mengeksplorasi Quest dan Skill milik saya?': 'Selamat datang, Petualang! Saya adalah siswa SMK Krian 1 Sidoarjo. Siap menjelajahi misi dan kemampuan saya?',
        '📜 LIHAT QUEST LOG': '📜 LIHAT DAFTAR MISI',
        '✉️ KIRIM SCROLL (EMAIL)': '✉️ KIRIM PESAN (EMAIL)',
        '📊 PLAYER STATS & SKILL TREE': '📊 STATUS PEMAIN & POHON KEAHLIAN',
        'NAME:': 'NAMA:',
        'CLASS:': 'KELAS:',
        'Small Developer': 'Pengembang Pemula',
        'GUILD:': 'GUILD:',
        'SPECIALTY:': 'KEAHLIAN:',
        'Yapping & Coding': 'Ngobrol & Coding',
        'PERSONALITY:': 'KEPRIBADIAN:',
        'Creative & Quiet': 'Kreatif dan Pendiam',
        '📜 ABOUT ME': '📜 TENTANG SAYA',
        'Hello! I’m Marcelino Christian, a Software Engineering student at SMK Krian 1 Sidoarjo. I’m interested in games and programming.': 'Halo! Saya Marcelino Christian, siswa Rekayasa Perangkat Lunak di SMK Krian 1 Sidoarjo. Saya tertarik pada game dan pemrograman.',
        '⚔️ ACTIVE ABILITIES': '⚔️ KEAHLIAN AKTIF',
        'HTML [FRONTEND]': 'HTML [FRONTEND]',
        'CSS / FLEXBOX': 'CSS / FLEXBOX',
        'JAVASCRIPT [LOGIC]': 'JAVASCRIPT [LOGIKA]',
        'PYTHON [ALGORITHM]': 'PYTHON [ALGORITMA]',
        'JAVA [DESKTOP/CLI]': 'JAVA [DESKTOP/CLI]',
        '📜 QUEST LOG (PROJECTS)': '📜 DAFTAR MISI (PROYEK)',
        '🏆 PRESTASI & PENCAPAIAN': '🏆 PRESTASI & PENCAPAIAN',
        'Milestone dari proyek yang telah diselesaikan dalam perjalanan belajar pemrograman.': 'Pencapaian proyek yang telah diselesaikan selama perjalanan belajar pemrograman.',
        '✔ HTML EXAM': '✔ UJIAN HTML',
        '✔ CSS EXAM': '✔ UJIAN CSS',
        '✔ JAVASCRIPT EXAM': '✔ UJIAN JAVASCRIPT',
        '✔ MILESTONE PROYEK': '✔ MILESTONE PROYEK',
        'Menyelesaikan Materi HTML Dan Ujian HTML.': 'Menyelesaikan materi dan ujian HTML.',
        'HTML Certificate': 'Sertifikat HTML',
        'CSS Certificate': 'Sertifikat CSS',
        'JavaScript Certificate': 'Sertifikat JavaScript',
        'Slot untuk sertifikat JavaScript.': 'Slot untuk sertifikat JavaScript.',
        'Laporan Penjualan Elektronik': 'Laporan Penjualan Elektronik',
        'Menyelesaikan pengolahan laporan penjualan dengan formula dan kalkulasi terstruktur di Excel.': 'Menyelesaikan pengolahan laporan penjualan dengan rumus dan kalkulasi terstruktur di Excel.',
        'Kalkulator Python': 'Kalkulator Python',
        'Membangun aplikasi konsol untuk operasi aritmetika dan menerapkan logika pemrograman dasar.': 'Membuat aplikasi konsol untuk operasi aritmetika dan menerapkan logika pemrograman dasar.',
        'Mini Project Kasir Java': 'Proyek Mini Kasir Java',
        'Membuat program kasir Java dengan kalkulasi transaksi dan validasi diskon member.': 'Membuat program kasir Java dengan kalkulasi transaksi dan validasi diskon anggota.',
        '[4] PRESTASI': '[4] PRESTASI',
        '[5] KONTAK': '[5] KONTAK',
        '[ALL QUESTS]': '[SEMUA MISI]',
        '[WEB UI]': '[WEB UI]',
        '[PERPUSTAKAAN]': '[PERPUSTAKAAN]',
        '[PYTHON]': '[PYTHON]',
        '[JAVA]': '[JAVA]',
        '✔ COMPLETED': '✔ SELESAI',
        '+500 EXP': '+500 EXP',
        '+350 EXP': '+350 EXP',
        '+400 EXP': '+400 EXP',
        'Data Manajemen Perpustakaan Mini': 'Data Manajemen Perpustakaan Mini',
        'Pengelolaan data buku dan peminjaman untuk perpustakaan mini dengan pencatatan yang terstruktur.': 'Pengelolaan data buku dan peminjaman untuk perpustakaan mini dengan pencatatan yang terstruktur.',
        'Sistem pengelolaan data buku dan peminjaman perpustakaan mini dengan pencatatan yang terstruktur.': 'Sistem pengelolaan data buku dan peminjaman perpustakaan mini dengan pencatatan yang terstruktur.',
        'Aplikasi konsol Python interaktif berbasis CLI untuk mengeksekusi kalkulasi matematika cepat serta logika percabangan.': 'Aplikasi CLI Python interaktif untuk kalkulasi matematika cepat dan logika percabangan.',
        'Sistem perhitungan transaksi toko berbasis Java CLI. Dilengkapi logika diskon member, kalkulasi pajak, dan cetak struk belanja.': 'Sistem transaksi toko berbasis Java CLI dengan diskon anggota, perhitungan pajak, dan cetak struk.',
        'Algoritma': 'Algoritma',
        'KALKULATOR PYTHON': 'KALKULATOR PYTHON',
        'Aplikasi konsol Python interaktif untuk menghitung operasi aritmatika dan logika pemrograman dasar.': 'Aplikasi konsol Python interaktif untuk operasi aritmetika dan logika pemrograman dasar.',
        '▶ COBA DEMO KALKULATOR': '▶ COBA DEMO KALKULATOR',
        'MINI PROJECT KASIR JAVA': 'PROYEK MINI KASIR JAVA',
        'Program kasir toko berbasis Java menggunakan tipe data dasar, kalkulasi total, dan validasi diskon member.': 'Program kasir toko berbasis Java dengan tipe data dasar, kalkulasi total, dan validasi diskon anggota.',
        'INSPECT QUEST': 'LIHAT DETAIL MISI',
        'Demo Live': 'Demo Langsung',
        '📬 TAVERN BULLETIN (HUBUNGI SAYA)': '📬 PAPAN TAVERN (HUBUNGI SAYA)',
        'NAMA PETUALANG / ADVENTURER:': 'NAMA PETUALANG:',
        'BURUNG MERPATI / EMAIL:': 'MERPATI POS / EMAIL:',
        'ISI PESAN QUEST:': 'ISI PESAN:',
        'Masukkan namamu...': 'Masukkan nama Anda...',
        'Tuliskan pesan atau penawaran kerja sama...': 'Tuliskan pesan atau tawaran kerja sama...',
        'SEND MESSAGE SCROLL ✉️': 'KIRIM PESAN ✉️',
        '🎒 EQUIPMENT & SOCIAL SLOTS': '🎒 PERLENGKAPAN & MEDIA SOSIAL',
        'MARCELINO CHRISTIAN UI/UX RPG PORTFOLIO © 2026 - SMK KRIAN 1 SIDOARJO': 'PORTOFOLIO RPG UI/UX MARCELINO CHRISTIAN © 2026 - SMK KRIAN 1 SIDOARJO',
        'POWERED BY VITE + RETRO PIXEL ENGINE': 'DIBUAT DENGAN VITE + MESIN PIXEL RETRO',
        'NAMA QUEST': 'NAMA MISI',
        'Deskripsi rinci quest akan dimuat di sini...': 'Deskripsi lengkap misi akan tampil di sini...',
        'CLOSE DIALOG [ESC]': 'TUTUP DIALOG [ESC]',
        'COMPLETED': 'SELESAI',
        'Invalid expression': 'Ekspresi tidak valid',
        'Invalid calculation': 'Perhitungan tidak valid',
        '🐍 PYTHON 3.12 CLI DEMO': '🐍 DEMO CLI PYTHON 3.12',
        '🧮 INTERACTIVE PYTHON CALCULATOR': '🧮 KALKULATOR PYTHON INTERAKTIF',
        'Coba langsung kalkulator Python tanpa meninggalkan halaman portofolio!': 'Coba kalkulator Python tanpa meninggalkan halaman portofolio!',
        'Calculated result:': 'Hasil perhitungan:',
        'TUTUP DEMO [ESC]': 'TUTUP DEMO [ESC]',
        'EMAIL': 'EMAIL',
        'GITHUB': 'GITHUB',
        'INSTAGRAM': 'INSTAGRAM',
        'LINKEDIN': 'LINKEDIN'
    }
};


function terjemahkanTeks(teks, bahasa) {
    return terjemahanUI[bahasa]?.[teks.trim()] ?? teks;
}


function ubahBahasa(bahasa) {
    bahasaAktif = bahasa;
    document.documentElement.lang = bahasa;
    document.title = bahasa === 'en'
        ? 'Marcelino Christian Portfolio | Level 36 PPLG Sunbringer Realm'
        : 'Marcelino Christian Portofolio | Level 36 PPLG Sunbringer Realm';


    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
        if (node.parentElement.closest('script, style')) continue;
        if (!teksAsliUI.has(node)) teksAsliUI.set(node, node.nodeValue);
        const asli = teksAsliUI.get(node);
        node.nodeValue = asli.trim()
            ? asli.replace(asli.trim(), terjemahkanTeks(asli.trim(), bahasa))
            : asli;
    }


    document.querySelector('.pilihan-bahasa')?.setAttribute('aria-label', bahasa === 'en' ? 'Choose language' : 'Pilih bahasa');
    document.querySelectorAll('.tombol-bahasa').forEach((tombol) => {
        const aktif = tombol.id === `bahasa-${bahasa}`;
        tombol.classList.toggle('aktif', aktif);
        tombol.setAttribute('aria-pressed', String(aktif));
    });


    document.querySelectorAll('.input-pixel').forEach((input) => {
        if (!input.dataset.placeholderAsli) input.dataset.placeholderAsli = input.placeholder;
        input.placeholder = terjemahkanTeks(input.dataset.placeholderAsli, bahasa);
    });
}


ubahBahasa('id');


const maskot = document.getElementById('portfolio-mascot');
if (maskot) {
    const gelembungMaskot = document.getElementById('mascot-bubble');
    const gayaMaskot = window.getComputedStyle(maskot);
    const jarakLantai = Number.parseFloat(gayaMaskot.bottom) || 0;
    const kotakAwal = maskot.getBoundingClientRect();
    let xMaskot = kotakAwal.left;
    let yMaskot = kotakAwal.top;
    let arahMaskot = -1;
    let kecepatanJalan = 48;
    let kecepatanX = 0;
    let kecepatanY = 0;
    let keadaanMaskot = 'jalan';
    let posisiAwal = null;
    let sudahDiseret = false;
    let timerGelembung;
    let waktuSebelumnya = 0;

    maskot.style.left = `${xMaskot}px`;
    maskot.style.top = `${yMaskot}px`;
    maskot.style.right = 'auto';
    maskot.style.bottom = 'auto';

    function batasXMaskot() {
        return Math.max(0, window.innerWidth - maskot.offsetWidth);
    }

    function batasLantaiMaskot() {
        return Math.max(0, window.innerHeight - maskot.offsetHeight - jarakLantai);
    }

    function gambarPosisiMaskot() {
        xMaskot = Math.min(batasXMaskot(), Math.max(0, xMaskot));
        yMaskot = Math.min(Math.max(0, window.innerHeight - maskot.offsetHeight), Math.max(0, yMaskot));
        maskot.style.left = `${xMaskot}px`;
        maskot.style.top = `${yMaskot}px`;
        maskot.classList.toggle('facing-left', arahMaskot < 0);
    }

    function sapaDenganMaskot() {
        const pesan = bahasaAktif === 'en'
            ? 'Hi! Welcome to Marcelino’s portfolio 👋'
            : 'Halo! Selamat datang 👋';
        gelembungMaskot.textContent = pesan;
        maskot.classList.add('bubble-visible', 'is-jumping');
        window.clearTimeout(timerGelembung);
        timerGelembung = window.setTimeout(() => maskot.classList.remove('bubble-visible'), 2600);
        window.setTimeout(() => maskot.classList.remove('is-jumping'), 600);
    }

    function gerakkanMaskot(waktu) {
        const delta = waktuSebelumnya ? Math.min((waktu - waktuSebelumnya) / 1000, 0.05) : 0;
        waktuSebelumnya = waktu;

        if (keadaanMaskot === 'jalan') {
            xMaskot += arahMaskot * kecepatanJalan * delta;
            if (xMaskot <= 0 || xMaskot >= batasXMaskot()) arahMaskot *= -1;
            yMaskot = batasLantaiMaskot();
        } else if (keadaanMaskot === 'jatuh') {
            kecepatanY += 1800 * delta;
            xMaskot += kecepatanX * delta;
            yMaskot += kecepatanY * delta;
            if (xMaskot <= 0 || xMaskot >= batasXMaskot()) {
                xMaskot = Math.min(batasXMaskot(), Math.max(0, xMaskot));
                kecepatanX *= -0.45;
                arahMaskot = kecepatanX < 0 ? -1 : 1;
            }
            if (yMaskot >= batasLantaiMaskot()) {
                yMaskot = batasLantaiMaskot();
                keadaanMaskot = 'jalan';
                kecepatanY = 0;
                maskot.classList.remove('is-idle', 'is-falling');
                maskot.classList.add('is-walking');
            }
        } else {
            waktuSebelumnya = 0;
            return;
        }

        gambarPosisiMaskot();
        requestAnimationFrame(gerakkanMaskot);
    }

    function mulaiGerakMaskot() {
        if (!waktuSebelumnya) requestAnimationFrame(gerakkanMaskot);
    }

    maskot.classList.add('is-walking');
    maskot.classList.remove('is-idle');
    mulaiGerakMaskot();

    maskot.addEventListener('pointerdown', (event) => {
        if (event.button !== undefined && event.button !== 0) return;
        const kotak = maskot.getBoundingClientRect();
        posisiAwal = {
            x: event.clientX,
            y: event.clientY,
            offsetX: event.clientX - kotak.left,
            offsetY: event.clientY - kotak.top
        };
        keadaanMaskot = 'diangkat';
        waktuSebelumnya = 0;
        sudahDiseret = false;
        maskot.classList.add('is-primed');
        maskot.classList.remove('is-walking');
        maskot.setPointerCapture(event.pointerId);
    });

    maskot.addEventListener('pointermove', (event) => {
        if (!posisiAwal) return;
        const dx = event.clientX - posisiAwal.x;
        const dy = event.clientY - posisiAwal.y;
        if (!sudahDiseret && Math.hypot(dx, dy) > 6) {
            sudahDiseret = true;
            maskot.classList.add('is-dragging');
        }
        if (!sudahDiseret) return;
        xMaskot = Math.min(batasXMaskot(), Math.max(0, event.clientX - posisiAwal.offsetX));
        yMaskot = Math.min(Math.max(0, window.innerHeight - maskot.offsetHeight), Math.max(0, event.clientY - posisiAwal.offsetY));
        gambarPosisiMaskot();
    });

    function akhiriGerakanMaskot() {
        if (!posisiAwal) return;
        if (sudahDiseret) {
            keadaanMaskot = 'jatuh';
            kecepatanX = arahMaskot * 70;
            kecepatanY = 0;
            maskot.classList.remove('is-walking', 'is-idle');
            maskot.classList.add('is-falling');
            mulaiGerakMaskot();
        } else {
            keadaanMaskot = 'jalan';
            sapaDenganMaskot();
            mulaiGerakMaskot();
        }
        maskot.classList.remove('is-dragging', 'is-primed');
        posisiAwal = null;
    }

    maskot.addEventListener('pointerup', akhiriGerakanMaskot);
    maskot.addEventListener('pointercancel', akhiriGerakanMaskot);
    maskot.addEventListener('click', (event) => {
        if (event.detail === 0) sapaDenganMaskot();
    });
    maskot.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            sapaDenganMaskot();
        }
    });

    window.addEventListener('resize', () => {
        xMaskot = Math.min(batasXMaskot(), xMaskot);
        if (keadaanMaskot === 'jalan') yMaskot = batasLantaiMaskot();
        gambarPosisiMaskot();
    });
}
