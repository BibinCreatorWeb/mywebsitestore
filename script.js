// ==================== INISIALISASI ====================
document.addEventListener('DOMContentLoaded', function() {
    // Setup semua fitur
    setupCartSystem();
    setupProductZoom();
    setupMusicPlayer();
    setupThemeToggle();
    setupPromoPopup();
    setupNewsletter();
    setupFAQ();
    setupSocialSharing();
    setupLiveChat();
    
    // Inisialisasi cart dari localStorage
    updateCart();
    
    // Setup smooth scrolling
    setupSmoothScroll();
    
    // Setup loading overlay
    setupLoading();
});

// ==================== KERANJANG BELANJA ====================
let cart = JSON.parse(localStorage.getItem('cart')) || [];

function setupCartSystem() {
    const cartIcon = document.getElementById('cart-icon');
    const cartModal = document.getElementById('cart-modal');
    const closeCart = document.getElementById('close-cart');
    const clearCartBtn = document.getElementById('clear-cart-btn');
    const checkoutBtn = document.getElementById('checkout-btn');
    const addToCartButtons = document.querySelectorAll('.add-to-cart-btn');

    // Event listeners
    cartIcon.addEventListener('click', () => {
        cartModal.classList.toggle('active');
    });

    closeCart.addEventListener('click', () => {
        cartModal.classList.remove('active');
    });

    clearCartBtn.addEventListener('click', () => {
        if (cart.length > 0) {
            if (confirm('Yakin ingin mengosongkan keranjang?')) {
                cart = [];
                updateCart();
                showNotification('Berhasil', 'Keranjang telah dikosongkan');
            }
        }
    });

    checkoutBtn.addEventListener('click', () => {
        if (cart.length === 0) {
            showNotification('Peringatan', 'Keranjang belanja kosong');
            return;
        }
        
        let total = cart.reduce((sum, item) => sum + item.price, 0);
        let message = `Halo, saya ingin membeli produk berikut:\n\n`;
        
        cart.forEach(item => {
            message += `- ${item.name}: Rp ${item.price.toLocaleString()}\n`;
        });
        
        message += `\nTotal: Rp ${total.toLocaleString()}\n\nSilakan konfirmasi ketersediaan produk.`;
        
        // Encode message untuk URL
        let encodedMessage = encodeURIComponent(message);
        
        // Redirect ke WhatsApp dengan pesan order
        window.open(`https://wa.me/6288269905296?text=${encodedMessage}`, '_blank');
        
        // Simpan order ke localStorage
        localStorage.setItem('lastOrder', JSON.stringify({
            items: cart,
            total: total,
            date: new Date().toISOString()
        }));
        
        // Kosongkan keranjang setelah order
        cart = [];
        updateCart();
        cartModal.classList.remove('active');
        
        showNotification('Berhasil', 'Order telah dikirim via WhatsApp');
    });

    // Setup add to cart buttons dengan animasi
    addToCartButtons.forEach(button => {
        button.addEventListener('click', function(e) {
            const product = this.dataset.product;
            const price = parseInt(this.dataset.price);
            const image = this.dataset.image;
            addToCartWithAnimation(product, price, image, this);
        });
    });
}

function updateCart() {
    const cartCount = document.getElementById('cart-count');
    const cartItems = document.getElementById('cart-items');
    const cartTotalPrice = document.getElementById('cart-total-price');
    
    // Update jumlah item
    cartCount.textContent = cart.length;
    
    // Update tampilan item
    cartItems.innerHTML = '';
    
    if (cart.length === 0) {
        cartItems.innerHTML = `
            <div class="empty-cart">
                <i class="fas fa-shopping-cart"></i>
                <p>Keranjang belanja kosong</p>
            </div>
        `;
        cartTotalPrice.textContent = 'Rp 0';
    } else {
        let total = 0;
        cart.forEach((item, index) => {
            total += item.price;
            cartItems.innerHTML += `
                <div class="cart-item">
                    <img src="${item.image}" alt="${item.name}" onerror="this.src='https://via.placeholder.com/60x60/333/fff?text=Produk'">
                    <div class="cart-item-details">
                        <div class="cart-item-title">${item.name}</div>
                        <div class="cart-item-price">Rp ${item.price.toLocaleString()}</div>
                    </div>
                    <button class="remove-item" data-index="${index}">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
            `;
        });
        cartTotalPrice.textContent = `Rp ${total.toLocaleString()}`;
        
        // Tambah event listener untuk tombol hapus
        document.querySelectorAll('.remove-item').forEach(button => {
            button.addEventListener('click', function() {
                const index = parseInt(this.dataset.index);
                removeFromCart(index);
            });
        });
    }
    
    // Simpan ke localStorage
    localStorage.setItem('cart', JSON.stringify(cart));
}

