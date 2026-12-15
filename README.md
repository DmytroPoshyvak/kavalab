# КаваLab

Навчальний MVP сайту кав’ярні: SPA з конструктором напою, меню з фільтрами, каруселлю відгуків і формою з валідацією.

## Технології
HTML5, Tailwind CSS (CDN), чистий JavaScript, Swiper (CDN), `data.json` + `fetch`, GitHub Actions, Lighthouse CI.

## Функції
- Конструктор напою з динамічною ціною, кошиком і перевіркою кількості
- Меню: категорії та пошук
- Dark/Light режим (збереження в localStorage)
- Форма: RegEx-валідація імені, email, телефону (маска +380), повідомлення
- Open Graph метатеги

## Запуск
Відкрий `index.html` у браузері. Якщо `fetch` заблоковано (file://), підключається резервна копія даних `data-fallback.js`. На хостингу дані беруться з `data.json`.

## Деплой
Імпортуй репозиторій у Vercel або Netlify (Add new project → Import Git). Кожен push у `main` деплоїться автоматично, а `.github/workflows/ci.yml` перевіряє код.
