// Функционал FAQ (часто задаваемые вопросы)
document.addEventListener('DOMContentLoaded', function() {
    const faqItems = document.querySelectorAll('.faq-item');
  
    faqItems.forEach(item => {
      const toggleButton = item.querySelector('.faq-toggle');
      const answer = item.querySelector('.faq-answer');
  
      toggleButton.addEventListener('click', () => {
        const isOpen = item.classList.contains('open');
        
        // Закрываем все другие элементы
        faqItems.forEach(otherItem => {
          if (otherItem !== item) {
            otherItem.classList.remove('open');
            const otherAnswer = otherItem.querySelector('.faq-answer');
            otherAnswer.style.maxHeight = '0';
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
document.addEventListener('DOMContentLoaded', function() {
    // Получаем элементы
    const mainContainer = document.querySelector('.main-trailer-container');
    const mainPoster = mainContainer.querySelector('.main-poster');
    const mainTrailer = mainContainer.querySelector('.main-trailer');
    const mainPlayButton = document.getElementById('main-play-button');
    
    const smallContainers = document.querySelectorAll('.small-trailer-container');
    
    // Функция для запуска видео
    function playVideo(poster, trailer, playButton) {
        poster.style.display = 'none';
        trailer.style.display = 'block';
        playButton.style.display = 'none';
        
        // Для iframe нужно перезагрузить src с autoplay
        const src = trailer.src;
        trailer.src = src.includes('?') ? 
            src.replace('autoplay=0', 'autoplay=1') : 
            src + (src.includes('?') ? '&autoplay=1' : '?autoplay=1');
    }
    
    // Обработчик для главного трейлера
    mainPlayButton.addEventListener('click', function(e) {
        e.stopPropagation();
        playVideo(mainPoster, mainTrailer, mainPlayButton);
    });
    
    // Обработчики для маленьких трейлеров
    smallContainers.forEach(container => {
        const poster = container.querySelector('.small-poster');
        const trailer = container.querySelector('.small-trailer');
        const playButton = container.querySelector('.play-button');
        
        // Запуск видео при клике на кнопку воспроизведения
        playButton.addEventListener('click', function(e) {
            e.stopPropagation();
            playVideo(poster, trailer, playButton);
        });
        
        // Обмен местами с главным трейлером при клике на контейнер
        container.addEventListener('click', function() {
            // Сохраняем текущие состояния
            const mainPosterDisplay = mainPoster.style.display;
            const mainTrailerDisplay = mainTrailer.style.display;
            const mainPlayButtonDisplay = mainPlayButton.style.display;
            const mainPosterSrc = mainPoster.src;
            const mainTrailerSrc = mainTrailer.src;
            
            const smallPosterDisplay = poster.style.display;
            const smallTrailerDisplay = trailer.style.display;
            const smallPlayButtonDisplay = playButton.style.display;
            const smallPosterSrc = poster.src;
            const smallTrailerSrc = trailer.src;
            
            // Обмениваемся источниками
            mainPoster.src = smallPosterSrc;
            mainTrailer.src = smallTrailerSrc;
            poster.src = mainPosterSrc;
            trailer.src = mainTrailerSrc;
            
            // Обмениваемся состояниями отображения
            mainPoster.style.display = smallPosterDisplay;
            mainTrailer.style.display = smallTrailerDisplay;
            mainPlayButton.style.display = smallPlayButtonDisplay;
            
            poster.style.display = mainPosterDisplay;
            trailer.style.display = mainTrailerDisplay;
            playButton.style.display = mainPlayButtonDisplay;
            
            // Если видео было активно, перезапускаем его
            if (mainTrailer.style.display === 'block') {
                const src = mainTrailer.src;
                mainTrailer.src = src.includes('?') ? 
                    src.replace('autoplay=0', 'autoplay=1') : 
                    src + (src.includes('?') ? '&autoplay=1' : '?autoplay=1');
            }
        });
    });
});

document.addEventListener('DOMContentLoaded', function() {
    const hamburger = document.querySelector('.hamburger-menu');
    const menu = document.querySelector('.top-info');
    const body = document.body;
    
    if (hamburger && menu) {
        hamburger.addEventListener('click', function() {
            this.classList.toggle('active');
            menu.classList.toggle('active');
            body.classList.toggle('menu-open');
        });
        
        // Закрытие меню при клике на ссылку
        const menuLinks = document.querySelectorAll('.menu-link');
        menuLinks.forEach(link => {
            link.addEventListener('click', function() {
                hamburger.classList.remove('active');
                menu.classList.remove('active');
                body.classList.remove('menu-open');
            });
        });
    }
});

// функция перетаскивания
const track = document.querySelector('.logos-track');
const container = document.querySelector('.logos-container');
let isDown = false;
let startX;
let scrollLeft;
let animationId;

    // Подписка на рассылку
    const subscriptionForm = document.querySelector('.subscription-form');
    if (subscriptionForm) {
        subscriptionForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const email = this.querySelector('input[type="email"]').value;
            
            // Здесь должна быть логика подписки на рассылку
            console.log('Подписка на рассылку:', email);
            
            // Показываем сообщение об успехе
            const button = this.querySelector('button');
            const originalText = button.textContent;
            button.textContent = 'Подписано!';
            button.style.backgroundColor = '#4CAF50';
            
            // Сбрасываем форму
            this.reset();
            
            // Восстанавливаем кнопку через 3 секунды
            setTimeout(() => {
                button.textContent = originalText;
                button.style.backgroundColor = '';
            }, 3000);
        });
    }

document.addEventListener('DOMContentLoaded', function() {
    if (document.querySelector('.watch-button')) {
        // Создаем модальное окно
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
            <div style="background: white; padding: 30px; border-radius: 12px; max-width: 500px; width: 90%; margin: 0 auto; position: relative;">
                <button id="close-cost-modal" style="position: absolute; top: 10px; right: 10px; background: none; border: none; font-size: 24px; cursor: pointer;">×</button>
                <h2 style="color: #003366; margin-top: 0;">Стоимость услуги</h2>
                <p style="color: #333;">Стоимость рассчитывается индивидуально в зависимости от ваших задач. Свяжитесь с нами для получения подробной информации!</p>
            </div>
        `;
        document.body.appendChild(modal);
        // Обработчики событий для всех кнопок
        document.querySelectorAll('.watch-button').forEach(button => {
            button.addEventListener('click', function(e) {
                e.preventDefault();
                modal.style.display = 'flex';
                document.body.style.overflow = 'hidden'; // Блокируем скролл
            });
        });
        // Закрытие по кнопке
        document.getElementById('close-cost-modal').addEventListener('click', function() {
            modal.style.display = 'none';
            document.body.style.overflow = ''; // Восстанавливаем скролл
        });
        // Закрытие по клику вне окна
        modal.addEventListener('click', function(e) {
            if (e.target === modal) {
                modal.style.display = 'none';
                document.body.style.overflow = '';
            }
        });
    }
});