function removeFromCart(index) {
    const removedItem = cart[index];
    cart.splice(index, 1);
    updateCart();
    showNotification('Dihapus', `${removedItem.name} telah dihapus dari keranjang`);
}

// ==================== ANIMATED ADD TO CART ====================
function addToCartWithAnimation(productName, price, image, buttonElement) {
    // Simpan posisi tombol
    const buttonRect = buttonElement.getBoundingClientRect();
    const buttonX = buttonRect.left + buttonRect.width / 2;
    const buttonY = buttonRect.top + buttonRect.height / 2;
    
    // Dapatkan posisi keranjang
    const cartRect = document.getElementById('cart-icon').getBoundingClientRect();
    const cartX = cartRect.left + cartRect.width / 2;
    const cartY = cartRect.top + cartRect.height / 2;
    
    // Hitung jarak dan arah
    const deltaX = cartX - buttonX;
    const deltaY = cartY - buttonY;
    
    // Buat elemen animasi
    const animationElement = document.createElement('div');
    animationElement.className = 'cart-animation';
    animationElement.innerHTML = `<img src="${image}" alt="${productName}">`;
    
    // Set posisi awal
    animationElement.style.position = 'fixed';
    animationElement.style.left = `${buttonX - 25}px`;
    animationElement.style.top = `${buttonY - 25}px`;
    
    // Set variabel CSS untuk animasi
    animationElement.style.setProperty('--translate-x', `${deltaX * 0.3}px`);
    animationElement.style.setProperty('--translate-y', `${deltaY * 0.3 - 50}px`);
    animationElement.style.setProperty('--target-x', `${deltaX}px`);
    animationElement.style.setProperty('--target-y', `${deltaY}px`);
    
    // Tambahkan ke body
    document.body.appendChild(animationElement);
    
    // Buat efek burst
    createBurstEffect(buttonX, buttonY);
    
    // Tambahkan ke keranjang setelah delay
    setTimeout(() => {
        // Tambah produk ke cart
        cart.push({
            name: productName,
            price: price,
            image: image
        });
        
        // Update cart
        updateCart();
        
        // Efek pulse pada icon cart
        createCartPulse();
        
        // Efek pop pada counter
        const cartCount = document.getElementById('cart-count');
        cartCount.classList.add('cart-counter-pop');
        setTimeout(() => {
            cartCount.classList.remove('cart-counter-pop');
        }, 300);
        
        // Tampilkan notifikasi
        showNotification('Berhasil!', `${productName} telah ditambahkan ke keranjang`);
        
        // Hapus elemen animasi
        setTimeout(() => {
            if (animationElement.parentNode) {
                animationElement.parentNode.removeChild(animationElement);
            }
        }, 800);
        
    }, 400);
    
    // Tampilkan keranjang otomatis setelah 1 detik
    setTimeout(() => {
        document.getElementById('cart-modal').classList.add('active');
    }, 1000);
}

