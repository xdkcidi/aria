// FAQ
document.addEventListener('DOMContentLoaded', function() {
    const faqItems = document.querySelectorAll('.faq-item');
  
    faqItems.forEach(item => {
      const question = item.querySelector('.faq-question');
      const answer   = item.querySelector('.faq-answer');

      if (!question || !answer) return;

      question.addEventListener('click', () => {
        const isOpen = item.classList.contains('open');
        
        // Закрываем все другие элементы
        faqItems.forEach(otherItem => {
          if (otherItem !== item) {
            otherItem.classList.remove('open');
            const otherAnswer = otherItem.querySelector('.faq-answer');
            if (otherAnswer) {
              otherAnswer.style.maxHeight = '0';
            }
          }
        });
  
        // Переключаем текущий элемент
        if (!isOpen) {
          item.classList.add('open');
          answer.style.maxHeight = answer.scrollHeight + 'px';
        } else {
          item.classList.remove('open');
          answer.style.maxHeight = '0';
        }
      });
    });
});

// === ЛОГИКА ТРЕЙЛЕРОВ ===
document.addEventListener('DOMContentLoaded', function () {
    const mainContainer = document.querySelector('.main-trailer-container');
    const mainVideo     = mainContainer ? mainContainer.querySelector('video') : null;
    const mainBtn       = mainContainer ? mainContainer.querySelector('.play-button') : null;

    const cards = document.querySelectorAll('.main-trailer-container, .small-trailer-container');
    if (!cards.length) return;

    // Поставить на паузу все, кроме одного (или всех, если except не передан)
    function pauseAllExcept(exceptVideo) {
        document.querySelectorAll('.trailers video').forEach(v => {
            if (!exceptVideo || v !== exceptVideo) {
                v.pause();
                const b = v.closest('.main-trailer-container, .small-trailer-container')
                           ?.querySelector('.play-button');
                if (b) b.classList.remove('is-hidden');
            }
        });
    }

    // Мобильное поведение: каждая карточка играет своё
    function toggleCardMobile(video, btn) {
        if (video.paused) {
            pauseAllExcept(video);
            video.play().catch(() => {});
            btn.classList.add('is-hidden');
        } else {
            video.pause();
            btn.classList.remove('is-hidden');
        }
    }

    // Десктоп: большой трейлер play/pause
    function toggleMainDesktop() {
        if (!mainVideo || !mainBtn) return;

        if (mainVideo.paused) {
            pauseAllExcept(mainVideo);
            mainVideo.play().catch(() => {});
            mainBtn.classList.add('is-hidden');
        } else {
            mainVideo.pause();
            mainBtn.classList.remove('is-hidden');
        }
    }

    // Десктоп: клик по маленькой — поменяться местами с большим и запустить в большом
    function swapToMainDesktop(thumbVideo, thumbBtn) {
        if (!mainVideo || !mainBtn || !thumbVideo) return;

        const oldSrc    = mainVideo.getAttribute('src');
        const oldPoster = mainVideo.getAttribute('poster');

        const newSrc    = thumbVideo.getAttribute('src');
        const newPoster = thumbVideo.getAttribute('poster');

        // Останавливаем все
        pauseAllExcept(null);

        // Меняем src/poster
        if (newSrc) mainVideo.setAttribute('src', newSrc);
        else mainVideo.removeAttribute('src');

        if (newPoster) mainVideo.setAttribute('poster', newPoster);
        else mainVideo.removeAttribute('poster');

        if (oldSrc) thumbVideo.setAttribute('src', oldSrc);
        else thumbVideo.removeAttribute('src');

        if (oldPoster) thumbVideo.setAttribute('poster', oldPoster);
        else thumbVideo.removeAttribute('poster');

        // Запускаем в большом
        mainVideo.load();
        mainVideo.play().catch(() => {});
        mainBtn.classList.add('is-hidden');

        // На миниатюре всегда видна кнопка play
        if (thumbBtn) thumbBtn.classList.remove('is-hidden');
    }

    // Навешиваем обработчики на все карточки
    cards.forEach(card => {
        const video = card.querySelector('video');
        const btn   = card.querySelector('.play-button');
        if (!video || !btn) return;

        const isMain = card.classList.contains('main-trailer-container');

        function handleClick(e) {
            e.stopPropagation();

            const isMobile = window.innerWidth <= 425 || !mainVideo || !mainBtn;

            if (isMobile) {
                // Мобильная логика — каждый сам по себе
                toggleCardMobile(video, btn);
            } else {
                // Десктопная логика
                if (isMain) {
                    toggleMainDesktop();
                } else {
                    swapToMainDesktop(video, btn);
                }
            }
        }

        btn.addEventListener('click', handleClick);
        video.addEventListener('click', handleClick);

        // По окончании видео показываем кнопку play
        video.addEventListener('ended', () => {
            const isMobile = window.innerWidth <= 425 || !mainVideo || !mainBtn;

            if (isMobile) {
                btn.classList.remove('is-hidden');
            } else if (isMain && mainBtn) {
                mainBtn.classList.remove('is-hidden');
            } else {
                btn.classList.remove('is-hidden');
            }
        });
    });
});


