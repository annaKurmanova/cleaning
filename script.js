(function () {
    'use strict';

    // ===== PRICING TABS =====
    var tabs = document.querySelectorAll('.pricing-tab');
    var panels = document.querySelectorAll('.pricing-panel');

    tabs.forEach(function (tab) {
        tab.addEventListener('click', function () {
            var target = this.getAttribute('data-tab');

            tabs.forEach(function (t) {
                t.classList.remove('active');
                t.setAttribute('aria-selected', 'false');
            });
            this.classList.add('active');
            this.setAttribute('aria-selected', 'true');

            panels.forEach(function (p) {
                p.classList.remove('active');
            });
            var panel = document.getElementById('panel-' + target);
            if (panel) panel.classList.add('active');
        });
    });

    // ===== BEFORE/AFTER SLIDER =====
    var beforeAfterWrappers = document.querySelectorAll('[data-before-after]');

    beforeAfterWrappers.forEach(function (wrapper) {
        var afterImg = wrapper.querySelector('.img-after');
        var handle = wrapper.querySelector('.slider-handle');
        var isDragging = false;

        function setPosition(x) {
            var rect = wrapper.getBoundingClientRect();
            var pos = (x - rect.left) / rect.width;
            pos = Math.max(0.05, Math.min(0.95, pos));
            afterImg.style.clipPath = 'inset(0 ' + ((1 - pos) * 100) + '% 0 0)';
            handle.style.left = (pos * 100) + '%';
        }

        function onStart(e) {
            isDragging = true;
            e.preventDefault();
        }

        function onMove(e) {
            if (!isDragging) return;
            var clientX = e.touches ? e.touches[0].clientX : e.clientX;
            setPosition(clientX);
        }

        function onEnd() {
            isDragging = false;
        }

        // Mouse events
        wrapper.addEventListener('mousedown', onStart);
        window.addEventListener('mousemove', onMove);
        window.addEventListener('mouseup', onEnd);

        // Touch events
        wrapper.addEventListener('touchstart', onStart, { passive: false });
        window.addEventListener('touchmove', onMove, { passive: false });
        window.addEventListener('touchend', onEnd);

        // Click to set position
        wrapper.addEventListener('click', function (e) {
            if (e.target === handle || handle.contains(e.target)) return;
            setPosition(e.clientX);
        });
    });

    // ===== REVIEWS CAROUSEL =====
    var track = document.getElementById('reviewsTrack');
    var prevBtn = document.getElementById('reviewsPrev');
    var nextBtn = document.getElementById('reviewsNext');
    var currentIndex = 0;
    var cards = track ? track.querySelectorAll('.review-card') : [];
    var cardCount = cards.length;

    function getVisibleCount() {
        if (window.innerWidth <= 480) return 1;
        if (window.innerWidth <= 768) return 2;
        if (window.innerWidth <= 1024) return 3;
        return 4;
    }

    function updateCarousel() {
        if (!track || cardCount === 0) return;
        var visible = getVisibleCount();
        var maxIndex = Math.max(0, cardCount - visible);
        if (currentIndex > maxIndex) currentIndex = maxIndex;
        if (currentIndex < 0) currentIndex = 0;

        var cardWidth = cards[0].offsetWidth;
        var gap = 24;
        var offset = -(cardWidth + gap) * currentIndex;
        track.style.transform = 'translateX(' + offset + 'px)';
    }

    if (prevBtn) {
        prevBtn.addEventListener('click', function () {
            currentIndex--;
            updateCarousel();
        });
    }
    if (nextBtn) {
        nextBtn.addEventListener('click', function () {
            currentIndex++;
            updateCarousel();
        });
    }

    window.addEventListener('resize', function () {
        updateCarousel();
    });

    updateCarousel();

    // ===== FORM VALIDATION =====
    var form = document.getElementById('bookingForm');
    if (form) {
        form.addEventListener('submit', function (e) {
            e.preventDefault();
            var isValid = true;
            var requiredFields = form.querySelectorAll('[required]');

            requiredFields.forEach(function (field) {
                field.style.borderColor = '';
                if (!field.value.trim()) {
                    field.style.borderColor = '#EF4444';
                    isValid = false;
                }
            });

            // Phone validation
            var phone = document.getElementById('phone');
            if (phone && phone.value.trim()) {
                var digits = phone.value.replace(/\D/g, '');
                if (digits.length < 10) {
                    phone.style.borderColor = '#EF4444';
                    isValid = false;
                }
            }

            if (isValid) {
                // Simulate form submission
                var submitBtn = form.querySelector('.form-submit');
                var originalText = submitBtn.textContent;
                submitBtn.textContent = 'Отправлено!';
                submitBtn.disabled = true;
                submitBtn.style.background = '#22C55E';
                submitBtn.style.borderColor = '#22C55E';

                setTimeout(function () {
                    submitBtn.textContent = originalText;
                    submitBtn.disabled = false;
                    submitBtn.style.background = '';
                    submitBtn.style.borderColor = '';
                    form.reset();
                }, 3000);
            }
        });

        // Reset border on input
        form.querySelectorAll('input, select').forEach(function (field) {
            field.addEventListener('input', function () {
                this.style.borderColor = '';
            });
        });
    }

    // ===== PHONE MASK (simple) =====
    var phoneInput = document.getElementById('phone');
    if (phoneInput) {
        phoneInput.addEventListener('input', function () {
            var value = this.value.replace(/\D/g, '');
            if (value.length > 0 && value[0] === '7') {
                value = value.substring(1);
            }
            if (value.length > 0 && value[0] === '9') {
                value = '7' + value;
            }
            var formatted = '+7';
            if (value.length > 1) {
                formatted += ' (' + value.substring(1, 4);
            }
            if (value.length > 4) {
                formatted += ') ' + value.substring(4, 7);
            }
            if (value.length > 7) {
                formatted += '-' + value.substring(7, 9);
            }
            if (value.length > 9) {
                formatted += '-' + value.substring(9, 11);
            }
            this.value = formatted;
        });
    }

    // ===== SMOOTH SCROLL FOR ANCHORS =====
    document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
        anchor.addEventListener('click', function (e) {
            var targetId = this.getAttribute('href');
            if (targetId === '#') return;
            var target = document.querySelector(targetId);
            if (target) {
                e.preventDefault();
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    });

    // ===== MOBILE MENU (с расчётом высоты для мобильных браузеров) =====
    var burger = document.getElementById('burgerBtn');
    var mainNav = document.getElementById('mainNav');
    var siteHeader = document.getElementById('siteHeader');

    function setMenuHeight() {
        if (!mainNav || window.innerWidth > 860) return;
        var headerHeight = siteHeader ? siteHeader.offsetHeight : 72;
        // Используем visualViewport для iOS, иначе innerHeight
        var vh = window.visualViewport ? window.visualViewport.height : window.innerHeight;
        mainNav.style.height = (vh - headerHeight) + 'px';
        mainNav.style.maxHeight = (vh - headerHeight) + 'px';
    }

    function closeMenu() {
        if (!burger || !mainNav) return;
        burger.classList.remove('active');
        mainNav.classList.remove('open');
        burger.setAttribute('aria-expanded', 'false');
        burger.setAttribute('aria-label', 'Открыть меню');
        document.body.classList.remove('menu-open');
    }

    function openMenu() {
        setMenuHeight();
        mainNav.classList.add('open');
        burger.classList.add('active');
        burger.setAttribute('aria-expanded', 'true');
        burger.setAttribute('aria-label', 'Закрыть меню');
        document.body.classList.add('menu-open');
    }

    if (burger && mainNav) {
        burger.addEventListener('click', function () {
            if (mainNav.classList.contains('open')) {
                closeMenu();
            } else {
                openMenu();
            }
        });

        // Закрытие по ссылкам
        mainNav.querySelectorAll('a').forEach(function (link) {
            link.addEventListener('click', closeMenu);
        });

        // Escape
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape') closeMenu();
        });

        // Ресайз — если ушли на десктоп, закрываем
        window.addEventListener('resize', function () {
            if (window.innerWidth > 860) {
                closeMenu();
            } else if (mainNav.classList.contains('open')) {
                setMenuHeight();
            }
        });

        // Обновляем высоту при изменении viewport (iOS адресная строка)
        if (window.visualViewport) {
            window.visualViewport.addEventListener('resize', function () {
                if (mainNav.classList.contains('open')) setMenuHeight();
            });
        }
    }

    // Тень шапки
    if (siteHeader) {
        window.addEventListener('scroll', function () {
            siteHeader.classList.toggle('scrolled', window.scrollY > 10);
        }, { passive: true });
    }

})();