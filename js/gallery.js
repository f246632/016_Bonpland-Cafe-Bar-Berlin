// ===================================
// Gallery & Lightbox Functionality
// ===================================

document.addEventListener('DOMContentLoaded', function() {

    const galleryItems = document.querySelectorAll('.gallery-item');
    const lightbox = document.getElementById('lightbox');
    const lightboxImage = document.getElementById('lightboxImage');
    const lightboxCaption = document.getElementById('lightboxCaption');
    const closeBtn = document.querySelector('.lightbox-close');
    const prevBtn = document.querySelector('.lightbox-prev');
    const nextBtn = document.querySelector('.lightbox-next');

    let currentIndex = 0;
    const images = Array.from(galleryItems).map(item => ({
        src: item.querySelector('img').src,
        alt: item.querySelector('img').alt
    }));

    // ===================================
    // Open Lightbox
    // ===================================
    galleryItems.forEach((item, index) => {
        item.addEventListener('click', function() {
            currentIndex = index;
            openLightbox();
        });

        // Keyboard accessibility
        item.setAttribute('tabindex', '0');
        item.addEventListener('keydown', function(e) {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                currentIndex = index;
                openLightbox();
            }
        });
    });

    function openLightbox() {
        lightbox.classList.add('active');
        document.body.style.overflow = 'hidden';
        showImage(currentIndex);

        // Focus trap
        closeBtn.focus();
    }

    // ===================================
    // Close Lightbox
    // ===================================
    function closeLightbox() {
        lightbox.classList.remove('active');
        document.body.style.overflow = '';

        // Return focus to the gallery item
        if (galleryItems[currentIndex]) {
            galleryItems[currentIndex].focus();
        }
    }

    closeBtn.addEventListener('click', closeLightbox);

    // Close on background click
    lightbox.addEventListener('click', function(e) {
        if (e.target === lightbox) {
            closeLightbox();
        }
    });

    // ===================================
    // Show Image
    // ===================================
    function showImage(index) {
        if (index < 0) {
            currentIndex = images.length - 1;
        } else if (index >= images.length) {
            currentIndex = 0;
        } else {
            currentIndex = index;
        }

        const image = images[currentIndex];
        lightboxImage.src = image.src;
        lightboxImage.alt = image.alt;
        lightboxCaption.textContent = image.alt;

        // Preload adjacent images for smooth navigation
        preloadImage(currentIndex - 1);
        preloadImage(currentIndex + 1);
    }

    // ===================================
    // Navigation
    // ===================================
    prevBtn.addEventListener('click', function(e) {
        e.stopPropagation();
        showImage(currentIndex - 1);
    });

    nextBtn.addEventListener('click', function(e) {
        e.stopPropagation();
        showImage(currentIndex + 1);
    });

    // ===================================
    // Keyboard Navigation
    // ===================================
    document.addEventListener('keydown', function(e) {
        if (!lightbox.classList.contains('active')) return;

        switch(e.key) {
            case 'Escape':
                closeLightbox();
                break;
            case 'ArrowLeft':
                showImage(currentIndex - 1);
                break;
            case 'ArrowRight':
                showImage(currentIndex + 1);
                break;
        }
    });

    // ===================================
    // Touch/Swipe Support
    // ===================================
    let touchStartX = 0;
    let touchEndX = 0;

    lightbox.addEventListener('touchstart', function(e) {
        touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    lightbox.addEventListener('touchend', function(e) {
        touchEndX = e.changedTouches[0].screenX;
        handleSwipe();
    }, { passive: true });

    function handleSwipe() {
        const swipeThreshold = 50;
        const diff = touchStartX - touchEndX;

        if (Math.abs(diff) > swipeThreshold) {
            if (diff > 0) {
                // Swipe left - next image
                showImage(currentIndex + 1);
            } else {
                // Swipe right - previous image
                showImage(currentIndex - 1);
            }
        }
    }

    // ===================================
    // Preload Images
    // ===================================
    function preloadImage(index) {
        if (index < 0 || index >= images.length) return;

        const img = new Image();
        img.src = images[index].src;
    }

    // Preload first few images on page load
    window.addEventListener('load', function() {
        for (let i = 0; i < Math.min(3, images.length); i++) {
            preloadImage(i);
        }
    });

    // ===================================
    // Gallery Grid Animation
    // ===================================
    const galleryObserver = new IntersectionObserver(function(entries) {
        entries.forEach((entry, index) => {
            if (entry.isIntersecting) {
                setTimeout(() => {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'scale(1)';
                }, index * 100);
                galleryObserver.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    });

    galleryItems.forEach(item => {
        item.style.opacity = '0';
        item.style.transform = 'scale(0.8)';
        item.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
        galleryObserver.observe(item);
    });

    // ===================================
    // Zoom Effect on Image Load
    // ===================================
    lightboxImage.addEventListener('load', function() {
        this.style.animation = 'zoomIn 0.3s ease';
    });

    // ===================================
    // Double-tap to zoom (mobile)
    // ===================================
    let lastTap = 0;
    let isZoomed = false;

    lightboxImage.addEventListener('touchend', function(e) {
        const currentTime = new Date().getTime();
        const tapLength = currentTime - lastTap;

        if (tapLength < 300 && tapLength > 0) {
            // Double tap detected
            if (isZoomed) {
                this.style.transform = 'scale(1)';
                isZoomed = false;
            } else {
                this.style.transform = 'scale(2)';
                isZoomed = true;
            }
            e.preventDefault();
        }

        lastTap = currentTime;
    });

    // Reset zoom when changing images
    function resetZoom() {
        lightboxImage.style.transform = 'scale(1)';
        isZoomed = false;
    }

    prevBtn.addEventListener('click', resetZoom);
    nextBtn.addEventListener('click', resetZoom);

    // ===================================
    // Image Counter (Optional)
    // ===================================
    function updateCounter() {
        const counter = `${currentIndex + 1} / ${images.length}`;
        lightboxCaption.textContent = `${images[currentIndex].alt} (${counter})`;
    }

    // Update showImage to include counter
    const originalShowImage = showImage;
    showImage = function(index) {
        originalShowImage(index);
        updateCounter();
    };

    // ===================================
    // Loading Indicator
    // ===================================
    lightboxImage.addEventListener('loadstart', function() {
        this.style.opacity = '0.5';
    });

    lightboxImage.addEventListener('load', function() {
        this.style.opacity = '1';
    });

    // ===================================
    // Error Handling
    // ===================================
    lightboxImage.addEventListener('error', function() {
        console.error('Failed to load image:', this.src);
        lightboxCaption.textContent = 'Fehler beim Laden des Bildes';
        this.alt = 'Bild konnte nicht geladen werden';
    });

    // ===================================
    // Accessibility: ARIA Labels
    // ===================================
    lightbox.setAttribute('role', 'dialog');
    lightbox.setAttribute('aria-modal', 'true');
    lightbox.setAttribute('aria-label', 'Bildergalerie Lightbox');

    closeBtn.setAttribute('aria-label', 'Lightbox schließen');
    prevBtn.setAttribute('aria-label', 'Vorheriges Bild');
    nextBtn.setAttribute('aria-label', 'Nächstes Bild');

    galleryItems.forEach((item, index) => {
        item.setAttribute('role', 'button');
        item.setAttribute('aria-label', `Bild ${index + 1} von ${images.length} öffnen`);
    });

});