// БУРГЕР-МЕНЮ
document.addEventListener('DOMContentLoaded', function () {
    const hamburger = document.querySelector('.hamburger-menu');
    const menu = document.querySelector('.top-info');
    const body = document.body;

    if (!hamburger || !menu) return;

    hamburger.addEventListener('click', function () {
        // сам значок
        hamburger.classList.toggle('active');
        // панель с пунктами
        menu.classList.toggle('active');
        // блокируем прокрутку фона
        body.classList.toggle('menu-open');
    });

    // закрытие по клику на ссылку
    const menuLinks = menu.querySelectorAll('.menu-link');
    menuLinks.forEach(link => {
        link.addEventListener('click', function () {
            hamburger.classList.remove('active');
            menu.classList.remove('active');
            body.classList.remove('menu-open');
        });
    });
});


// ===== ЛЕНТА ЛОГОТИПОВ: бесконечный круг + drag =====
document.addEventListener('DOMContentLoaded', function () {
    const container = document.querySelector('.logos-container');
    const track = document.querySelector('.logos-track');

    if (!container || !track) return;

    let posX = 0;                // текущее смещение трека
    let isDragging = false;
    let dragStartX = 0;
    let dragStartPosX = 0;
    let lastTimestamp = 0;
    const speed = 40;            // скорость автопрокрутки (px/сек)

    // ширина одного «круга» (у тебя трек продублирован, поэтому берём половину)
    function getLoopWidth() {
        return track.scrollWidth / 2;
    }

    function setTransform() {
        track.style.transform = `translate3d(${posX}px, 0, 0)`;
    }

    function normalizePosition() {
        const loopWidth = getLoopWidth();
        // держим posX в диапазоне [-loopWidth, 0)
        while (posX <= -loopWidth) posX += loopWidth;
        while (posX >= 0) posX -= loopWidth;
    }

    // Автопрокрутка по кругу
    function loop(timestamp) {
        if (!lastTimestamp) lastTimestamp = timestamp;
        const dt = (timestamp - lastTimestamp) / 1000; // секунды
        lastTimestamp = timestamp;

        if (!isDragging) {
            const loopWidth = getLoopWidth();
            posX -= speed * dt; // двигаем влево
            if (posX <= -loopWidth) posX += loopWidth;
            if (posX >= 0) posX -= loopWidth;
            setTransform();
        }

        requestAnimationFrame(loop);
    }

    requestAnimationFrame(loop);

    // ==== drag ====
    function startDrag(clientX) {
        isDragging = true;
        dragStartX = clientX;
        dragStartPosX = posX;
        container.classList.add('is-dragging');
    }

    function moveDrag(clientX) {
        if (!isDragging) return;
        const dx = clientX - dragStartX;
        posX = dragStartPosX + dx;
        normalizePosition();
        setTransform();
    }

    function endDrag() {
        if (!isDragging) return;
        isDragging = false;
        container.classList.remove('is-dragging');
    }

    // Мышь
    container.addEventListener('mousedown', (e) => {
        e.preventDefault();
        startDrag(e.clientX);
    });

    window.addEventListener('mousemove', (e) => {
        moveDrag(e.clientX);
    });

    window.addEventListener('mouseup', endDrag);
    window.addEventListener('mouseleave', endDrag);

    // Тач (чтобы на телефоне тоже можно было водить пальцем)
    container.addEventListener('touchstart', (e) => {
        if (e.touches.length > 0) {
            startDrag(e.touches[0].clientX);
        }
    }, { passive: true });

    window.addEventListener('touchmove', (e) => {
        if (e.touches.length > 0) {
            moveDrag(e.touches[0].clientX);
        }
    }, { passive: true });

    window.addEventListener('touchend', endDrag);
    window.addEventListener('touchcancel', endDrag);
});