function createBurstEffect(x, y) {
    const colors = ['#00a8ff', '#ffc107', '#25D366', '#ff4757'];
    
    for (let i = 0; i < 8; i++) {
        const burst = document.createElement('div');
        burst.className = 'cart-burst';
        
        // Warna acak
        const color = colors[Math.floor(Math.random() * colors.length)];
        burst.style.background = color;
        
        // Posisi awal
        burst.style.left = `${x - 10}px`;
        burst.style.top = `${y - 10}px`;
        
        // Arah acak
        const angle = (i / 8) * Math.PI * 2;
        const distance = 30 + Math.random() * 30;
        const tx = Math.cos(angle) * distance;
        const ty = Math.sin(angle) * distance;
        
        burst.style.setProperty('--tx', `${tx}px`);
        burst.style.setProperty('--ty', `${ty}px`);
        
        // Animasi
        burst.style.animation = `burst 0.5s ease-out forwards`;
        
        document.body.appendChild(burst);
        
        // Hapus setelah animasi selesai
        setTimeout(() => {
            if (burst.parentNode) {
                burst.parentNode.removeChild(burst);
            }
        }, 500);
    }
}

function createCartPulse() {
    const pulse = document.createElement('div');
    pulse.className = 'cart-pulse';
    
    const cartRect = document.getElementById('cart-icon').getBoundingClientRect();
    pulse.style.left = `${cartRect.left + cartRect.width / 2 - 25}px`;
    pulse.style.top = `${cartRect.top + cartRect.height / 2 - 25}px`;
    
    document.body.appendChild(pulse);
    
    // Hapus setelah animasi selesai
    setTimeout(() => {
        if (pulse.parentNode) {
            pulse.parentNode.removeChild(pulse);
        }
    }, 500);
}

// ==================== PRODUCT ZOOM ====================
function setupProductZoom() {
    const productImages = document.querySelectorAll('.product-image');
    const zoomModal = document.getElementById('zoom-modal');
    const zoomModalImage = document.getElementById('zoom-modal-image');
    const closeZoom = document.getElementById('close-zoom');
    
    // Fungsi untuk detect device type
    function isTouchDevice() {
        return 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    }
    
    if (isTouchDevice()) {
        // Mobile/touch device: tap to open modal
        productImages.forEach(img => {
            img.addEventListener('click', function(e) {
                e.preventDefault();
                zoomModalImage.src = this.src;
                zoomModal.classList.add('active');
                document.body.style.overflow = 'hidden';
            });
            
            // Hapus hover effects pada mobile
            const container = img.closest('.product-image-container');
            if (container) {
                const zoomIndicator = container.querySelector('.zoom-indicator');
                if (zoomIndicator) {
                    zoomIndicator.style.display = 'none';
                }
            }
        });
        
        // Close modal
        closeZoom.addEventListener('click', function() {
            zoomModal.classList.remove('active');
            document.body.style.overflow = 'auto';
        });
        
        // Close modal on background click
        zoomModal.addEventListener('click', function(e) {
            if (e.target === this) {
                zoomModal.classList.remove('active');
                document.body.style.overflow = 'auto';
            }
        });
        
    } else {
        // Desktop: hover zoom dengan lens
        productImages.forEach(img => {
            const container = img.closest('.product-image-container');
            const lens = container.querySelector('.zoom-lens');
            
            // Show lens on mouse enter
            container.addEventListener('mouseenter', function() {
                lens.style.display = 'block';
            });
            
            // Hide lens on mouse leave
            container.addEventListener('mouseleave', function() {
                lens.style.display = 'none';
                img.classList.remove('zoomed');
            });
            
            // Zoom on click
            img.addEventListener('click', function(e) {
                e.preventDefault();
                if (img.classList.contains('zoomed')) {
                    img.classList.remove('zoomed');
                } else {
                    img.classList.add('zoomed');
                }
            });
            
            // Move lens with mouse
            container.addEventListener('mousemove', function(e) {
                if (!img.classList.contains('zoomed')) return;
                
                const containerRect = this.getBoundingClientRect();
                const x = e.clientX - containerRect.left;
                const y = e.clientY - containerRect.top;
                
                // Calculate lens position (center lens on cursor)
                const lensSize = 100;
                let lensX = x - lensSize / 2;
                let lensY = y - lensSize / 2;
                
                // Boundary checks
                lensX = Math.max(0, Math.min(lensX, containerRect.width - lensSize));
                lensY = Math.max(0, Math.min(lensY, containerRect.height - lensSize));
                
                // Move lens
                lens.style.left = `${lensX}px`;
                lens.style.top = `${lensY}px`;
                lens.style.width = `${lensSize}px`;
                lens.style.height = `${lensSize}px`;
                
                // Calculate image movement for zoom effect
                const imgX = (x / containerRect.width) * 100;
                const imgY = (y / containerRect.height) * 100;
                img.style.transformOrigin = `${imgX}% ${imgY}%`;
            });
        });
    }
    
    // Close modal with Escape key
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && zoomModal.classList.contains('active')) {
            zoomModal.classList.remove('active');
            document.body.style.overflow = 'auto';
        }
    });
}

