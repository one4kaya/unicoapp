<div align="center">

<img src="./assets/app/unico-icon-round.png" alt="Unico logo" width="88" height="88" />

# Unico

**Офлайн-сканер составов косметики и совместимости ухода для Android.**

Наведите камеру на этикетку у полки — узнайте, подойдёт ли средство вашей коже и нет ли конфликтов с домашним уходом. Без интернета, аккаунтов и рекламы.

[![Website](https://img.shields.io/badge/Website-unico.website-E24B76?style=for-the-badge)](https://unico.website/)
[![Platform](https://img.shields.io/badge/Platform-Android-2B2131?style=for-the-badge)](https://unico.website/)
[![Offline](https://img.shields.io/badge/100%25-Offline-2E9B68?style=for-the-badge)](https://unico.website/privacy)
[![License](https://img.shields.io/badge/Privacy-Zero%20Tracking-F08A67?style=for-the-badge)](https://unico.website/privacy)

<br />

<p>
  <a href="https://unico.website/"><strong>Открыть сайт</strong></a>
  &nbsp;·&nbsp;
  <a href="https://unico.website/privacy">Политика конфиденциальности</a>
  &nbsp;·&nbsp;
  <a href="mailto:unicoapp.support@gmail.com">Поддержка</a>
</p>

</div>

---

## О проекте

Этот репозиторий содержит статический лендинг и страницу политики конфиденциальности для приложения **Unico** (by **Vively**), развёрнутые через **GitHub Pages** на домене **`unico.website`**.

### Ключевые возможности Unico
- **Мгновенный офлайн-разбор INCI** — распознавание текста этикетки прямо на устройстве и локальная база **30 000+ косметических компонентов**.
- **Персональная оценка под кожу** — учитывает тип кожи, чувствительность и личный стоп-лист.
- **Проверка конфликтов в уходе** — подсказывает, если новое средство спорит с активами на домашней полке (например, кислоты и ретинол).
- **Сравнение двух средств** — наглядная разница составов рядом на одном экране.
- **Приватность по умолчанию** — без регистрации, серверов, рекламы, форм сбора email и сторонней аналитики.

---

## Экраны приложения

<div align="center">
  <img src="./assets/app/store-result.webp" alt="Разбор состава" width="260" />
  &nbsp;&nbsp;
  <img src="./assets/app/store-conflicts.webp" alt="Конфликты в уходе" width="260" />
  &nbsp;&nbsp;
  <img src="./assets/app/store-compare.webp" alt="Сравнение средств" width="260" />
</div>

---

## Структура репозитория

```text
.
├── index.html          # Главная страница (unico.website)
├── styles.css          # Стили, адаптив и плавные переходы
├── app.js              # Параллакс, плавный скролл и аккордеон FAQ
├── privacy/
│   └── index.html      # Политика конфиденциальности (/privacy)
├── privacy.html        # Резервный маршрут (/privacy.html)
├── assets/
│   ├── app/            # Иконка, флакон и стор-скриншоты (.webp/.png/.svg)
│   ├── fonts/          # Локальные шрифты Nunito и Rubik
│   └── layers/         # Многослойные рассветные фоны и ботаника
├── CNAME               # Привязка домена unico.website
├── robots.txt          # Правила индексации (Google, Yandex, AI Search)
└── sitemap.xml         # Карта сайта
```

---

## Приватность и 152-ФЗ

Сайт является полностью статической информационной страницей:
- Нет форм ввода email, комментариев или регистрации.
- Нет счётчиков веб-аналитики, рекламных пикселей и cookie-трекеров.
- Подробнее: [unico.website/privacy](https://unico.website/privacy).

---

<div align="center">
  <sub>Сделано в <strong>Vively</strong> · <a href="mailto:unicoapp.support@gmail.com">unicoapp.support@gmail.com</a> · 2026</sub>
</div>
