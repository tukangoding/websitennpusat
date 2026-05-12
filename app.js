// ==========================================
// NASYID NUSANTARA - APPLICATION LOGIC
// Apple-inspired Light Theme Version
// ==========================================

document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    initCountdown();
    initHeroCarousel();
    renderNews();
    renderEvents();
    renderArtists();
    initEventFilters();
    initModal();
    initContactForm();
    initCommentForm();
});

// ==========================================
// COUNTDOWN TIMER
// ==========================================
function initCountdown() {
    // Elements removed from hero after Rakernas concluded — safely skip if absent
    if (!document.getElementById('cd-days')) return;

    const targetDate = new Date('2026-04-10T08:00:00+07:00').getTime();

    function updateCountdown() {
        const now = new Date().getTime();
        const diff = targetDate - now;

        if (diff <= 0) {
            document.getElementById('cd-days').textContent = '00';
            document.getElementById('cd-hours').textContent = '00';
            document.getElementById('cd-minutes').textContent = '00';
            document.getElementById('cd-seconds').textContent = '00';
            return;
        }

        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((diff % (1000 * 60)) / 1000);

        document.getElementById('cd-days').textContent = String(days).padStart(2, '0');
        document.getElementById('cd-hours').textContent = String(hours).padStart(2, '0');
        document.getElementById('cd-minutes').textContent = String(minutes).padStart(2, '0');
        document.getElementById('cd-seconds').textContent = String(seconds).padStart(2, '0');
    }

    updateCountdown();
    setInterval(updateCountdown, 1000);
}

// ==========================================
// HERO CAROUSEL
// ==========================================
function initHeroCarousel() {
    const carousel = document.getElementById('hero-carousel');
    const prevBtn = document.getElementById('carousel-prev');
    const nextBtn = document.getElementById('carousel-next');
    const dots = document.querySelectorAll('.carousel-dot');
    
    if (!carousel) return;

    let currentIndex = 0;
    const totalSlides = carousel.querySelectorAll('img').length; // Dynamic count

    function updateCarousel() {
        carousel.style.transform = `translateX(-${currentIndex * 100}%)`;
        
        dots.forEach((dot, index) => {
            if (index === currentIndex) {
                dot.classList.replace('bg-white/50', 'bg-white');
                dot.classList.remove('hover:bg-white/80');
            } else {
                dot.classList.replace('bg-white', 'bg-white/50');
                dot.classList.add('hover:bg-white/80');
            }
        });
    }

    function nextSlide() {
        currentIndex = (currentIndex + 1) % totalSlides;
        updateCarousel();
    }

    function prevSlide() {
        currentIndex = (currentIndex - 1 + totalSlides) % totalSlides;
        updateCarousel();
    }

    if (nextBtn) nextBtn.addEventListener('click', nextSlide);
    if (prevBtn) prevBtn.addEventListener('click', prevSlide);

    dots.forEach((dot, index) => {
        dot.addEventListener('click', () => {
            currentIndex = index;
            updateCarousel();
        });
    });

    // Auto slide every 5 seconds
    setInterval(nextSlide, 5000);
}

// ==========================================
// NAVIGATION
// ==========================================
function initNavigation() {
    const navbar = document.getElementById('navbar');
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');
    let isMenuOpen = false;

    // Close menu function
    const closeMenu = () => {
        isMenuOpen = false;
        mobileMenuBtn.classList.remove('hamburger-active');
        mobileMenu.classList.remove('menu-open');
    };

    window.addEventListener('scroll', () => {
        if (window.scrollY > 10) {
            navbar.classList.add('navbar-scrolled');
        } else {
            navbar.classList.remove('navbar-scrolled');
        }
    });

    mobileMenuBtn.addEventListener('click', (e) => {
        e.stopPropagation(); // Prevent document click from firing
        isMenuOpen = !isMenuOpen;

        if (isMenuOpen) {
            mobileMenuBtn.classList.add('hamburger-active');
            mobileMenu.classList.add('menu-open');
        } else {
            closeMenu();
        }
    });

    // Prevent clicks inside menu from closing it
    mobileMenu.addEventListener('click', (e) => {
        e.stopPropagation();
    });

    // Click anywhere outside to close menu
    document.addEventListener('click', () => {
        if (isMenuOpen) {
            closeMenu();
        }
    });

    mobileMenu.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
            closeMenu();
        });
    });
}