// ===== Подписка на рассылку (валидация + модалка) =====
document.addEventListener('DOMContentLoaded', function () {
    const subscriptionForm = document.querySelector('.subscription-form');
    if (!subscriptionForm) return;

    const emailInput = subscriptionForm.querySelector('input[type="email"]');
    const button = subscriptionForm.querySelector('button');

    // блок под сообщение об ошибке
    let errorEl = document.createElement('div');
    errorEl.className = 'subscription-error';
    errorEl.style.display = 'none';
    subscriptionForm.parentNode.insertBefore(errorEl, subscriptionForm.nextSibling);

    // создаём модалку успеха
    const successModal = document.createElement('div');
    successModal.id = 'subscription-success-modal';
    successModal.style.position = 'fixed';
    successModal.style.top = '0';
    successModal.style.left = '0';
    successModal.style.width = '100%';
    successModal.style.height = '100%';
    successModal.style.backgroundColor = 'rgba(0,0,0,0.7)';
    successModal.style.display = 'none';
    successModal.style.justifyContent = 'center';
    successModal.style.alignItems = 'center';
    successModal.style.zIndex = '10000';
    successModal.style.backdropFilter = 'blur(4px)';
    successModal.innerHTML = `
        <div style="background:#ffffff; color:#000; padding: 24px 28px; border-radius: 14px; max-width: 380px; width: 90%; position: relative; text-align:center;">
            <button type="button" id="subscription-success-close"
                style="position:absolute; top:8px; right:10px; border:none; background:none; font-size:22px; cursor:pointer;">×</button>
            <h2 style="margin:10px 0 22px; font-size:22px; color:#003366;">Спасибо за подписку!</h2>
            <p style="margin:0; font-size:16px;">Мы добавили ваш e-mail в список рассылки.</p>
        </div>
    `;
    document.body.appendChild(successModal);

    const closeSuccess = () => {
        successModal.style.display = 'none';
        document.body.style.overflow = '';
    };

    document.getElementById('subscription-success-close').addEventListener('click', closeSuccess);
    successModal.addEventListener('click', (e) => {
        if (e.target === successModal) closeSuccess();
    });

    // простая проверка e-mail
    function isValidEmail(value) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(value.trim());
    }

    subscriptionForm.addEventListener('submit', function (e) {
        e.preventDefault();
        const email = emailInput.value.trim();

        // сброс ошибок
        emailInput.classList.remove('has-error');
        errorEl.style.display = 'none';
        errorEl.textContent = '';

        if (!isValidEmail(email)) {
            emailInput.classList.add('has-error');
            errorEl.textContent = 'Пожалуйста, введите корректный e-mail.';
            errorEl.style.display = 'block';
            return;
        }

        // визуальный отклик на кнопке
        const originalText = button.textContent;
        button.textContent = 'Подписано!';
        button.style.backgroundColor = '#4CAF50';

        // показываем модалку успеха
        successModal.style.display = 'flex';
        document.body.style.overflow = 'hidden';

        // чистим поле
        subscriptionForm.reset();

        setTimeout(() => {
            button.textContent = originalText;
            button.style.backgroundColor = '';
        }, 2500);
    });

    // при фокусе в поле убираем ошибку
    emailInput.addEventListener('input', () => {
        emailInput.classList.remove('has-error');
        errorEl.style.display = 'none';
        errorEl.textContent = '';
    });
});

