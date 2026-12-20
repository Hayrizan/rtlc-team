/* UI localization for this static, hash-routed site. Project data and filter values stay canonical. */
(() => {
  'use strict';
  const params = new URLSearchParams(location.search);
  const explicit = params.get('lang');
  let saved;
  try { saved = localStorage.getItem('rtlc.ui.language'); } catch {}
  const lang = ['ru','en'].includes(explicit) ? explicit : saved === 'en' ? 'en' : 'ru';
  const en = lang === 'en';
  document.documentElement.lang = lang;
  if (['ru','en'].includes(explicit)) try { localStorage.setItem('rtlc.ui.language', lang); } catch {}
  const switcher = document.getElementById('site-languages');
  if (switcher) {
    switcher.setAttribute('aria-label', en ? 'Site language' : 'Язык сайта');
    for (const a of switcher.querySelectorAll('a')) {
      const current = a.hreflang === lang;
      if (current) a.setAttribute('aria-current','true');
      function sync(){const u = new URL(location.href);u.searchParams.set('lang',a.hreflang); a.href = u.href;}
      sync(); a.addEventListener('focus',sync); a.addEventListener('pointerdown',sync); a.addEventListener('click',sync);
      window.addEventListener('hashchange',sync); document.addEventListener('rtlc-filters',sync);
    }
  }
  const dict = new Map([["Перейти к содержимому","Skip to content"],
  ["Русификаторы · Локализация · Моды","Fan translations · Localization · Mods"],
  ["RTLC TEAM, на главную","RTLC TEAM home"],
  ["Навигация по сайту","Main navigation"],
  ["Главная","Home"],
  ["Русификаторы","Translations"],
  ["Проекты","Projects"],
  ["Новости","News"],
  ["О команде","About us"],
  ["Поддержка","Support"],
  ["Поиск по играм","Search games"],
  ["Поиск по играм (/)","Search games (/)"],
  ["Звук и анимация","Sound and animation"],
  ["Меню","Menu"],
  ["Атмосфера комнаты","Room settings"],
  ["Закрыть настройки","Close settings"],
  ["Лоуфай","Lo-fi"],
  ["выключен","off"],
  ["включён","on"],
  ["Громкость","Volume"],
  ["Качество анимации","Animation quality"],
  ["Автоматически","Automatic"],
  ["Высокое","High"],
  ["Среднее","Medium"],
  ["Низкое","Low"],
  ["Без эффектов","No effects"],
  ["Ночная мастерская: за окном огни города, на столе ретрокомпьютер и чашка","A workshop at night: city lights outside, a vintage computer and a mug on the desk"],
  ["Погладить кота","Pet the cat"],
  ["Открыть каталог русификаторов","Open the translation catalog"],
  ["Открыть каталог","Browse the catalog"],
  ["Загрузка текста…","Loading text…"],
  ["Сборка шрифта…","Building font…"],
  ["Привет, мир!","Hello, world!"],
  ["О команде RTLC","About RTLC TEAM"],
  ["Открыть секретный терминал","Open the secret terminal"],
  ["Терминал","Terminal"],
  ["Включить лоуфай","Play lo-fi music"],
  ["Выключить лоуфай","Stop lo-fi music"],
  ["Найти игру","Find a game"],
  ["Найти игру в каталоге","Find a game in the catalog"],
  ["Поддержать команду","Support the team"],
  ["Спросить котика о переводах","Ask the cat about translation"],
  ["Мур?","Purr?"],
  ["Переводим игры на русский","We translate games into Russian"],
  ["От реплик героев до вывесок на улицах. Делаем русификаторы для инди, хорроров и классики.","From dialogue to street signs, we make Russian patches for indie games, horror and classics."],
  ["Наши переводы","Explore our translations"],
  ["Разделы сайта","Explore the site"],
  ["Текст, интерфейс, графика","Text, interfaces, graphics"],
  ["и игровая озвучка","and voice acting"],
  ["Атмосферные игры","Games with atmosphere"],
  ["Инди, ретро, хорроры","Indies, retro games, horror"],
  ["и необычные проекты","and the unexpected"],
  ["Качество и точность","Quality and accuracy"],
  ["Адаптация текста","Text adaptation"],
  ["и проверка в игре","and in-game testing"],
  ["Помощь игрокам","Player support"],
  ["Сбор отзывов, исправления","Feedback, fixes"],
  ["и поддержка в чате","and help in chat"],
  ["Выбор команды","Team picks"],
  ["Наши релизы","Our releases"],
  ["Все переводы","All translations"],
  ["Предыдущие релизы","Previous releases"],
  ["Следующие релизы","Next releases"],
  ["Мы переводчики и энтузиасты, которые помогают любимым играм заговорить по-русски.","We’re a team of translators and fans bringing the games we love to Russian-speaking players."],
  ["Иногда игра раскрывается по-настоящему только на родном языке.","Sometimes a game only truly clicks in your own language."],
  ["Следите за обновлениями","Follow our work"],
  ["Новые переводы, исправления и анонсы проектов.","New translations, patch updates and project announcements."],
  ["© RTLC TEAM · Фанатские локализации игр","© RTLC TEAM · Fan game translations"],
  ["Чат команды","Team chat"],
  ["Помощь","Help"],
  ["Редактор каталога","Catalog editor (in Russian)"],
  ["Открыть терминал","Open terminal"],
  ["Скриншоты","Screenshots"],
  ["Закрыть","Close"],
  ["Предыдущий кадр","Previous screenshot"],
  ["Следующий кадр","Next screenshot"],
  ["RTLC TEAM • Русификаторы и локализация игр","RTLC TEAM • Russian game translations"],
  ["Русификаторы и локализация игр","Russian game translations"],
  ["Адаптация текста и проверка в игре","Text adaptation and in-game testing"],
  ["Жанр","Genre"],
  ["Все жанры","All genres"],
  ["Тип","Type"],
  ["Все типы","All types"],
  ["Доступ","Access"],
  ["Любой доступ","All access options"],
  ["Сначала новые","Newest first"],
  ["Сначала ранние","Oldest first"],
  ["По названию: А–Я","Title: A–Z"],
  ["По названию: Я–А","Title: Z–A"],
  ["Порядок каталога","Catalog order"],
  ["Библиотека RTLC TEAM","RTLC TEAM library"],
  ["Каталог русификаторов","Translation catalog"],
  ["Переводы, озвучка и модификации. Найдите игру или выберите раздел.","Browse translations, voice packs and mods. Search for a game or choose a category."],
  ["Поиск и фильтры каталога","Search and filter the catalog"],
  ["Поиск по каталогу","Search the catalog"],
  ["Название игры или ключевое слово","Game title or keyword"],
  ["Категории","Categories"],
  ["Фильтры и сортировка","Filter and sort"],
  ["Сортировка","Sort by"],
  ["Дополнительные фильтры","More filters"],
  ["Сбросить фильтры","Reset filters"],
  ["Проекты не найдены","No projects found"],
  ["Попробуйте сократить запрос или убрать часть фильтров.","Try a shorter search or remove a filter."],
  ["Подробнее","Details"],
  ["Перевод текста","Text translation"],
  ["Редактура","Editing"],
  ["Интерфейс","Interface"],
  ["Текстуры","Textures"],
  ["Шрифты","Fonts"],
  ["Техническая работа","Technical work"],
  ["Тестирование","Testing"],
  ["Перевод и локализация","Translation and localization"],
  ["Участник команды","Team member"],
  ["Этапы локализации","Localization stages"],
  ["Этапы без подтверждённых данных показаны без процентов.","Percentages are shown only where progress has been confirmed."],
  ["О проекте","Project details"],
  ["Рабочий стол","Workbench"],
  ["Здесь проекты, над которыми мы работаем. Готовые русификаторы и инструкции по установке собраны в каталоге.","Here’s what we’re working on. Released translations and installation instructions are in the catalog."],
  ["Новости команды","Team news"],
  ["Анонсов пока нет. За выпусками можно следить в каталоге и новостях.","Nothing announced yet. Check the catalog or news feed for releases."],
  ["Лента RTLC TEAM","RTLC TEAM feed"],
  ["Новые русификаторы, обновления команды и избранные релизы из архива.","New Russian translations, team updates and highlights from the archive."],
  ["Новости в Telegram","News on Telegram"],
  ["К переводу","View translation"],
  ["Открыть публикацию","Read the post"],
  ["Из архива","From the archive"],
  ["Здесь пока нет публикаций.","No posts yet."],
  ["Проекты участника","Member projects"],
  ["Ссылка участника","Member profile"],
  ["Команда RTLC","About RTLC TEAM"],
  ["Делаем фанатские русские локализации игр. Работаем не только с репликами, но и с интерфейсом, шрифтами и текстом внутри игровых текстур.","We make fan translations of games into Russian. Alongside dialogue, we work on menus, fonts and text embedded in game art."],
  ["Как мы работаем","How we work"],
  ["От реплик до вывесок","From dialogue to street signs"],
  ["Сначала разбираемся, где игрок встречает текст: в разговоре, меню, записке или прямо на вывеске. После перевода проверяем его в игре: реплика должна подходить персонажу, а надпись читаться на своём месте.","We start by finding out where players see each line: in a conversation, a menu, a note or on a sign. Then we check it in the game. A line should sound right for the character, and lettering should be legible where it appears."],
  ["В карточке релиза указываем, кто переводил игру и какую часть работы выполнила наша команда. Если мы адаптировали существующий перевод, отдельно отмечаем его авторов.","Each release credits the people behind it and describes our contribution. When we adapt an existing translation, we credit its original translators."],
  ["Проекты в работе","Work in progress"],
  ["Хочешь помочь с переводом?","Want to help translate a game?"],
  ["Напиши в чат команды, чем хочешь заняться: переводом, вычиткой, технической частью или проверкой в игре.","Tell us what you’d like to help with: translating, editing, implementation or playtesting."],
  ["Написать в Telegram","Talk to us on Telegram"],
  ["Разработчикам","For developers"],
  ["Хотите обсудить русскую локализацию вашей игры? Напишите нам в Telegram или Discord. Ссылку на игру и пару слов о проекте можно прислать сразу.","Interested in a Russian translation of your game? Get in touch on Telegram or Discord. A link to your game and a little about the project are a good place to start."],
  ["Связаться с командой","Contact the team"],
  ["Связь с командой","Contact the team"],
  ["Перевод не запускается, текст не помещается на экране или осталась английская строка? Напиши нам, где это случилось.","Patch won’t load? Text cut off or still in English? Let us know where you saw it."],
  ["Сообщить в Telegram","Report an issue on Telegram"],
  ["Что приложить к сообщению","What to include in a report"],
  ["Игра и версия.","Game and version."],
  ["Укажи магазин, платформу и версию игры, если знаешь.","Tell us the storefront, platform and game version, if known."],
  ["Версия перевода.","Patch version."],
  ["Напиши, откуда и какой архив скачан.","Tell us which archive you downloaded and where you got it."],
  ["Шаги и скриншот.","Steps and a screenshot."],
  ["Покажи, на каком экране видна ошибка или что происходило перед сбоем.","Show the affected screen or describe what happened just before the issue."],
  ["Чат в Telegram","Telegram chat"],
  ["Поможем с установкой и посмотрим, что пошло не так.","Ask for installation help or troubleshoot an issue with us."],
  ["Открыть чат","Open chat"],
  ["Обсуди русификатор с сообществом или задай вопрос.","Discuss a translation with other players or ask a question."],
  ["Открыть Discord","Open Discord"],
  ["Публикации русификаторов, инструкции и комментарии к релизам.","Release posts, installation guides and comments."],
  ["Открыть Boosty","Open Boosty"],
  ["Предложить игру","Suggest a game"],
  ["Есть игра, которую хочется увидеть на русском? Оставь заявку на перевод.","Know a game you’d like to play in Russian? Suggest it for translation."],
  ["Оставить заявку","Suggest a translation"],
  ["Анонсы переводов и обновлений.","New releases and patch announcements."],
  ["Читать новости","Read the news"],
  ["Видео RTLC TEAM.","Videos from RTLC TEAM."],
  ["Открыть YouTube","Watch on YouTube"],
  ["Категории и теги","Categories and tags"],
  ["Скачать бесплатно","Download for free"],
  ["Платная версия","Paid version"],
  ["Публикация на Boosty","Release post on Boosty"],
  ["Игра в Steam","View game on Steam"],
  ["Underworld Revisited на GitHub","Underworld Revisited on GitHub"],
  ["Оригинальный перевод и обновления на Old-Games.RU","Original translation and updates on Old-Games.RU"],
  ["Версия перевода","Patch version"],
  ["Дата","Date"],
  ["Версия игры","Game version"],
  ["Состав","Patch contents"],
  ["Системные требования игры в Steam","System requirements on Steam"],
  ["С какими версиями игры работает перевод?","Which game versions does this patch support?"],
  ["Куда сообщить об ошибке?","Where can I report a bug?"],
  ["Укажите версии игры и перевода, опишите, где возникла ошибка, и приложите скриншот, если можете.","Include the game and patch versions, tell us where the issue occurred and attach a screenshot if possible."],
  ["Страница игры","Game page"],
  ["Описание игры ещё не добавлено.","No game description yet."],
  ["Установка","Installation"],
  ["Инструкция в публикации на Boosty","Installation instructions on Boosty"],
  ["Открыть публикацию со скриншотами на Boosty","See screenshots in the Boosty post"],
  ["Комментарий на Boosty","Original comment on Boosty"],
  ["Об игре","About the game"],
  ["О переводе и установка","About the translation and how to install it"],
  ["Перевод в работе. Инструкция появится после выхода.","Translation in progress. Installation instructions will follow at release."],
  ["Отзывы к переводу","Player reviews"],
  ["История изменений","Changelog"],
  ["Авторы","Credits"],
  ["Сведения","Release details"],
  ["Готовность","Progress"],
  ["Совместимость","Compatibility"],
  ["Примечания","Notes"],
  ["Вопросы и помощь","Questions and support"],
  ["К проектам","Back to projects"],
  ["К каталогу","Back to catalog"],
  ["Обратная навигация","Back navigation"],
  ["Источник сведений","Source"],
  ["Карточка проекта","Project details"],
  ["Проект","Project"],
  ["Русская версия","Russian version"],
  ["Русский","Russian"],
  ["Сравнить оригинал и перевод","Compare original and Russian versions"],
  ["Оригинал","Original"],
  ["Проект не найден","Project not found"],
  ["Проверьте название игры в каталоге.","Check the game title in the catalog."],
  ["Здесь появятся выпуски команды.","Team releases will appear here."],
  ["Текст","Text"],
  ["Эксклюзив","Exclusive"],
  ["Демо","Demos"],
  ["Озвучка","Voice acting"],
  ["Локализация","Localization"],
  ["Русификатор","Russian translation"],
  ["Бесплатные","Free"],
  ["Бесплатно","Free"],
  ["Бесплатный","Free"],
  ["Бесплатный и эксклюзивный","Free and exclusive"],
  ["Эксклюзивный","Exclusive"],
  ["В работе","In progress"],
  ["Вышел","Released"],
  ["релиз","release"],
  ["релиза","releases"],
  ["релизов","releases"],
  ["бесплатно","free"],
  ["категория","category"],
  ["категории","categories"],
  ["категорий","categories"],
  ["демо","demos"],
  ["Текст и текстуры","Text and textures"],
  ["Локальный черновик. Его видите только вы.","Local draft. Only you can see it."],
  ["К редактору","Open editor"],
  ["Открыть сайт","Open site"],
  ["Нет сохранённого черновика. Показана основная версия.","No saved draft. Showing the published version."],
  ["В системе включено уменьшение движения.","Reduced motion is enabled in your system settings."],
  ["Не удалось воспроизвести музыку. Попробуйте ещё раз.","Couldn’t play the music. Please try again."],
  ["Играет Night Shift. Громкость можно изменить в настройках.","Playing Night Shift. Adjust the volume in settings."],
  ["Лоуфай выключен.","Lo-fi is off."],
  ["Готовим субтитры","Preparing subtitles"],
  ["Найден кот!","Cat spotted!"],
  ["Проверяем «ё»…","Checking Russian glyphs…"],
  ["RTLC://русификатор","RTLC://translation"],
  ["Мяу! На стопке книг можно выбрать направление перевода.","Meow! Pick a book on the desk to explore our work."],
  ["Голос героя и текст субтитров иногда переводят по-разному, чтобы фраза совпала с движением губ.","Spoken lines and subtitles sometimes need different translations to keep the voices in sync with the characters’ lips."],
  ["Русское «Сохранить» длиннее английского «Save». Иногда для перевода приходится перерисовывать кнопки.","The Russian word for “Save” is longer than the English one. Sometimes we need to redraw the button."],
  ["В русском языке нужны три формы числа: 1 ключ, 2 ключа, 5 ключей.","Russian needs three noun forms for quantities: one key, two keys and five keys each use a different form."],
  ["Слова на стенах и упаковках часто спрятаны в текстурах, а не в файлах с текстом.","Words on walls and packaging are often part of the textures, not the text files."],
  ["Для хорошего перевода «Выход» надо понять, что перед нами: дверь или кнопка выхода из игры.","Before translating “Exit”, we need to know whether it marks a door or closes the game."],
  ["Мур… ещё одно нажатие, и я покажу тебе секрет.","Purr… one more tap and I’ll show you a secret."],
  ["Мур-р-р! Кот одобряет перевод.","Purrr! This translation is cat-approved."],
  ["Записей в этом разделе пока нет.","Nothing here yet."],
  ["Открыть раздел команды","Meet the team"],
  ["показать команды","list commands"],
  ["узнать, что такое RTLC TEAM","learn about RTLC TEAM"],
  ["посмотреть команду","meet the team"],
  ["открыть список переводов","browse translations"],
  ["запустить секретную аркаду","play the secret arcade game"],
  ["закрыть терминал","close the terminal"],
  ["RTLC TEAM делает фанатские переводы игр на русский. Этот терминал спрятан в рабочей комнате команды.","RTLC TEAM makes fan translations into Russian. You found the terminal hidden in our workshop."],
  ["Неизвестная команда. Введи HELP или ПОМОЩЬ.","Unknown command. Type HELP."],
  ["СЕРВИСНЫЙ РЕЖИМ","SERVICE MODE"],
  ["Терминал RTLC TEAM","RTLC TEAM terminal"],
  ["Вывод терминала","Terminal output"],
  ["История команд","Command history"],
  ["Быстрые команды","Quick commands"],
  ["Команда терминала","Terminal command"],
  ["Введи команду…","Enter a command…"],
  ["Ввод","Enter"],
  ["Аркада «Ловец реплик»","Line Catcher arcade"],
  ["Связь установлена. Набери HELP или выбери команду ниже.","Connected. Type HELP or choose a command below."],
  ["АРКАДА · 01","ARCADE · 01"],
  ["Ловец реплик","Line Catcher"],
  ["В терминал","Back to terminal"],
  ["У плёнки рассыпались субтитры. Поймай буквы в нужном порядке и собери три слова.","Subtitles are falling off the film. Catch the letters in order to form three words."],
  ["Игровое поле","Game board"],
  ["На одну дорожку влево","One lane left"],
  ["На одну дорожку вправо","One lane right"],
  ["Начать","Start"],
  ["Выбери дорожку стрелками, цифрами 1–5 или касанием. Пробел принимает букву.","Select a lane with the arrow keys, numbers 1–5 or touch. Press Space to collect the letter."],
  ["Стрелки, цифры 1–5 или касание дорожки перемещают курсор. Буква ловится у нижней черты. Пробел ставит игру на паузу.","Move with the arrow keys, numbers 1–5 or touch. Catch letters at the bottom line. Press Space to pause."],
  ["Все реплики восстановлены","All lines restored"],
  ["Принять","Collect"],
  ["Пауза","Pause"],
  ["Продолжить","Resume"],
  ["Сыграть снова","Play again"],
  ["Буква на месте.","Letter collected."],
  ["Буква потеряна.","Missed a letter."],
  ["Победа! Все три слова собраны. Субтитры возвращаются на плёнку.","You got all three words! The subtitles are back on the film."],
  ["Плёнка порвалась. Попробуй ещё раз.","The film snapped. Try again."]]);
  const canonical = v => v.trim().replace(/\s+/g,' ');
  const overlay = id => en && window.RTLC_CATALOG_EN && Object.hasOwn(window.RTLC_CATALOG_EN,id) ? window.RTLC_CATALOG_EN[id] : {};
  const displayFields = ['title','version','summary','gameDescription','install','credits','compatible','changelog','notes','gameVersion','genre','type','access','status','tags','boostyTags','reviews'];
  const project = p => {
    if (!en || !p) return p;
    const r = overlay(p.id), result = {...p};
    for (const k of displayFields) if (Object.hasOwn(r,k)) result[k]=r[k];
    return result;
  };
  if (en) for (const p of window.RTLC_CATALOG || []) {
    const row=overlay(p.id);
    // Canonical taxonomy can appear in dropdowns or cards without the project context.
    for(const k of ['genre','type','access','status','tags','boostyTags']) {
      const a=Array.isArray(p[k]) ? p[k] : [p[k]], b=Array.isArray(row[k]) ? row[k] : [row[k]];
      if(a.length===b.length) a.forEach((v,i)=>{if(typeof v==='string' && typeof b[i]==='string' && !dict.has(canonical(v)))dict.set(canonical(v),b[i]);});
    }
  }
  function lookup(s) {
    if(dict.has(s))return dict.get(s);
    if(!/[А-Яа-яЁё]/.test(s))return s;
    let m;
    if((m=s.match(/^(.+) • RTLC TEAM$/)))return lookup(m[1])+' • RTLC TEAM';
    if((m=s.match(/^Найдено: (\d+) проект(?:а|ов)? из (\d+)$/)))return m[1]+' of '+m[2]+' projects';
    if((m=s.match(/^(\d+) проект(?:а|ов)?$/)))return m[1]+' project'+(m[1]==='1'?'':'s');
    if((m=s.match(/^Подробнее: (.+)$/)))return 'View '+m[1];
    if((m=s.match(/^(.+): открыть карточку$/)))return 'View '+m[1];
    if((m=s.match(/^Личные профили (.+)$/)))return m[1]+'’s profiles';
    if((m=s.match(/^Группа релизов (\d+)$/)))return 'Release group '+m[1];
    if((m=s.match(/^Открыть скриншот (\d+)$/)))return 'Open screenshot '+m[1];
    if((m=s.match(/^(.+): (оригинал|русская версия), кадр (\d+)$/)))return m[1]+': '+(m[2]==='оригинал'?'original':'Russian version')+', screenshot '+m[3];
    if((m=s.match(/^Версия игры: (.+)$/)))return 'Game version: '+m[1];
    if((m=s.match(/^Сейчас: (.+)\.$/)))return 'Currently: '+({'высокое качество':'high quality','среднее качество':'medium quality','низкое качество':'low quality','эффекты отключены':'effects off'}[m[1]]||m[1])+'.';
    if((m=s.match(/^Дорожка (\d+)(?:: (.+))?$/)))return 'Lane '+m[1]+(m[2]?': '+(m[2]==='пусто'?'empty':m[2]):'');
    if((m=s.match(/^Попытки: (\d+)$/)))return 'Lives: '+m[1];
    if((m=s.match(/^Слово (.+?) · (.+) · цель: (.+)$/)))return 'Word '+m[1]+' · '+m[2]+' · target: '+m[3];
    if((m=s.match(/^(HELP|ABOUT|TEAM|GAME|PROJECTS|EXIT) \/ [А-ЯЁ ]+ (?:—|–|-) (.+)$/)))return m[1]+' · '+lookup(m[2]);
    if(/^(?:Буква |Собрано:|Лови «|Пауза\.|Победа!|Плёнка порвалась)/.test(s))return s.replace(/Буква на месте\./g,'Letter collected.').replace(/Буква потеряна\./g,'Missed a letter.').replace(/Собрано: «([^»]+)»\./g,'Completed: $1.').replace(/Лови «([^»]+)»\./g,'Catch “$1”.').replace(/Дорожки:/g,'Lanes:').replace(/пусто/g,'empty').replace('Пауза.','Paused.').replace('Плёнка порвалась. Попробуй ещё раз.','The film snapped. Try again.').replace('Победа! Все три слова собраны. Субтитры возвращаются на плёнку.','You got all three words! The subtitles are back on the film.');
    // Compound labels in summaries and mini-cards; keep punctuation/English names intact.
    if(/[·]/.test(s))return s.split('·').map(part=>part.replace(/[^\s][\s\S]*[^\s]|[^\s]/,piece=>dict.get(piece)||piece)).join('·');
    return s;
  }
  const translate = s => en && typeof s==='string' ? s.replace(/\S(?:[\s\S]*\S)?/,value=>{const key=canonical(value),out=lookup(key);return out===key?value:out;}) : s;
  window.RTLC_I18N={lang,en,translate,overlay,project};
  if(!en)return;
  document.querySelector('meta[name="description"]').content='Meet RTLC TEAM, explore Russian fan translations for games, find installation guides and contact us about localizing your game.';
  document.querySelector('meta[property="og:title"]').content='RTLC TEAM • Russian game translations';
  document.querySelector('meta[property="og:description"]').content='Explore Russian fan translations, voice packs and mods from RTLC TEAM.';
  document.querySelector('meta[property="og:locale"]').content='en_US';
  const skip='script,style,noscript,svg,textarea,[lang=ru],.term-echo';
  const attrs=['aria-label','alt','title','placeholder','data-tip'];
  function localizeText(n){
    if(n.nodeType!==3 || !n.parentElement || n.parentElement.closest(skip))return;
    if(!/[А-Яа-яЁё]/.test(n.data))return;
    const v=translate(n.data); if(v!==n.data)n.data=v;
  }
  function localizeAttr(el){
    for(const name of attrs){const s=el.getAttribute(name);if(s){const v=translate(s);if(v!==s)el.setAttribute(name,v);}}
  }
  function walk(n){
    if(n.nodeType===3){localizeText(n);return;}
    if(n.nodeType!==1||n.closest(skip))return;
    localizeAttr(n);
    const it=document.createTreeWalker(n,NodeFilter.SHOW_ELEMENT|NodeFilter.SHOW_TEXT,{
      acceptNode(x){return x.nodeType===1 && x.matches(skip)?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT;}
    });
    for(let x=it.nextNode();x;x=it.nextNode())if(x.nodeType===3)localizeText(x);else localizeAttr(x);
  }
  walk(document.body);walk(document.querySelector('title'));
  const obs = new MutationObserver(records=>{
    for(const r of records){
      if(r.type==='childList') for(const n of r.addedNodes)walk(n);
      else if(r.type==='characterData')localizeText(r.target);
      else if(r.type==='attributes' && !r.target.closest(skip))localizeAttr(r.target);
    }
  });
  const opt={childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:attrs};
  obs.observe(document.body,opt);obs.observe(document.querySelector('title'),{childList:true,characterData:true,subtree:true});
})();
