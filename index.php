<?php
// Простая точка входа для серверной версии Luminary
?>
<!doctype html>
<html lang="ru">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>Luminary — Web PHP Chat</title>
  <link rel="stylesheet" href="assets/styles.css">
</head>
<body>
  <div id="app" class="app">
    <aside class="sidebar">
      <div class="brand">Luminary</div>
      <div id="userArea" class="user-area"></div>
      <div class="controls">
        <button id="btnLogout" class="btn">Выйти</button>
      </div>
      <div class="sessions" id="sessions"></div>
      <div class="search">
        <input id="searchInput" placeholder="Найти пользователя">
        <button id="btnSearch">Найти</button>
      </div>
      <div id="searchResults" class="search-results"></div>
    </aside>

    <main class="chat">
      <header class="chat-header">
        <button id="btnBack" class="btn back">← Назад</button>
        <div id="chatHeaderTitle">Выберите сессию</div>
      </header>

      <section id="messages" class="messages"></section>

      <footer class="composer">
        <textarea id="inputMessage" placeholder="Write a message..."></textarea>
        <button id="btnSend" class="btn">Отправить</button>
      </footer>
    </main>
  </div>

  <div id="authModal" class="modal">
    <div class="modal-content">
      <h3>Войти / Зарегистрироваться</h3>
      <input id="authName" placeholder="Имя">
      <input id="authUsername" placeholder="Логин">
      <input id="authEmail" placeholder="Email">
      <input id="authPassword" type="password" placeholder="Пароль">
      <div class="modal-actions">
        <button id="btnRegister" class="btn">Зарегистрироваться</button>
        <button id="btnLogin" class="btn">Войти</button>
      </div>
    </div>
  </div>

  <script src="assets/app.js"></script>
</body>
</html>