// ===== МОДАЛКА-КАЛЬКУЛЯТОР "РАССЧИТАТЬ СТОИМОСТЬ" ДЛЯ УСЛУГ =====
document.addEventListener('DOMContentLoaded', function() {
    const buttons = document.querySelectorAll('.watch-button');
    if (!buttons.length) return;

    // соберём услуги из кнопок
    let optionsHtml = '';
    buttons.forEach((btn, index) => {
        const service = btn.dataset.service || `Услуга ${index + 1}`;
        const base = btn.dataset.basePrice || 50000;
        btn.dataset.priceIndex = index; // запомним индекс на кнопке

        optionsHtml += `
            <option value="${index}" data-base="${base}">
                ${service}
            </option>
        `;
    });

    const modal = document.createElement('div');
    modal.id = 'cost-modal';
    modal.style.position = 'fixed';
    modal.style.top = '0';
    modal.style.left = '0';
    modal.style.width = '100%';
    modal.style.height = '100%';
    modal.style.backgroundColor = 'rgba(0,0,0,0.7)';
    modal.style.display = 'none';
    modal.style.justifyContent = 'center';
    modal.style.alignItems = 'center';
    modal.style.zIndex = '10000';
    modal.style.backdropFilter = 'blur(5px)';

    modal.innerHTML = `
        <div style="
            background:#ffffff;
            color:#000;
            padding: 26px 26px 22px;
            border-radius: 16px;
            max-width: 480px;
            width: 90%;
            position: relative;
            box-shadow: 0 18px 40px rgba(0,0,0,0.55);
        ">
            <button type="button" id="close-cost-modal"
                style="
                    position:absolute;
                    top:8px;
                    right:10px;
                    background:none;
                    border:none;
                    font-size:24px;
                    cursor:pointer;
                ">
                ×
            </button>

            <h2 style="margin:10px 0 16px; font-size:22px; color:#003366;">
                Рассчитать стоимость
            </h2>

            <form id="cost-form" style="display:flex; flex-direction:column; gap:14px; font-size:14px;">
                <label style="display:flex; flex-direction:column; gap:4px;">
                    <span>Услуга</span>
                    <select id="cost-service" style="padding:8px 10px; border-radius:8px; border:1px solid #CBD5E1;">
                        ${optionsHtml}
                    </select>
                </label>

                <label style="display:flex; flex-direction:column; gap:4px;">
                    <span>Продолжительность проекта (в днях съёмки)</span>
                    <input
                        type="number"
                        id="cost-days"
                        min="1"
                        max="30"
                        value="3"
                        style="padding:8px 10px; border-radius:8px; border:1px solid #CBD5E1;"
                    >
                </label>

                <label style="display:flex; flex-direction:column; gap:4px;">
                    <span>Сложность</span>
                    <select id="cost-complexity" style="padding:8px 10px; border-radius:8px; border:1px solid #CBD5E1;">
                        <option value="0.1">Небольшой проект</option>
                        <option value="0.25" selected>Средняя сложность</option>
                        <option value="0.5">Крупный проект</option>
                    </select>
                </label>

                <label style="display:flex; flex-direction:column; gap:4px;">
                    <span>Нужен полный цикл (сценарий, съёмка, монтаж)?</span>
                    <select id="cost-full-cycle" style="padding:8px 10px; border-radius:8px; border:1px solid #CBD5E1;">
                        <option value="0">Нет, только часть работ</option>
                        <option value="1" selected>Да, полный цикл</option>
                    </select>
                </label>

                <button type="submit"
                    style="
                        margin-top:6px;
                        padding:10px 20px;
                        border-radius:999px;
                        border:none;
                        background:linear-gradient(90deg,#FFAE00,#31BAD0);
                        color:#042234;
                        font-weight:600;
                        cursor:pointer;
                        display:inline-flex;
                        align-items:center;
                        gap:8px;
                        align-self:flex-start;
                    ">
                    Посчитать
                </button>

                <div id="cost-result"
                     style="margin-top:6px; min-height:1.2em; font-size:14px; color:#111827;">
                </div>

                <p style="font-size:12px; color:#6B7280; margin:0; margin-top:4px;">
                    Расчёт примерный и не является публичной офертой. За точной сметой свяжитесь с нами.
                </p>
            </form>
        </div>
    `;

    document.body.appendChild(modal);

    const closeBtn = modal.querySelector('#close-cost-modal');
    const form     = modal.querySelector('#cost-form');
    const serviceSelect = modal.querySelector('#cost-service');
    const daysInput     = modal.querySelector('#cost-days');
    const complexitySel = modal.querySelector('#cost-complexity');
    const fullCycleSel  = modal.querySelector('#cost-full-cycle');
    const resultEl      = modal.querySelector('#cost-result');

    function openModalForButton(btn) {
        const index = Number(btn.dataset.priceIndex || 0);
        serviceSelect.selectedIndex = index;
        resultEl.textContent = '';
        modal.style.display = 'flex';
        document.body.style.overflow = 'hidden';
    }

    function closeModal() {
        modal.style.display = 'none';
        document.body.style.overflow = '';
    }

    function formatPrice(num) {
        return num.toLocaleString('ru-RU', {
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        }) + ' ₽';
    }

    function calculatePrice() {
        const selectedOpt = serviceSelect.options[serviceSelect.selectedIndex];
        const base = Number(selectedOpt.dataset.base || 50000);
        const days = Math.max(1, Number(daysInput.value || 1));
        const complexityK = Number(complexitySel.value || 0.25);
        const fullCycleK  = Number(fullCycleSel.value || 0);

        // примитивная формула
        let total = base;

        // надбавка за дни и сложность
        total += days * base * complexityK;

        // полный цикл +30% к стоимости
        if (fullCycleK > 0) {
            total *= 1.3;
        }

        return Math.round(total);
    }

    form.addEventListener('submit', function(e) {
        e.preventDefault();
        const price = calculatePrice();
        resultEl.textContent = 'Примерная стоимость проекта: ' + formatPrice(price);
    });

    // открыть по клику на кнопку
    buttons.forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            openModalForButton(btn);
        });
    });

    closeBtn.addEventListener('click', closeModal);

    modal.addEventListener('click', function(e) {
        if (e.target === modal) {
            closeModal();
        }
    });
});