// ==================== NOTIFICATION TOAST ====================
function showNotification(title, message) {
    const notificationToast = document.getElementById('notification-toast');
    const toastTitle = document.getElementById('toast-title');
    const toastMessage = document.getElementById('toast-message');
    
    toastTitle.textContent = title;
    toastMessage.textContent = message;
    notificationToast.classList.add('show');
    
    setTimeout(() => {
        notificationToast.classList.remove('show');
    }, 3000);
}

// Setup close toast button
document.getElementById('close-toast')?.addEventListener('click', () => {
    document.getElementById('notification-toast').classList.remove('show');
});

// ==================== DARK/LIGHT MODE ====================
function setupThemeToggle() {
    const themeToggle = document.getElementById('theme-toggle');
    const themeIcon = themeToggle.querySelector('i');

    // Cek preferensi tema
    const currentTheme = localStorage.getItem('theme') || 'dark';
    if (currentTheme === 'light') {
        document.body.classList.add('light-mode');
        themeIcon.className = 'fas fa-sun';
    }

    themeToggle.addEventListener('click', () => {
        document.body.classList.toggle('light-mode');
        
        if (document.body.classList.contains('light-mode')) {
            themeIcon.className = 'fas fa-sun';
            localStorage.setItem('theme', 'light');
            showNotification('Tema Diubah', 'Mode terang diaktifkan');
        } else {
            themeIcon.className = 'fas fa-moon';
            localStorage.setItem('theme', 'dark');
            showNotification('Tema Diubah', 'Mode gelap diaktifkan');
        }
    });
}

// ==================== POPUP PROMO ====================
function setupPromoPopup() {
    const promoPopup = document.getElementById('promo-popup');
    const closePopup = document.getElementById('close-popup');
    const claimPromo = document.getElementById('claim-promo');
    const hoursElement = document.getElementById('hours');
    const minutesElement = document.getElementById('minutes');
    const secondsElement = document.getElementById('seconds');

    // Timer promo (24 jam)
    function updatePromoTimer() {
        const now = new Date();
        const endTime = new Date(now.getTime() + 24 * 60 * 60 * 1000); // 24 jam dari sekarang
        
        function update() {
            const now = new Date();
            const diff = endTime - now;
            
            if (diff <= 0) {
                clearInterval(timerInterval);
                promoPopup.style.display = 'none';
                return;
            }
            
            const hours = Math.floor(diff / (1000 * 60 * 60));
            const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
            const seconds = Math.floor((diff % (1000 * 60)) / 1000);
            
            hoursElement.textContent = hours.toString().padStart(2, '0');
            minutesElement.textContent = minutes.toString().padStart(2, '0');
            secondsElement.textContent = seconds.toString().padStart(2, '0');
        }
        
        update();
        const timerInterval = setInterval(update, 1000);
    }

    // Tampilkan popup promo setelah 3 detik
    setTimeout(() => {
        if (!localStorage.getItem('promoShown')) {
            promoPopup.classList.add('active');
            updatePromoTimer();
        }
    }, 3000);

    closePopup.addEventListener('click', () => {
        promoPopup.classList.remove('active');
        localStorage.setItem('promoShown', 'true');
    });

    claimPromo.addEventListener('click', () => {
        promoPopup.classList.remove('active');
        localStorage.setItem('promoShown', 'true');
        showNotification('Promo Diklaim!', 'Diskon 20% akan diterapkan pada checkout');
        
        // Simpan promo di localStorage
        localStorage.setItem('activePromo', 'DISKON20');
    });
}