// ==========================================
// NEWS RENDERING
// ==========================================
function renderNews() {
    const newsGrid = document.getElementById('news-grid');

    newsGrid.innerHTML = newsData.map(article => `
        <article class="group cursor-pointer bg-nn-white rounded-2xl overflow-hidden shadow-sm border border-nn-lightgray hover:shadow-lg hover:border-nn-amber/30 transition-all duration-300" onclick="openNewsModal(${article.id})">
            <div class="overflow-hidden">
                <img src="${article.image}" alt="${article.title}" class="w-full h-48 object-cover transition-transform duration-500 group-hover:scale-105">
            </div>
            <div class="p-5">
                <div class="flex items-center gap-3 mb-3">
                    <span class="text-nn-amber text-xs font-semibold uppercase tracking-wider">${article.category}</span>
                    <span class="text-nn-gray text-xs">${article.date}</span>
                </div>
                <h3 class="font-semibold text-nn-black mb-2 line-clamp-2 group-hover:text-nn-amber transition-colors">${article.title}</h3>
                <p class="text-nn-gray text-sm line-clamp-2">${article.summary}</p>
                <div class="mt-4 flex items-center text-nn-amber text-sm font-medium">
                    Baca Selengkapnya
                    <svg class="w-4 h-4 ml-1 transition-transform group-hover:translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/>
                    </svg>
                </div>
            </div>
        </article>
    `).join('');
}