// ===== ОТКЛИК ИЗ КАРТОЧКИ ВАКАНСИИ =====
document.addEventListener('DOMContentLoaded', function () {
    const applyButtons = document.querySelectorAll('.job-card [data-apply-position]');
    const formSection  = document.querySelector('#application-form');
    const positionSelect = document.querySelector('#position');

    if (!applyButtons.length || !formSection || !positionSelect) return;

    applyButtons.forEach((button) => {
        button.addEventListener('click', () => {
            const value = button.dataset.applyPosition;

            if (value) {
                positionSelect.value = value;
            }

            // плавный скролл к форме
            formSection.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });

            // лёгкий фокус на селект после скролла
            setTimeout(() => {
                positionSelect.focus();
            }, 600);
        });
    });
});

// ===== ВАЛИДАЦИЯ ФОРМЫ ВАКАНСИЙ =====
document.addEventListener('DOMContentLoaded', function () {
    const form = document.querySelector('#jobApplicationForm');
    const statusEl = document.querySelector('#application-status');
    if (!form || !statusEl) return;

    const checkbox = form.querySelector('input[type="checkbox"]');
    const submitBtn = form.querySelector('.submit-btn');

    form.addEventListener('submit', function (e) {
        e.preventDefault();

        // сброс текста и классов
        statusEl.textContent = '';
        statusEl.className = 'form-status';

        // сначала даём браузеру проверить обычные required-поля
        if (!form.checkValidity()) {
            form.reportValidity();
            return;
        }

        // отдельно проверяем ЧЕКБОКС
        if (checkbox && !checkbox.checked) {
            statusEl.textContent = 'Чтобы отправить анкету, нужно согласиться с политикой обработки данных.';
            statusEl.classList.add('form-status--error');

            // убираем сообщение об ошибке через 4 секунды
            setTimeout(() => {
                statusEl.textContent = '';
                statusEl.className = 'form-status';
            }, 4000);

            return;
        }

        // если всё ок — показываем сообщение об успехе
        statusEl.textContent = 'Анкета успешно отправлена! Мы свяжемся с вами в ближайшее время.';
        statusEl.classList.add('form-status--success');

        // очищаем форму
        form.reset();

        // короткий визуальный отклик на кнопке
        if (submitBtn) {
            const originalText = submitBtn.textContent;
            submitBtn.textContent = 'Отправлено ✓';
            setTimeout(() => {
                submitBtn.textContent = originalText;
            }, 2000);
        }

        // убираем сообщение об успехе через 4 секунды
        setTimeout(() => {
            statusEl.textContent = '';
            statusEl.className = 'form-status';
        }, 4000);
    });
});

document.addEventListener('DOMContentLoaded', function () {
    const revealEls = document.querySelectorAll('.reveal-on-scroll');
    if (!revealEls.length) return;

    // если IntersectionObserver не поддерживается — просто показываем всё
    if (!('IntersectionObserver' in window)) {
        revealEls.forEach(el => el.classList.add('is-visible'));
        return;
    }

    const observer = new IntersectionObserver((entries, obs) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                obs.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.15
    });

    revealEls.forEach(el => observer.observe(el));
});