// ==================== NEWSLETTER ====================
function setupNewsletter() {
    const newsletterPopup = document.getElementById('newsletter-popup');
    const closeNewsletter = document.getElementById('close-newsletter');
    const subscribeBtn = document.getElementById('subscribe-btn');
    const newsletterEmail = document.getElementById('newsletter-email');

    // Tampilkan newsletter setelah 10 detik
    setTimeout(() => {
        if (!localStorage.getItem('newsletterShown')) {
            newsletterPopup.classList.add('active');
        }
    }, 10000);

    closeNewsletter.addEventListener('click', () => {
        newsletterPopup.classList.remove('active');
        localStorage.setItem('newsletterShown', 'true');
    });

    subscribeBtn.addEventListener('click', () => {
        const email = newsletterEmail.value.trim();
        
        if (!email || !email.includes('@')) {
            showNotification('Error', 'Masukkan email yang valid');
            return;
        }
        
        newsletterPopup.classList.remove('active');
        localStorage.setItem('newsletterShown', 'true');
        localStorage.setItem('subscribedEmail', email);
        showNotification('Berlangganan Berhasil!', 'Terima kasih telah berlangganan newsletter kami');
        
        // Reset form
        newsletterEmail.value = '';
    });
}

// ==================== FAQ ====================
function setupFAQ() {
    const faqItems = document.querySelectorAll('.faq-item');

    faqItems.forEach(item => {
        const question = item.querySelector('.faq-question');
        const toggle = item.querySelector('.faq-toggle');
        
        question.addEventListener('click', () => {
            item.classList.toggle('active');
        });
        
        toggle.addEventListener('click', (e) => {
            e.stopPropagation();
            item.classList.toggle('active');
        });
    });
}

// ==================== SOCIAL SHARING ====================
function setupSocialSharing() {
    const shareWhatsApp = document.getElementById('share-whatsapp');
    const shareTelegram = document.getElementById('share-telegram');
    const shareFacebook = document.getElementById('share-facebook');
    const shareTwitter = document.getElementById('share-twitter');

    const shareUrl = encodeURIComponent(window.location.href);
    const shareText = encodeURIComponent('Lihat produk dan jasa digital terbaik di B For? Bintang!');

    shareWhatsApp.href = `https://wa.me/?text=${shareText}%20${shareUrl}`;
    shareTelegram.href = `https://t.me/share/url?url=${shareUrl}&text=${shareText}`;
    shareFacebook.href = `https://www.facebook.com/sharer/sharer.php?u=${shareUrl}`;
    shareTwitter.href = `https://twitter.com/intent/tweet?url=${shareUrl}&text=${shareText}`;
}

// ==================== LIVE CHAT ====================
function setupLiveChat() {
    const liveChatBtn = document.getElementById('live-chat-btn');
    const chatNotification = document.getElementById('chat-notification');

    liveChatBtn.addEventListener('click', () => {
        const message = encodeURIComponent('Halo, saya ingin bertanya tentang produk yang dijual');
        window.open(`https://wa.me/6288269905296?text=${message}`, '_blank');
        chatNotification.style.display = 'none';
    });
}

