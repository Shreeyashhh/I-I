document.addEventListener('DOMContentLoaded', () => {

  /* ==========================================
     1. Custom Cursor Trail (Desktop only)
     ========================================== */
  const cursor = document.querySelector('.custom-cursor');
  const cursorDot = document.querySelector('.custom-cursor-dot');
  
  if (window.innerWidth > 1024) {
    document.addEventListener('mousemove', (e) => {
      cursor.style.left = e.clientX + 'px';
      cursor.style.top = e.clientY + 'px';
      cursorDot.style.left = e.clientX + 'px';
      cursorDot.style.top = e.clientY + 'px';
    });

    // Expand cursor on hover
    const hoverElements = document.querySelectorAll('a, button, .size-option, .gallery-item, input, label');
    hoverElements.forEach(el => {
      el.addEventListener('mouseenter', () => {
        cursor.style.transform = 'translate(-50%, -50%) scale(1.5)';
        cursor.style.backgroundColor = 'rgba(255, 42, 133, 0.1)';
        cursor.style.borderColor = 'var(--neon-pink)';
      });
      el.addEventListener('mouseleave', () => {
        cursor.style.transform = 'translate(-50%, -50%) scale(1)';
        cursor.style.backgroundColor = 'transparent';
        cursor.style.borderColor = 'var(--border-dark)';
      });
    });
  }

  /* ==========================================
     2. Interactive Ink Splatters on Tap/Click
     ========================================== */
  const splatterContainer = document.getElementById('splatter-container');
  const colors = [
    'var(--neon-pink)',
    'var(--neon-yellow)',
    'var(--neon-cyan)',
    'var(--electric-blue)',
    'var(--lime-green)'
  ];

  document.addEventListener('click', (e) => {
    // Prevent splatters when clicking inputs or buttons so it doesn't disturb usage
    if (e.target.closest('input') || e.target.closest('button') || e.target.closest('a') || e.target.closest('.size-option')) {
      return;
    }

    createSplatter(e.clientX, e.clientY);
  });

  function createSplatter(x, y) {
    const splatter = document.createElement('div');
    splatter.classList.add('ink-splatter');
    
    // Random size between 30px and 60px
    const size = Math.floor(Math.random() * 30) + 30;
    splatter.style.width = size + 'px';
    splatter.style.height = size + 'px';
    
    // Place at click location
    splatter.style.left = x + 'px';
    splatter.style.top = y + 'px';
    
    // Choose random colorful ink
    const randomColor = colors[Math.floor(Math.random() * colors.length)];
    splatter.style.backgroundColor = randomColor;
    
    // Random border radius shape for cartoon organic look
    const r1 = Math.floor(Math.random() * 30) + 30;
    const r2 = Math.floor(Math.random() * 30) + 30;
    const r3 = Math.floor(Math.random() * 30) + 30;
    const r4 = Math.floor(Math.random() * 30) + 30;
    splatter.style.borderRadius = `${r1}% ${100-r1}% ${r2}% ${100-r2}% / ${r3}% ${r4}% ${100-r4}% ${100-r3}%`;

    splatterContainer.appendChild(splatter);
    
    // Cleanup after animation completes
    setTimeout(() => {
      splatter.remove();
    }, 600);
  }

  /* ==========================================
     3. Mobile Navigation Menu Toggle
     ========================================== */
  const menuBtn = document.querySelector('.mobile-menu-btn');
  const mobileNav = document.querySelector('.mobile-nav');
  const menuLines = document.querySelectorAll('.menu-line');

  menuBtn.addEventListener('click', () => {
    mobileNav.classList.toggle('open');
    
    // Hamburger animation
    if (mobileNav.classList.contains('open')) {
      menuLines[0].style.transform = 'rotate(45deg) translate(6px, 6px)';
      menuLines[1].style.opacity = '0';
      menuLines[2].style.transform = 'rotate(-45deg) translate(8px, -8px)';
    } else {
      menuLines[0].style.transform = 'none';
      menuLines[1].style.opacity = '1';
      menuLines[2].style.transform = 'none';
    }
  });

  // Close menu when link is clicked
  const mobileLinks = document.querySelectorAll('.mobile-link, .mobile-cta');
  mobileLinks.forEach(link => {
    link.addEventListener('click', () => {
      mobileNav.classList.remove('open');
      menuLines[0].style.transform = 'none';
      menuLines[1].style.opacity = '1';
      menuLines[2].style.transform = 'none';
    });
  });

  /* ==========================================
     4. Scroll Reveal Animations (Bouncy effect)
     ========================================== */
  const revealElements = document.querySelectorAll('.reveal');
  
  const revealOnScroll = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('active');
        // Unobserve after showing
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.15,
    rootMargin: '0px 0px -50px 0px'
  });

  revealElements.forEach(el => {
    revealOnScroll.observe(el);
  });

  /* ==========================================
     5. Portfolio / Gallery Filters
     ========================================== */
  const filterBtns = document.querySelectorAll('.filter-btn');
  const galleryItems = document.querySelectorAll('.gallery-item');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      // Toggle active button class
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      
      const filterValue = btn.getAttribute('data-filter');
      
      galleryItems.forEach(item => {
        const itemCategories = item.getAttribute('data-category').split(' ');
        
        if (filterValue === 'all' || itemCategories.includes(filterValue)) {
          item.classList.remove('hidden');
          setTimeout(() => {
            item.style.opacity = '1';
            item.style.transform = 'scale(1)';
          }, 50);
        } else {
          item.style.opacity = '0';
          item.style.transform = 'scale(0.8)';
          setTimeout(() => {
            item.classList.add('hidden');
          }, 300);
        }
      });
    });
  });

  /* ==========================================
     6. Fullscreen Lightbox Modal
     ========================================== */
  const lightbox = document.querySelector('.lightbox-modal');
  const lightboxImg = document.querySelector('.lightbox-img');
  const lightboxClose = document.querySelector('.lightbox-close');
  const lightboxPrev = document.querySelector('.lightbox-prev');
  const lightboxNext = document.querySelector('.lightbox-next');
  const lightboxTitle = document.querySelector('.lightbox-title');
  const lightboxSize = document.querySelector('.lightbox-size');
  
  let currentImages = [];
  let currentIndex = 0;

  // Gather list of visible images
  function updateCurrentImageList() {
    currentImages = Array.from(galleryItems)
      .filter(item => !item.classList.contains('hidden'))
      .map(item => {
        const img = item.querySelector('img');
        const title = item.querySelector('.artwork-title').textContent;
        const size = item.querySelector('.artwork-tag').textContent;
        return {
          src: img.getAttribute('src'),
          alt: img.getAttribute('alt'),
          title: title,
          size: size
        };
      });
  }

  // Open lightbox
  galleryItems.forEach(item => {
    item.addEventListener('click', () => {
      updateCurrentImageList();
      const clickedSrc = item.querySelector('img').getAttribute('src');
      
      currentIndex = currentImages.findIndex(img => img.src === clickedSrc);
      if (currentIndex !== -1) {
        showLightboxImage(currentIndex);
        lightbox.classList.add('open');
        document.body.style.overflow = 'hidden'; // Stop scrolling
      }
    });
  });

  function showLightboxImage(index) {
    const data = currentImages[index];
    lightboxImg.setAttribute('src', data.src);
    lightboxImg.setAttribute('alt', data.alt);
    lightboxTitle.textContent = data.title;
    lightboxSize.textContent = data.size;
  }

  // Close lightbox
  function closeLightbox() {
    lightbox.classList.remove('open');
    document.body.style.overflow = '';
  }

  lightboxClose.addEventListener('click', closeLightbox);
  
  // Close on clicking outside content box
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) {
      closeLightbox();
    }
  });

  // Navigate lightbox
  lightboxPrev.addEventListener('click', (e) => {
    e.stopPropagation();
    currentIndex = (currentIndex === 0) ? currentImages.length - 1 : currentIndex - 1;
    showLightboxImage(currentIndex);
  });

  lightboxNext.addEventListener('click', (e) => {
    e.stopPropagation();
    currentIndex = (currentIndex === currentImages.length - 1) ? 0 : currentIndex + 1;
    showLightboxImage(currentIndex);
  });

  // Keyboard accessibility
  document.addEventListener('keydown', (e) => {
    if (!lightbox.classList.contains('open')) return;
    
    if (e.key === 'Escape') {
      closeLightbox();
    } else if (e.key === 'ArrowLeft') {
      lightboxPrev.click();
    } else if (e.key === 'ArrowRight') {
      lightboxNext.click();
    }
  });

  /* ==========================================
     7. Interactive Pricing Calculator
     ========================================== */
  const sizeOptions = document.querySelectorAll('.size-option');
  const inputTheme = document.getElementById('calc-theme');
  const inputCustomText = document.getElementById('calc-text');
  const styleRadios = document.getElementsByName('style');
  
  // Receipt nodes
  const receiptSizeLabel = document.getElementById('receipt-size-label');
  const receiptSizePrice = document.getElementById('receipt-size-price');
  const receiptThemeVal = document.getElementById('receipt-theme-val');
  const receiptTextVal = document.getElementById('receipt-text-val');
  const receiptStyleVal = document.getElementById('receipt-style-val');
  const receiptTotalPrice = document.getElementById('receipt-total-price');

  // Contact buttons
  const btnWhatsappUrvesh = document.getElementById('btn-whatsapp-urvesh');
  const btnWhatsappAnish = document.getElementById('btn-whatsapp-anish');

  let selectedSizeName = '6x6 Inches Canvas';
  let selectedBasePrice = 199;
  
  // Option selection
  sizeOptions.forEach(opt => {
    opt.addEventListener('click', () => {
      sizeOptions.forEach(o => o.classList.remove('active'));
      opt.classList.add('active');
      
      selectedSizeName = opt.getAttribute('data-size');
      selectedBasePrice = parseInt(opt.getAttribute('data-price'), 10);
      
      updateReceipt();
    });
  });

  // Input listeners
  inputTheme.addEventListener('input', updateReceipt);
  inputCustomText.addEventListener('input', updateReceipt);
  styleRadios.forEach(radio => {
    radio.addEventListener('change', updateReceipt);
  });

  function updateReceipt() {
    // 1. Size & Price
    receiptSizeLabel.textContent = selectedSizeName;
    receiptSizePrice.textContent = `₹${selectedBasePrice}`;
    
    // 2. Theme
    const themeText = inputTheme.value.trim();
    receiptThemeVal.textContent = themeText ? themeText : 'Custom Doodle';
    
    // 3. Custom Text
    const customText = inputCustomText.value.trim();
    receiptTextVal.textContent = customText ? `"${customText}"` : 'None';
    
    // 4. Style Mode
    let selectedStyle = 'Bright Cartoon Colors';
    for (const radio of styleRadios) {
      if (radio.checked) {
        selectedStyle = radio.value === 'colorful' ? 'Bright Cartoon Colors' : 'Black & White Ink';
      }
    }
    receiptStyleVal.textContent = selectedStyle;
    
    // 5. Total calculation (pricing starts at base price, customization is free!)
    receiptTotalPrice.textContent = `₹${selectedBasePrice}`;
  }

  // Generate and redirect WhatsApp Order Message
  function handleOrder(number, artistName) {
    const theme = inputTheme.value.trim() || 'Urvesh & Anish choice / Surprise me!';
    const text = inputCustomText.value.trim() || 'None';
    
    let style = 'Bright Cartoon Colors';
    for (const radio of styleRadios) {
      if (radio.checked) {
        style = radio.value === 'colorful' ? 'Bright Cartoon Colors 🌈' : 'Black & White Ink 🖤';
      }
    }

    // Prefilled text message layout
    const msg = `*INK & IMAGINATION CUSTOM DOODLE ORDER* 🎨✨\n` +
                `-----------------------------------------\n` +
                `Hello ${artistName}! I want to order a custom artwork.\n\n` +
                `📐 *Size:* ${selectedSizeName}\n` +
                `🎨 *Style:* ${style}\n` +
                `💡 *My Theme:* ${theme}\n` +
                `✏️ *Custom Text:* ${text}\n` +
                `💰 *Total Price:* ₹${selectedBasePrice}\n` +
                `-----------------------------------------\n` +
                `Please let me know the payment details and next steps! 🚀`;

    const encodedMsg = encodeURIComponent(msg);
    const whatsappUrl = `https://wa.me/${number}?text=${encodedMsg}`;
    
    window.open(whatsappUrl, '_blank');
  }

  btnWhatsappUrvesh.addEventListener('click', () => {
    handleOrder('917776846121', 'Urvesh');
  });

  btnWhatsappAnish.addEventListener('click', () => {
    handleOrder('919307473896', 'Anish');
  });

});