// ===== БЛОГ =====
document.addEventListener('DOMContentLoaded', function () {
    const blogList = document.querySelector('.blog-list');
    if (!blogList) return;

    const allPosts = Array.from(blogList.querySelectorAll('.blog-post'));
    
    const searchInput = document.getElementById('blog-search');
    const searchForm = document.getElementById('blog-search-form');
    const sortSelect = document.getElementById('sort-select');
    const tagPills = document.querySelectorAll('.tag-pill');
    const resultsCount = document.createElement('div');
    
    // Добавляем счётчик результатов в панель управления
    const controlsSection = document.querySelector('.blog-controls');
    if (controlsSection) {
        const resultsWrapper = document.createElement('div');
        resultsWrapper.className = 'blog-results-wrapper';
        controlsSection.appendChild(resultsWrapper);
        resultsWrapper.appendChild(resultsCount);
    }

    let activeTag = 'all';

    // Убеждаемся, что все посты видны
    allPosts.forEach(post => {
        post.style.display = 'block';
    });

    // Активация/деактивация тегов
    tagPills.forEach(pill => {
        pill.addEventListener('click', function() {
            const tag = this.dataset.tag;
            
            tagPills.forEach(p => p.classList.remove('is-active'));
            this.classList.add('is-active');
            activeTag = tag;
            
            applyFilters();
        });
    });

    // Поиск
    if (searchInput) {
        let searchTimeout;
        searchInput.addEventListener('input', function() {
            clearTimeout(searchTimeout);
            searchTimeout = setTimeout(applyFilters, 300);
        });
    }

    if (searchForm) {
        searchForm.addEventListener('submit', function(e) {
            e.preventDefault();
            applyFilters();
        });
    }

    // Сортировка
    if (sortSelect) {
        sortSelect.addEventListener('change', applyFilters);
    }

    // Клик по тегу в карточке
    blogList.addEventListener('click', function(e) {
        const tagEl = e.target.closest('.post-tag');
        if (!tagEl) return;

        const tag = tagEl.dataset.tag;
        if (!tag) return;

        const matchingPill = document.querySelector(`.tag-pill[data-tag="${tag}"]`);
        if (matchingPill) {
            matchingPill.click();
        }
    });

    // Основная функция фильтрации
    function applyFilters() {
        const term = (searchInput?.value || '').trim().toLowerCase();
        const sortOrder = sortSelect ? sortSelect.value : 'newest';

        // Фильтруем посты
        let visiblePosts = allPosts.filter(post => {
            // Фильтр по тегам
            const tagsString = post.dataset.tags || '';
            const tags = tagsString.split(',').map(t => t.trim());
            
            if (activeTag !== 'all' && !tags.includes(activeTag)) {
                return false;
            }

            // Фильтр по поиску
            if (term) {
                const text = post.textContent.toLowerCase();
                const title = post.querySelector('h2')?.textContent.toLowerCase() || '';
                const subtitle = post.querySelector('.post-subtitle')?.textContent.toLowerCase() || '';
                
                if (!text.includes(term) && !title.includes(term) && !subtitle.includes(term)) {
                    return false;
                }
            }

            return true;
        });

        // Сортируем
        visiblePosts.sort((a, b) => {
            const da = new Date(a.dataset.date);
            const db = new Date(b.dataset.date);
            return sortOrder === 'newest' ? db - da : da - db;
        });

        // Показываем/скрываем с анимацией
        allPosts.forEach(post => {
            const wasVisible = post.style.display !== 'none';
            const willBeVisible = visiblePosts.includes(post);
            
            if (!wasVisible && willBeVisible) {
                post.style.display = 'block';
                post.classList.add('filtered-in');
                setTimeout(() => {
                    post.classList.remove('filtered-in');
                }, 400);
            } else if (wasVisible && !willBeVisible) {
                post.classList.add('filtered-out');
                setTimeout(() => {
                    post.style.display = 'none';
                    post.classList.remove('filtered-out');
                }, 300);
            }
        });

        // Переставляем видимые посты в правильном порядке
        visiblePosts.forEach(post => {
            blogList.appendChild(post);
        });

        // Обновляем счётчик
        updateResultsCount(visiblePosts.length);
    }

    function updateResultsCount(count) {
        const hasActiveFilter = activeTag !== 'all' || (searchInput?.value.trim() || '').length > 0;
        
        if (hasActiveFilter) {
            resultsCount.textContent = `Найдено статей: ${count}`;
        }
    }

    // Инициализация
    applyFilters();
});