// ==================== MUSIC PLAYER ====================
function setupMusicPlayer() {
    let isMusicPlaying = false;
    const audio = document.getElementById('bg-music');
    const musicToggle = document.getElementById('music-toggle');
    const musicIcon = musicToggle.querySelector('i');
    const volumeSlider = document.getElementById('volume-slider');
    const musicToast = document.getElementById('music-toast');
    const musicToastMessage = document.getElementById('music-toast-message');

    function showMusicToast(message) {
        musicToastMessage.textContent = message;
        musicToast.classList.add('show');
        setTimeout(() => {
            musicToast.classList.remove('show');
        }, 3000);
    }

    function updateMusicButton() {
        if (isMusicPlaying) {
            musicIcon.className = 'fas fa-volume-up';
            musicToggle.title = 'Matikan Musik';
        } else {
            musicIcon.className = 'fas fa-volume-mute';
            musicToggle.title = 'Nyalakan Musik';
        }
        localStorage.setItem('musicPlaying', isMusicPlaying);
    }

    function toggleMusic() {
        isMusicPlaying = !isMusicPlaying;
        
        if (isMusicPlaying) {
            const playPromise = audio.play();
            
            if (playPromise !== undefined) {
                playPromise.then(() => {
                    showMusicToast('Musik dihidupkan');
                }).catch(error => {
                    console.log("Autoplay diblokir:", error);
                    isMusicPlaying = false;
                    updateMusicButton();
                    showMusicToast('Klik tombol lagi untuk memutar musik');
                    
                    musicToggle.removeEventListener('click', toggleMusic);
                    musicToggle.addEventListener('click', function() {
                        audio.play().then(() => {
                            isMusicPlaying = true;
                            updateMusicButton();
                            showMusicToast('Musik dihidupkan');
                        }).catch(e => {
                            showMusicToast('Gagal memutar musik');
                        });
                    });
                });
            }
        } else {
            audio.pause();
            showMusicToast('Musik dimatikan');
        }
        
        updateMusicButton();
    }

    // Setup musik player
    audio.volume = volumeSlider.value;
    
    // Cek status musik dari localStorage
    isMusicPlaying = localStorage.getItem('musicPlaying') === 'true';
    
    // Atur status awal musik
    if (isMusicPlaying) {
        const playPromise = audio.play();
        if (playPromise !== undefined) {
            playPromise.catch(() => {
                isMusicPlaying = false;
                updateMusicButton();
            });
        }
    }
    
    // Update tombol
    updateMusicButton();
    
    // Event listener untuk toggle musik
    musicToggle.addEventListener('click', toggleMusic);
    
    // Event listener untuk volume slider
    volumeSlider.addEventListener('input', function() {
        audio.volume = this.value;
        localStorage.setItem('musicVolume', this.value);
    });
    
    // Load volume dari localStorage
    const savedVolume = localStorage.getItem('musicVolume');
    if (savedVolume !== null) {
        audio.volume = savedVolume;
        volumeSlider.value = savedVolume;
    }
    
    audio.addEventListener('error', function(e) {
        console.error("Error loading audio:", e);
        showMusicToast('Gagal memuat musik');
    });
}

// ==================== SMOOTH SCROLL ====================
function setupSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            if(this.getAttribute('href') !== '#') {
                e.preventDefault();
                const targetId = this.getAttribute('href');
                if(targetId === '#') return;
                
                const targetElement = document.querySelector(targetId);
                if(targetElement) {
                    window.scrollTo({
                        top: targetElement.offsetTop - 80,
                        behavior: 'smooth'
                    });
                }
            }
        });
    });
}

// ==================== LOADING OVERLAY ====================
function setupLoading() {
    const loadingOverlay = document.getElementById('loading-overlay');
    
    // Tampilkan loading saat halaman dimuat
    window.addEventListener('load', () => {
        setTimeout(() => {
            loadingOverlay.classList.remove('active');
        }, 1000);
    });
}

// ==================== DOWNLOAD INVOICE ====================
document.getElementById('download-invoice')?.addEventListener('click', (e) => {
    e.preventDefault();
    showNotification('Info', 'Fitur download invoice akan segera tersedia');
});

// ==================== ERROR HANDLING ====================
window.addEventListener('error', function(e) {
    console.error('JavaScript Error:', e.error);
    // Bisa tambahkan error tracking di sini
});

// ==================== OFFLINE SUPPORT ====================
window.addEventListener('offline', function() {
    showNotification('Offline', 'Anda sedang offline. Beberapa fitur mungkin tidak berfungsi.');
});

window.addEventListener('online', function() {
    showNotification('Online', 'Koneksi internet telah pulih.');
});

// ==================== SERVICE WORKER (OPTIONAL) ====================
if ('serviceWorker' in navigator) {
    window.addEventListener('load', function() {
        navigator.serviceWorker.register('/service-worker.js')
            .then(function(registration) {
                console.log('ServiceWorker registration successful');
            })
            .catch(function(err) {
                console.log('ServiceWorker registration failed: ', err);
            });
    });
  }
