/* ============================================================
   OPENING SCREEN LOGIC — ZHENTAR P.G.
   Menampilkan opening saat pertama kali masuk, lalu hilang otomatis.
   Menggunakan sessionStorage supaya tidak muncul terus saat pindah halaman.
   ============================================================ */

(function () {
    'use strict';

    const OPENING_DURATION = 3800; // durasi opening (ms)
    const STORAGE_KEY = 'zhentar_opening_seen';

    // Cek apakah opening sudah pernah dilihat di sesi ini
    const alreadySeen = sessionStorage.getItem(STORAGE_KEY);

    // ?opening=1 memaksa opening tampil lagi (untuk lihat ulang)
    const forceOpening = new URLSearchParams(window.location.search).has('opening');

    // Kalau sudah pernah, langsung skip opening
    if (alreadySeen && !forceOpening) {
        document.body.classList.add('opening-done');
        return;
    }

    // ====== Bangun struktur HTML opening ======
    const opening = document.createElement('div');
    opening.className = 'opening-screen';
    opening.setAttribute('aria-hidden', 'true');
    opening.innerHTML = `
        <div class="opening-ring ring-1"></div>
        <div class="opening-ring ring-2"></div>
        <div class="opening-ring ring-3"></div>

        <span class="opening-particle"></span>
        <span class="opening-particle"></span>
        <span class="opening-particle"></span>
        <span class="opening-particle"></span>
        <span class="opening-particle"></span>
        <span class="opening-particle"></span>

        <div class="opening-content">
            <h1 class="opening-logo" aria-label="ZHENTAR P.G">
                <span class="opening-word">
                    <span class="opening-letter" style="--fx:-55vw; --fy:-25vh; --fr:-28deg; --fd:0.10s">Z</span><span class="opening-letter" style="--fx:18vw; --fy:-55vh; --fr:18deg; --fd:0.20s">H</span><span class="opening-letter" style="--fx:55vw; --fy:-12vh; --fr:30deg; --fd:0.30s">E</span><span class="opening-letter" style="--fx:8vw; --fy:55vh; --fr:-18deg; --fd:0.40s">N</span><span class="opening-letter" style="--fx:-55vw; --fy:22vh; --fr:-35deg; --fd:0.50s">T</span><span class="opening-letter" style="--fx:55vw; --fy:35vh; --fr:22deg; --fd:0.60s">A</span><span class="opening-letter" style="--fx:-22vw; --fy:55vh; --fr:12deg; --fd:0.70s">R</span>
                </span>
                <span class="opening-word opening-word--suffix">
                    <span class="opening-letter" style="--fx:50vw; --fy:14vh; --fr:26deg; --fd:0.80s">P</span><span class="opening-letter" style="--fx:35vw; --fy:-45vh; --fr:-22deg; --fd:0.88s">.</span><span class="opening-letter" style="--fx:5vw; --fy:-55vh; --fr:-15deg; --fd:0.96s">G</span>
                </span>
                <svg class="opening-bolt" viewBox="0 0 500 200" preserveAspectRatio="none" aria-hidden="true">
                    <polyline points="350,0 320,48 345,70 270,105 295,128 245,200"></polyline>
                </svg>
            </h1>
            <p class="opening-subtitle">
                <span class="opening-subword" style="--fx:-38vw; --fy:16vh; --fd:1.00s">Front-End Developer</span>
                <span class="dot"></span>
                <span class="opening-subword" style="--fx:38vw; --fy:-16vh; --fd:1.12s">Portofolio</span>
            </p>
            <div class="opening-loader"></div>
            <p class="opening-loading-text">Memuat</p>
        </div>

        <div class="opening-percent">
            <span id="openingPercent">0</span>%
        </div>
    `;

    // Tampilkan opening sebelum body render
    document.body.classList.add('opening-active');
    document.body.appendChild(opening);

    // ====== Animasi counter persentase ======
    const percentEl = opening.querySelector('#openingPercent');
    let current = 0;
    const lightningTimers = [];
    const stepTime = OPENING_DURATION / 100;
    const counter = setInterval(() => {
        current += 1;
        if (current >= 100) {
            current = 100;
            clearInterval(counter);
        }
        if (percentEl) percentEl.textContent = current;
    }, stepTime);

    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        const scheduleLightning = (delay) => {
            lightningTimers.push(setTimeout(() => {
                if (!opening.isConnected) return;

                opening.classList.add('lightning-strike');
                lightningTimers.push(setTimeout(() => {
                    opening.classList.remove('lightning-strike');
                }, 520));
            }, delay));
        };

        scheduleLightning(1250);
        scheduleLightning(2150);
    }

    // ====== Selesai: sembunyikan opening ======
    const finishOpening = () => {
        lightningTimers.forEach(clearTimeout);
        opening.classList.add('hidden');
        document.body.classList.remove('opening-active');
        document.body.classList.add('opening-done');
        sessionStorage.setItem(STORAGE_KEY, 'true');

        // Hapus elemen setelah transisi selesai
        setTimeout(() => {
            if (opening.parentNode) opening.parentNode.removeChild(opening);
        }, 1000);
    };

    // Selesai otomatis
    const autoFinish = setTimeout(finishOpening, OPENING_DURATION);

    // Bisa di-skip dengan klik / tombol Escape
    const skipOpening = () => {
        clearTimeout(autoFinish);
        clearInterval(counter);
        finishOpening();
    };

    opening.addEventListener('click', skipOpening);
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') skipOpening();
    });

    // Safety: kalau user pindah tab lalu balik, tetap selesai
    window.addEventListener('load', () => {
        setTimeout(() => {
            if (document.body.classList.contains('opening-active')) {
                // biarkan autoFinish bekerja
            }
        }, OPENING_DURATION + 500);
    });
})();