window.addEventListener('DOMContentLoaded', () => {
    // 1. Открытие/закрытие меню
    const catalogBtnEl = document.querySelector('.header__catalog-btn');
    const catalogCloseEl = document.querySelector('.main-menu__close');
    const burgerEl = document.querySelector('.header__catalog');

    if (catalogBtnEl && burgerEl) {
        catalogBtnEl.addEventListener('click', () => {
            burgerEl.classList.toggle('main-menu--active');
        });
    }
    if (catalogCloseEl && burgerEl) {
        catalogCloseEl.addEventListener('click', () => {
            burgerEl.classList.toggle('main-menu--active');
        });
    }

    // 2. Выбор города
    const locationBtnEl = document.querySelector('.location__city');
    const locationNameEl = document.querySelector('.location__city-name');
    const locationCityEls = document.querySelectorAll('.location__sublink');

    if (locationBtnEl && locationNameEl) {
        locationBtnEl.addEventListener('click', () => {
            locationBtnEl.classList.toggle('location__city--active');
        });

        function updateCityList() {
            locationCityEls.forEach(city => {
                if (city.textContent === locationNameEl.textContent) {
                    city.style.display = 'none';
                } else {
                    city.style.display = '';
                }
            });
        }

        locationCityEls.forEach(city => {
            city.addEventListener('click', () => {
                locationNameEl.textContent = city.textContent;
                locationBtnEl.classList.remove('location__city--active');
                updateCityList();
            });
        });
        updateCityList();
    }

    // Основные переменные
    let allProducts = []; // все товары
    let filteredProducts = []; // отфильтрованные товары

    const listEl = document.querySelector('.catalog__list');
    const templateEl = document.querySelector('.product-card.template');

    // Корзина
    const basket = {
        items: [], // массив {id, name, price, count, imageSrc}
    };

    const basketBtnEl = document.querySelector('.header__user-btn');
    const basketCountEl = document.querySelector('.header__user-count');
    const basketLiEl = document.querySelector('.basket__list');


    const ITEMS_PER_PAGE = 6;
    let currentPage = 1;

    function getTotalPages(totalItems) {
        return Math.ceil(totalItems / ITEMS_PER_PAGE);
    }

    function renderPagination(totalItems) {
        const totalPages = getTotalPages(totalItems);

        // Скрываем пагинацию, если страниц ≤ 1
        if (totalPages <= 1) {
            paginationEl.style.display = 'none';
            return;
        }

        paginationEl.style.display = 'flex';
        paginationEl.innerHTML = '';

        for (let page = 1; page <= totalPages; page++) {
            const li = document.createElement('li');
            li.className = 'catalog__pagination-item';

            const button = document.createElement('button');
            button.className = `catalog__pagination-link ${page === currentPage ? 'catalog__pagination-link--active' : ''}`;
            button.textContent = page;
            button.addEventListener('click', () => {
                currentPage = page;
                renderPaginatedProducts();
                renderPagination(filteredProducts.length);
            });

            li.appendChild(button);
            paginationEl.appendChild(li);
        }
    }

    // Элемент пагинации
    const paginationEl = document.querySelector('.catalog__pagination');

    // Функция для создания разметки карточки товара для слайдера
    function createDayProductCard(product) {
        return `
            <div class="product-card product-card--small">
                <div class="product-card__visual">
                    <img class="product-card__img" src="${product.image}" height="344" width="290" alt="${product.name}">
                    <div class="product-card__more">
                        <a href="#" class="product-card__link btn btn--icon">
                            <span class="btn__text">В корзину</span>
                            <svg width="24" height="24" aria-hidden="true">
                                <use xlink:href="images/sprite.svg#icon-basket"></use>
                            </svg>
                        </a>
                        <a href="#" class="product-card__link btn btn--secondary">
                            <span class="btn__text">Подробнее</span>
                        </a>
                    </div>
                </div>
                <div class="product-card__info">
                    <h2 class="product-card__title">${product.name}</h2>
                    ${product.price.old ? `
                        <span class="product-card__old">
                            <span class="product-card__old-number">${product.price.old.toLocaleString('ru-RU')}</span>
                            <span class="product-card__old-add">₽</span>
                        </span>` : ''}
                    <span class="product-card__price">
                        <span class="product-card__price-number">${product.price.new.toLocaleString('ru-RU')}</span>
                        <span class="product-card__price-add">₽</span>
                    </span>
                    <div class="product-card__tooltip tooltip">
                        <button class="tooltip__btn" aria-label="Показать подсказку">
                            <svg class="tooltip__icon" width="5" height="10" aria-hidden="true">
                                <use xlink:href="images/sprite.svg#icon-i"></use>
                            </svg>
                        </button>
                        <div class="tooltip__content">
                            <span class="tooltip__text">Наличие товара по городам:</span>
                            <ul class="tooltip__list">
                                ${Object.entries(product.availability || {}).map(([city, count]) => {
            let cityDisplayName = '';
            switch (city) {
                case 'moscow': cityDisplayName = 'Москва'; break;
                case 'orenburg': cityDisplayName = 'Оренбург'; break;
                case 'saintPetersburg': cityDisplayName = 'Санкт-Петербург'; break;
                default: cityDisplayName = city;
            }
            return `<li class="tooltip__item">
                <span class="tooltip__text">${cityDisplayName}: <span class="tooltip__count">${count}</span></span>
            </li>`;
        }).join('')}
            </ul>
        </div>
    </div>
</div>`;
    }

    // Функция создания слайдов для товаров дня
    function createDayProductSlides(products) {
        const dayProducts = products.filter(product => product.goodsOfDay === true);
        const listEl = document.querySelector('.day-products__list');

        if (!listEl) {
            console.error('Элемент .day-products__list не найден');
            return;
        }

        listEl.innerHTML = ''; // Очищаем список

        dayProducts.forEach(product => {
            const li = document.createElement('li');
            li.className = 'day-products__item swiper-slide';
            li.innerHTML = createDayProductCard(product);
            listEl.appendChild(li);
        });
    }

    // Функция инициализации слайдера Swiper
    function initDayProductsSlider() {
        if (typeof Swiper !== 'undefined') {
            new Swiper('.day-products__slider', {
                slidesPerView: 4,
                spaceBetween: 20,
                navigation: {
                    nextEl: '.day-products__navigation-btn--next',
                    prevEl: '.day-products__navigation-btn--prev'
                },
                loop: true,
                pagination: {
                    el: '.swiper-pagination',
                    clickable: true
                }
            });
        } else {
            console.error('Библиотека Swiper не подключена');
        }
    }

    // 3. Загрузка данных
    async function loadCatalog() {
        try {
            const response = await fetch('./data/data.json');
            const products = await response.json();

            allProducts = products;
            filteredProducts = [...allProducts];
            renderPaginatedProducts(filteredProducts);
            setupFiltersAndSort();
            currentPage = 1;

            renderPagination(filteredProducts.length);

            // После загрузки каталога инициализируем слайдер товаров дня
            createDayProductSlides(products);
            initDayProductsSlider();
        } catch (error) {
            console.error('Ошибка при загрузке каталога:', error);
        }
    }

    // 4. Отрисовка товаров
    function renderPaginatedProducts() {
        // Расчёт границ для slice
        const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
        const endIndex = startIndex + ITEMS_PER_PAGE;

        // Извлекаем товары для текущей страницы
        const paginatedProducts = filteredProducts.slice(startIndex, endIndex);

        // Переиспользуем логику отрисовки из старой renderProducts
        listEl.innerHTML = '';

        paginatedProducts.forEach(product => {
            const clone = templateEl.cloneNode(true);
            clone.style.display = '';
            clone.classList.remove('template');

            const img = clone.querySelector('.product-card__img');
            if (img) {
                img.src = product.image;
                img.alt = product.name;
            }

            const title = clone.querySelector('.product-card__title');
            if (title) {
                title.textContent = product.name;
            }

            const oldPrice = clone.querySelector('.product-card__old-number');
            if (oldPrice && product.price.old) {
                oldPrice.textContent = product.price.old.toLocaleString('ru-RU');
            }

            const newPrice = clone.querySelector('.product-card__price-number');
            if (newPrice && product.price.new) {
                newPrice.textContent = product.price.new.toLocaleString('ru-RU');
            }

            if (product.type && Array.isArray(product.type)) {
                clone.setAttribute('data-types', product.type.join(' '));
            } else {
                clone.setAttribute('data-types', '');
            }

            const link = clone.querySelector('.product-card__link');
            if (link) {
                link.addEventListener('click', (e) => {
                    e.preventDefault();
                    addToBasket(product);
                });
            }

            listEl.appendChild(clone);

            const tooltipBtn = clone.querySelector('.tooltip__btn');
            if (tooltipBtn && product.availability) {
                let html = '<span class="tooltip__text">Наличие товара по городам:</span><ul class="tooltip__list">';
                for (const city in product.availability) {
                    let cityDisplayName = '';
                    switch (city) {
                        case 'moscow': cityDisplayName = 'Москва'; break;
                        case 'orenburg': cityDisplayName = 'Оренбург'; break;
                        case 'saintPetersburg': cityDisplayName = 'Санкт-Петербург'; break;
                        default: cityDisplayName = city;
                    }
                    html += `<li class="tooltip__item"><span class="tooltip__text">${cityDisplayName}: <span class="tooltip__count">${product.availability[city]}</span></span></li>`;
                }
                html += '</ul>';

                tippy(tooltipBtn, {
                    content: html,
                    allowHTML: true,
                    placement: 'bottom',
                    trigger: 'click',
                    theme: 'light',
                });
            }
        });
    }


    // 5. Настройка фильтров и сортировки
    function setupFiltersAndSort() {
        const checkboxes = document.querySelectorAll('.custom-checkbox input');

        checkboxes.forEach(cb => {
            cb.addEventListener('change', () => {
                const activeTypes = Array.from(checkboxes)
                    .filter(c => c.checked)
                    .map(c => c.dataset.type);

                filteredProducts = allProducts.filter(prod => {
                    const prodTypes = prod.type || [];
                    if (activeTypes.length === 0) return true;
                    return activeTypes.some(type => prodTypes.includes(type));
                });
                applySort();
            });
        });

        const sortSelect = document.querySelector('.catalog__sort-select');
        if (sortSelect) {
            sortSelect.addEventListener('change', () => {
                applySort();
            });
        }
    }

    // 6. Сортировка и отрисовка
    function applySort() {
        const sortVal = document.querySelector('.catalog__sort-select').value;
        if (sortVal === 'price-min') {
            filteredProducts.sort((a, b) => a.price.new - b.price.new);
        } else if (sortVal === 'price-max') {
            filteredProducts.sort((a, b) => b.price.new - a.price.new);
        } else if (sortVal === 'rating-max') {
            filteredProducts.sort((a, b) => (b.rating || 0) - (a.rating || 0));
        }
        renderPaginatedProducts(filteredProducts);
    }

    // 7. Работа с корзиной
    function addToBasket(product) {
        const existingItem = basket.items.find(item => item.id === product.id);
        if (existingItem) {
            existingItem.count++;
        } else {
            basket.items.push({
                id: product.id,
                name: product.name,
                price: product.price.new,
                count: 1,
                imageSrc: product.image,
            });
        }
        updateBasket();
    }

    function removeFromBasket(id) {
        basket.items = basket.items.filter(item => item.id !== id);
        updateBasket();
    }

    function updateBasket() {
        // Обновление счётчика
        updateBasketCount();

        // Очистка текущего списка
        basketLiEl.innerHTML = '';

        // Создаём новые элементы корзины
        basket.items.forEach(item => {
            const li = document.createElement('li');
            li.className = 'basket__item';

            li.innerHTML = `
                <div class="basket__item-info" style="display: flex; align-items: center; padding: 10px;">
                    <img src="${item.imageSrc}" width="60" height="60" alt="${item.name}" style="object-fit: cover; margin-right: 10px;">
            <div>
                <h4 class="basket__item-title" style="margin: 0;">${item.name}</h4>
                <div class="basket__item-count">Количество: ${item.count}</div>
                <div class="basket__item-price">Цена: ${item.price.toLocaleString('ru-RU')} ₽</div>
                <button class="basket__delete" data-id="${item.id}">Удалить</button>
            </div>
        </div>
            `;
            // Обработчик удаления
            li.querySelector('.basket__delete').addEventListener('click', () => {
                removeFromBasket(item.id);
            });
            basketLiEl.appendChild(li);
        });
        // Обновляем счётчик
        updateBasketCount();
    }

    function updateBasketCount() {
        const totalCount = basket.items.reduce((sum, item) => sum + item.count, 0);
        if (basketCountEl) {
            basketCountEl.textContent = totalCount;
        }

        const basketEmptyEl = document.querySelector('.basket__empty-block');
        if (basketEmptyEl && totalCount >= 1) {
            basketEmptyEl.remove();
        }

        if (basket.items.length === 0) {
            const emptyBlock = document.createElement('div');
            emptyBlock.className = 'basket__empty-block';
            emptyBlock.textContent = 'Корзина пуста';
            basketLiEl.appendChild(emptyBlock);
        }
    }

    // Открытие и закрытие корзины по клику
    const basketEl = document.querySelector('.basket');

    basketBtnEl.addEventListener('click', function () {
        basketEl.classList.toggle('basket--active');
    });

    // 8. Аккордеон. Всегда может быть открыт одновременно 1 аккордеон. --active
    const accordionBtnEl = document.querySelectorAll('.accordion__btn');

    accordionBtnEl.forEach(element => {
        element.addEventListener('click', function () {
            // 1. Сначала снять класс у всех
            accordionBtnEl.forEach(btn =>
                btn.classList.remove('accordion__btn--active'));

            // 2. Потом добавить только на нажатую
            element.classList.add('accordion__btn--active');
        });
    });



    // Запуск загрузки каталога и инициализации слайдера товаров дня
    loadCatalog();

    const form = document.querySelector('.questions__form');
    const successModal = document.getElementById('successModal');
    const errorModal = document.getElementById('errorModal');
    const modalCloseButtons = document.querySelectorAll('.modal__close');

    // Инициализация валидатора
    const validation = new JustValidate('.questions__form', {
        errorFieldCssClass: 'is-invalid',
        errorLabelStyle: {
            fontSize: '14px',
            color: '#d32f2f',
        },
        focusInvalidField: true,
        lockForm: true,
    });

    // Правила валидации
    validation
        .addField('#name', [
            {
                rule: 'required',
                errorMessage: 'Имя обязательно для заполнения'
            },
            {
                rule: 'minLength',
                value: 3,
                errorMessage: 'Имя должно содержать минимум 3 символа'
            },
            {
                rule: 'maxLength',
                value: 20,
                errorMessage: 'Имя не может превышать 20 символов'
            }
        ])
        .addField('#email', [
            {
                rule: 'required',
                errorMessage: 'Email обязателен для заполнения'
            },
            {
                rule: 'email',
                errorMessage: 'Введите корректный email адрес'
            }
        ])
        .addField('#agree', [
            {
                rule: 'required',
                errorMessage: 'Необходимо согласие с политикой конфиденциальности'
            }
        ]);

    // Обработка отправки формы
    // Обработка отправки формы — исправленная версия
    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const submitBtn = form.querySelector('button[type="submit"]');
        if (submitBtn) {
            submitBtn.disabled = true;
        }

        try {
            // Получаем элементы формы внутри обработчика
            const nameField = document.getElementById('name');
            const emailField = document.getElementById('email');
            const agreeField = document.getElementById('agree');

            // Проверяем существование элементов
            if (!nameField || !emailField || !agreeField) {
                console.error('Один из элементов формы не найден');
                if (submitBtn) submitBtn.disabled = false;
                return;
            }

            // Базовые проверки значений
            const nameValue = nameField.value.trim();
            const emailValue = emailField.value.trim();
            const agreeChecked = agreeField.checked;

            let hasErrors = false;

            // Проверка имени
            if (!nameValue) {
                showError(nameField, 'Имя обязательно для заполнения');
                hasErrors = true;
            } else if (nameValue.length < 3) {
                showError(nameField, 'Имя должно содержать минимум 3 символа');
                hasErrors = true;
            } else if (nameValue.length > 20) {
                showError(nameField, 'Имя не может превышать 20 символов');
                hasErrors = true;
            }

            // Проверка email
            if (!emailValue) {
                showError(emailField, 'Email обязателен для заполнения');
                hasErrors = true;
            } else {
                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                if (!emailRegex.test(emailValue)) {
                    showError(emailField, 'Введите корректный email адрес');
                    hasErrors = true;
                }
            }

            // Проверка согласия
            if (!agreeChecked) {
                showError(agreeField, 'Необходимо согласие с политикой конфиденциальности');
                hasErrors = true;
            }

            // Если есть ошибки, прерываем выполнение
            if (hasErrors) {
                console.log('Базовые проверки не пройдены');
                if (submitBtn) submitBtn.disabled = false;
                return;
            }

            // Запускаем валидацию Just Validate
            const isValid = await validation.validate();

            if (!isValid) {
                console.log('Валидация Just Validate не пройдена');
                if (submitBtn) submitBtn.disabled = false;
                return;
            }

            // Только если все проверки пройдены, отправляем данные
            const formData = {
                name: nameValue,
                email: emailValue,
                agree: agreeChecked
            };

            console.log('Отправка данных:', formData);

            const response = await fetch('https://httpbin.org/post', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(formData)
            });

            if (response.ok) {
                showModal(successModal);
                form.reset();
            } else {
                throw new Error('Ошибка сервера');
            }
        } catch (error) {
            console.error('Ошибка отправки формы:', error);
            showModal(errorModal);
        } finally {
            if (submitBtn) submitBtn.disabled = false;
        }
    })
    // Функция показа модального окна
    function showModal(modal) {
        modal.classList.add('modal--active');
    }

    // Функция скрытия модального окна
    function hideModal(modal) {
        modal.classList.remove('modal--active');
    }

    // Закрытие модальных окон по крестику
    modalCloseButtons.forEach(button => {
        button.addEventListener('click', () => {
            hideModal(button.closest('.modal'));
        });
    });

    // Закрытие модальных окон при клике вне окна
    document.addEventListener('click', (e) => {
        if (e.target.classList.contains('modal')) {
            hideModal(e.target);
        }
    });
});