// ==========================================
// EVENTS RENDERING
// ==========================================
function renderEvents(filter = 'all') {
    const eventsGrid = document.getElementById('events-grid');

    const filteredEvents = filter === 'all'
        ? eventsData
        : eventsData.filter(event => event.region === filter);

    eventsGrid.innerHTML = filteredEvents.map(event => {
        const eventDate = new Date(event.date);
        const day = eventDate.getDate();
        const month = eventDate.toLocaleString('id-ID', { month: 'short' }).toUpperCase();
        const isSelesai = event.status === 'selesai';

        const dateBoxClass = isSelesai
            ? 'flex-shrink-0 w-16 h-16 bg-gray-300 rounded-xl flex flex-col items-center justify-center text-gray-500'
            : 'flex-shrink-0 w-16 h-16 bg-nn-amber rounded-xl flex flex-col items-center justify-center text-nn-black';

        const statusBadge = isSelesai
            ? `<span class="inline-flex items-center gap-1 px-2.5 py-1 bg-green-50 border border-green-200 text-green-700 text-xs font-semibold rounded-full">
                <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7"/></svg>
                Selesai
              </span>`
            : `<span class="inline-flex items-center gap-1 px-2.5 py-1 bg-nn-amber/20 border border-nn-amber/40 text-nn-amber-dark text-xs font-semibold rounded-full">
                <span class="w-1.5 h-1.5 bg-nn-amber rounded-full animate-pulse"></span>
                Akan Datang
              </span>`;

        const actionBtn = isSelesai
            ? `<button onclick="openNewsModal(10)" class="text-green-600 text-sm font-medium hover:underline inline-flex items-center gap-1">
                Lihat Liputan
                <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/></svg>
              </button>`
            : `<button onclick="openEventModal(${event.id})" class="text-nn-amber text-sm font-medium hover:underline inline-flex items-center gap-1">
                Detail
                <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/></svg>
              </button>`;

        return `
            <div class="group flex gap-5 p-5 bg-nn-white rounded-2xl border ${isSelesai ? 'border-green-100 opacity-80 hover:opacity-100' : 'border-nn-lightgray'} hover:border-nn-amber/30 hover:shadow-md transition-all duration-300">
                <div class="${dateBoxClass}">
                    <span class="text-xl font-bold leading-none">${day}</span>
                    <span class="text-xs font-medium">${month}</span>
                </div>
                <div class="flex-1 min-w-0">
                    <div class="flex items-start justify-between gap-2 mb-1">
                        <h3 class="font-semibold text-nn-black group-hover:text-nn-amber transition-colors">${event.title}</h3>
                        ${statusBadge}
                    </div>
                    <p class="text-nn-amber text-sm mb-2 flex items-center gap-1">
                        <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/>
                        </svg>
                        ${event.venue}
                    </p>
                    <p class="text-nn-gray text-sm mb-3 line-clamp-2">${event.description}</p>
                    <div class="flex items-center gap-4">
                        <span class="text-nn-gray text-xs flex items-center gap-1">
                            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>
                            </svg>
                            ${event.time}
                        </span>
                        ${actionBtn}
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

function initEventFilters() {
    const filterBtns = document.querySelectorAll('.filter-btn');

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => {
                b.classList.remove('bg-nn-amber', 'text-nn-black');
                b.classList.add('bg-nn-offwhite', 'text-nn-gray');
            });
            btn.classList.remove('bg-nn-offwhite', 'text-nn-gray');
            btn.classList.add('bg-nn-amber', 'text-nn-black');

            renderEvents(btn.dataset.filter);
        });
    });
}

// ==========================================
// ARTISTS RENDERING
// ==========================================
function renderArtists() {
    const artistsGrid = document.getElementById('artists-grid');

    artistsGrid.innerHTML = artistsData.map(artist => `
        <div class="spotify-card">
            <div class="spotify-card-header">
                <img src="${artist.image}" alt="${artist.name}" class="spotify-card-image" onerror="this.src='https://via.placeholder.com/80?text=${artist.name.charAt(0)}'">
                <div class="spotify-card-info">
                    <ul class="spotify-card-tracks">
                        ${artist.topTracks.slice(0, 4).map((track, i) => `
                            <li>
                                <span class="track-number">${i + 1}</span>
                                <span class="track-name">${track}</span>
                            </li>
                        `).join('')}
                    </ul>
                </div>
                <svg class="spotify-logo" width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z"/>
                </svg>
            </div>
            <div class="spotify-card-footer">
                <div class="spotify-artist-name">
                    ${artist.name} <span class="spotify-artist-label">• Top Tracks</span>
                </div>
                <div class="spotify-progress-bar">
                    <span class="time">0:00</span>
                    <div class="bar"></div>
                    <span class="time">3:45</span>
                </div>
                <div class="spotify-controls">
                    <button title="Previous">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M6 6h2v12H6zm3.5 6l8.5 6V6z"/>
                        </svg>
                    </button>
                    <a href="${artist.spotify}" target="_blank" class="play-btn" title="Buka di Spotify">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M8 5v14l11-7z"/>
                        </svg>
                    </a>
                    <button title="Next">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z"/>
                        </svg>
                    </button>
                </div>
                <div class="spotify-social-links">
                    <a href="${artist.spotify}" target="_blank" title="Spotify">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z"/>
                        </svg>
                    </a>
                    ${artist.youtube ? `
                    <a href="${artist.youtube}" target="_blank" title="YouTube">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M19.615 3.184c-3.604-.246-11.631-.245-15.23 0-3.897.266-4.356 2.62-4.385 8.816.029 6.185.484 8.549 4.385 8.816 3.6.245 11.626.246 15.23 0 3.897-.266 4.356-2.62 4.385-8.816-.029-6.185-.484-8.549-4.385-8.816zm-10.615 12.816v-8l8 3.993-8 4.007z"/>
                        </svg>
                    </a>
                    ` : ''}
                    <a href="${artist.instagram}" target="_blank" title="Instagram">
                        <svg width="14" height="14" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                        </svg>
                    </a>
                </div>
            </div>
        </div>
    `).join('');
}

// ==========================================
// MODAL SYSTEM
// ==========================================
function initModal() {
    const modal = document.getElementById('modal');
    const modalClose = document.getElementById('modal-close');

    modalClose.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeModal();
    });
}

// Current article ID for comments
let currentArticleId = null;

function openNewsModal(id) {
    const article = newsData.find(n => n.id === id);
    if (!article) return;

    currentArticleId = id;

    document.getElementById('modal-category').textContent = article.category;
    document.getElementById('modal-title').textContent = article.title;
    document.getElementById('modal-content').innerHTML = article.content;
    document.getElementById('modal-actions').innerHTML = `
        <span class="text-nn-gray text-sm">Dipublikasikan: ${article.date}</span>
    `;

    // Show comment section for news articles
    const commentSection = document.getElementById('comment-section');
    if (commentSection) {
        commentSection.classList.remove('hidden');

        // Load comments for this article
        const commentsList = document.getElementById('comments-list');
        if (typeof loadComments === 'function') {
            // Unsubscribe from previous listener if exists
            if (unsubscribeComments) {
                unsubscribeComments();
            }
            unsubscribeComments = loadComments(id, commentsList);
        }
    }

    document.getElementById('modal').classList.remove('hidden');
    document.getElementById('modal').classList.add('flex');
    document.body.style.overflow = 'hidden';
}

function openEventModal(id) {
    const event = eventsData.find(e => e.id === id);
    if (!event) return;

    const eventDate = new Date(event.date);
    const formattedDate = eventDate.toLocaleDateString('id-ID', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });

    document.getElementById('modal-category').textContent = event.region.toUpperCase();
    document.getElementById('modal-title').textContent = event.title;
    document.getElementById('modal-content').innerHTML = `
        <p class="mb-6">${event.description}</p>
        <div class="space-y-3 text-sm bg-nn-offwhite rounded-xl p-4">
            <p class="flex items-center gap-2"><span class="text-nn-amber font-medium">📍 Lokasi:</span> ${event.venue}</p>
            <p class="flex items-center gap-2"><span class="text-nn-amber font-medium">📅 Tanggal:</span> ${formattedDate}</p>
            <p class="flex items-center gap-2"><span class="text-nn-amber font-medium">🕐 Waktu:</span> ${event.time}</p>
        </div>
    `;
    document.getElementById('modal-actions').innerHTML = `
        <button class="w-full sm:w-auto px-8 py-3 bg-nn-amber text-nn-black font-semibold rounded-xl hover:bg-nn-amber-dark transition-all" onclick="handleEventBooking(${event.id})">
            Daftar Sekarang
        </button>
    `;

    document.getElementById('modal').classList.remove('hidden');
    document.getElementById('modal').classList.add('flex');
    document.body.style.overflow = 'hidden';
}

function closeModal() {
    document.getElementById('modal').classList.add('hidden');
    document.getElementById('modal').classList.remove('flex');
    document.body.style.overflow = '';

    // Hide comment section and reset
    const commentSection = document.getElementById('comment-section');
    if (commentSection) {
        commentSection.classList.add('hidden');
    }

    // Unsubscribe from comment listener
    if (typeof unsubscribeComments !== 'undefined' && unsubscribeComments) {
        unsubscribeComments();
        unsubscribeComments = null;
    }

    currentArticleId = null;
}

function handleEventBooking(eventId) {
    const event = eventsData.find(e => e.id === eventId);
    // Send to WhatsApp
    const message = `Halo, saya ingin mendaftar untuk event "${event.title}" pada ${event.date}. Mohon informasi lebih lanjut. Terima kasih.`;
    const whatsappUrl = `https://wa.me/628112527222?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
    closeModal();
}

// ==========================================
// CONTACT FORM - WHATSAPP INTEGRATION
// ==========================================
function initContactForm() {
    const form = document.getElementById('contact-form');

    form.addEventListener('submit', (e) => {
        e.preventDefault();

        const firstName = document.getElementById('firstName').value.trim();
        const lastName = document.getElementById('lastName').value.trim();
        const email = document.getElementById('email').value.trim();
        const phone = document.getElementById('phone').value.trim();
        const subject = document.getElementById('subject').value;
        const message = document.getElementById('message').value.trim();

        // Validate
        if (!firstName || !lastName || !email || !subject || !message) {
            alert('Mohon lengkapi semua field yang wajib diisi.');
            return;
        }

        // Email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            alert('Mohon masukkan email yang valid.');
            return;
        }

        // Build WhatsApp message
        const subjectLabels = {
            'pertanyaan': 'Pertanyaan Umum',
            'kolaborasi': 'Kolaborasi',
            'event': 'Booking Event',
            'member': 'Pendaftaran Member',
            'lainnya': 'Lainnya'
        };

        const whatsappMessage = `*PESAN DARI WEBSITE NASYID NUSANTARA*

*Nama:* ${firstName} ${lastName}
*Email:* ${email}
*Telepon:* ${phone || '-'}
*Subjek:* ${subjectLabels[subject] || subject}

*Pesan:*
${message}`;

        // Open WhatsApp with pre-filled message
        const whatsappUrl = `https://wa.me/628112527222?text=${encodeURIComponent(whatsappMessage)}`;
        window.open(whatsappUrl, '_blank');

        // Reset form
        form.reset();
    });
}

// ==========================================
// COMMENT FORM HANDLER
// ==========================================
function initCommentForm() {
    const commentForm = document.getElementById('comment-form');
    if (!commentForm) return;

    commentForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const authorInput = document.getElementById('comment-author');
        const textInput = document.getElementById('comment-text');
        const submitBtn = commentForm.querySelector('button[type="submit"]');

        const author = authorInput.value.trim();
        const text = textInput.value.trim();

        if (!author || !text) {
            alert('Mohon isi nama dan komentar Anda.');
            return;
        }

        if (!currentArticleId) {
            alert('Tidak dapat mengirim komentar. Silakan buka artikel terlebih dahulu.');
            return;
        }

        const parentIdInput = document.getElementById('comment-parent-id');
        const parentId = parentIdInput ? parentIdInput.value : '';

        // Disable button while submitting
        submitBtn.disabled = true;
        submitBtn.textContent = 'Mengirim...';

        try {
            if (typeof addComment === 'function') {
                const success = await addComment(currentArticleId, author, text, parentId);
                if (success) {
                    // Clear form
                    authorInput.value = '';
                    textInput.value = '';
                    if (typeof cancelReply === 'function') cancelReply();
                }
            } else {
                alert('Sistem komentar belum dikonfigurasi. Mohon setup Firebase terlebih dahulu.');
            }
        } catch (error) {
            console.error('Error submitting comment:', error);
            alert('Gagal mengirim komentar. Silakan coba lagi.');
        } finally {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Kirim Komentar';
        }
    });
}

// ==========================================
// REPLY COMMENT HANDLERS
// ==========================================
window.setReply = function(commentId, authorName) {
    const parentIdInput = document.getElementById('comment-parent-id');
    const indicator = document.getElementById('reply-indicator');
    const replyName = document.getElementById('reply-to-name');
    const textArea = document.getElementById('comment-text');

    if (parentIdInput && indicator && replyName && textArea) {
        parentIdInput.value = commentId;
        replyName.textContent = authorName;
        indicator.classList.remove('hidden');
        
        // Scroll to form and focus
        textArea.scrollIntoView({ behavior: 'smooth', block: 'center' });
        setTimeout(() => textArea.focus(), 300);
    }
};

window.cancelReply = function() {
    const parentIdInput = document.getElementById('comment-parent-id');
    const indicator = document.getElementById('reply-indicator');

    if (parentIdInput && indicator) {
        parentIdInput.value = '';
        indicator.classList.add('hidden');
    }
};
