import type { Language, CountryNames } from "./types";

// Edit copy here. Language codes, routes, API identifiers and user data stay independent.
export const brand = "VEZDOM";
export const languages = { ru: "Русский", en: "English", me: "Crnogorski" } as const;

export const languageCodes = Object.keys(languages) as Language[];

// Keep the inflected forms of a term together, including short UI labels.
export const words = {
  whatsapp: "WhatsApp",
  instagram: "Instagram",
  telegram: "Telegram",
  email: "email",
  ru: {
    provider: {
      one: "исполнитель",
      many: "исполнители",
      of: "исполнителя",
      to: "исполнителю",
      as: "исполнителем",
      audience: "исполнителям",
      for: "исполнителей",
    },
    customer: {
      one: "заказчик",
      of: "заказчика",
      to: "заказчику",
      many: "заказчики",
      audience: "заказчикам",
    },
    request: {
      one: "заявка",
      object: "заявку",
      many: "заявки",
      with: "заявками",
    },
    manager: {
      one: "менеджер",
      of: "менеджера",
      to: "менеджеру",
    },
    profile: "профиль",
    dashboard: "кабинет",
    company: "компании",
    proposal: "предложение",
    response: "отклик",
    rentalCompany: { one: "прокатчик", many: "прокатчики" },
  },
  en: {
    provider: {
      one: "service provider",
      many: "service providers",
      short: "provider",
    },
    customer: {
      one: "customer",
      many: "customers",
    },
    request: {
      one: "request",
      many: "requests",
    },
    manager: "manager",
    profile: "profile",
    dashboard: "dashboard",
    company: "company",
    companies: "companies",
    response: "response",
    proposal: "proposal",
    account: "account",
  },
  me: {
    provider: {
      one: "izvođač",
      many: "izvođači",
      of: "izvođača",
      to: "izvođaču",
      audience: "izvođače",
    },
    customer: {
      one: "naručilac",
      of: "naručioca",
      to: "naručiocu",
      many: "naručioci",
      audience: "naručioce",
    },
    request: {
      one: "zahtjev",
      many: "zahtjevi",
      with: "zahtjevima",
    },
    manager: {
      one: "menadžer",
      of: "menadžera",
      to: "menadžeru",
    },
    profile: "profil",
    dashboard: "panel",
    company: "kompanije",
    account: "nalog",
    proposal: { one: "ponuda", object: "ponudu" },
    response: { one: "prijava za posao", object: "prijavu" },
    rentalCompany: { one: "agencija za iznajmljivanje", many: "agencije za iznajmljivanje" },
  },
};

const tr = (ru: string, en: string, me: string) => ({ ru, en, me });
export const cityNames = {
  Belgrade: tr("Белград", "Belgrade", "Beograd"),
  NoviSad: tr("Нови-Сад", "Novi Sad", "Novi Sad"),
  Budva: tr("Будва", "Budva", "Budva"),
  Becici: tr("Бечичи", "Bečići", "Bečići"),
  Kotor: tr("Котор", "Kotor", "Kotor"),
  Tivat: tr("Тиват", "Tivat", "Tivat"),
};
const contactExample = "{{callingCode}}… / name@email.com / @username";

const cap = (word: string) => word.charAt(0).toUpperCase() + word.slice(1);

export function createGlossary(forms = words) {
  const { ru, en, me, telegram, email } = forms;
  const emailMethod = cap(email);
  const terms = {
    customer: tr(cap(ru.customer.one), cap(en.customer.one), cap(me.customer.one)),
    provider: tr(cap(ru.provider.one), cap(en.provider.one), cap(me.provider.one)),
    request: tr(cap(ru.request.one), cap(en.request.one), cap(me.request.one)),
    "request.submit": tr(
      `Оформить ${ru.request.object}`,
      `Submit a ${en.request.one}`,
      `Pošaljite ${me.request.one}`,
    ),
    "request.new": tr(`Новая ${ru.request.one}`, `New ${en.request.one}`, `Novi ${me.request.one}`),
    "request.received": tr(
      `${cap(ru.request.one)} принята`,
      `${cap(en.request.one)} received`,
      `${cap(me.request.one)} je primljen`,
    ),
    "provider.become": tr(
      `Стать ${ru.provider.as}`,
      `Become a ${en.provider.one}`,
      `Postanite ${me.provider.one}`,
    ),
    "provider.profile": tr(
      `${cap(ru.profile)} ${ru.provider.of}`,
      `${cap(en.provider.short)} ${en.profile}`,
      `${cap(me.profile)} ${me.provider.of}`,
    ),
    "provider.profile.edit": tr(
      `Редактировать ${ru.profile}`,
      `Edit ${en.profile}`,
      `Uredite ${me.profile}`,
    ),
    "profile.pending": tr(
      `${cap(ru.profile)} на проверке`,
      `${cap(en.profile)} under review`,
      `${cap(me.profile)} je na provjeri`,
    ),
    "profile.approved": tr(
      `${cap(ru.profile)} одобрен`,
      `${cap(en.profile)} approved`,
      `${cap(me.profile)} je odobren`,
    ),
    "profile.suspended": tr(
      `Доступ ${ru.provider.of} приостановлен`,
      `${cap(en.provider.short)} access suspended`,
      `Pristup ${me.provider.of} je obustavljen`,
    ),
    account: tr(`Личный ${ru.dashboard}`, `My ${en.account}`, `Moj ${me.account}`),
    "account.customer": tr(
      `${cap(ru.dashboard)} ${ru.customer.of}`,
      `${cap(en.customer.one)} ${en.dashboard}`,
      `${cap(me.dashboard)} ${me.customer.of}`,
    ),
    "account.provider": tr(
      `${cap(ru.dashboard)} ${ru.provider.of}`,
      `${cap(en.provider.short)} ${en.dashboard}`,
      `${cap(me.dashboard)} ${me.provider.of}`,
    ),
    "account.empty": tr("Здесь пока пусто", "Nothing here yet", "Ovdje još nema ničega"),
    "account.requests": tr(
      `Мои ${ru.request.many}`,
      `My ${en.request.many}`,
      `Moji ${me.request.many}`,
    ),
    "account.work": tr("Мои работы", "My jobs", "Moji poslovi"),
    "account.data": tr(
      "Мои данные и напоминания",
      "My details and reminders",
      "Moji podaci i podsjetnici",
    ),
    "auth.sign_in": tr("Войти", "Sign in", "Prijavite se"),
    "auth.register": tr("Регистрация", "Registration", "Registracija"),
    "auth.register_provider": tr(
      `Зарегистрироваться как ${cap(ru.provider.one)}`,
      `Register as a ${en.provider.one}`,
      `Registrujte se kao ${me.provider.one}`,
    ),
    "auth.provider_next": tr(
      `После регистрации Вы сможете заполнить ${ru.profile} ${cap(ru.provider.of)}.`,
      `After registration, you can complete your ${en.provider.short} ${en.profile}.`,
      `Nakon registracije možete popuniti ${me.profile} ${me.provider.of}.`,
    ),
    "auth.switch": tr("Сменить аккаунт", `Switch ${en.account}`, `Promijeni ${me.account}`),
    "auth.other": tr(
      "Войти в другой аккаунт",
      `Sign in with another ${en.account}`,
      `Prijavite se na drugi ${me.account}`,
    ),
    "auth.choose_account": tr(
      "Выберите аккаунт для входа",
      `Choose an ${en.account} to sign in`,
      `Izaberite ${me.account} za prijavu`,
    ),
    "auth.current_account": tr("Текущий", "Current", "Trenutni"),
    "auth.sign_in_title": tr("Вход", "Sign in", "Prijava"),
    "auth.unnamed": tr("Вы вошли", "Signed in", "Prijavljeni ste"),
    "auth.first_time": tr(
      "При первом входе мы создадим аккаунт",
      `We’ll create an ${en.account} when you first sign in`,
      `Pri prvoj prijavi kreiraćemo ${me.account}`,
    ),
    "auth.unavailable": tr(
      "Вход и регистрация пока недоступны.",
      "Sign-in and registration are not available yet.",
      "Prijava i registracija još nijesu dostupne.",
    ),
    "auth.sign_out": tr("Выйти", "Sign out", "Odjavite se"),
    "auth.telegram": tr(
      `Продолжить с ${telegram}`,
      `Continue with ${telegram}`,
      `Nastavite putem ${telegram}a`,
    ),
    "auth.email": tr(
      `Продолжить с ${emailMethod}`,
      `Continue with ${emailMethod}`,
      `Nastavite putem ${emailMethod}a`,
    ),
    "auth.or": tr("или", "or", "ili"),
    "auth.email_label": tr(emailMethod, emailMethod, "E-pošta"),
    "auth.email_code": tr("Код из письма", "Email code", "Kod iz poruke"),
    "auth.wrong_code": tr("Неверный код", "Incorrect code", "Pogrešan kod"),
    "auth.change_email": tr(`Изменить ${email}`, `Change ${email}`, "Promijenite adresu e-pošte"),
    "auth.load_failed": tr(
      "Не удалось загрузить форму. Обновите страницу и повторите попытку.",
      "Couldn’t load the form. Reload the page and try again.",
      "Obrazac nije učitan. Osvježite stranicu i pokušajte ponovo.",
    ),
    "auth.existing": tr(
      "Если аккаунт уже есть, вы просто войдёте",
      `If you already have an ${en.account}, you will sign in`,
      `Ako već imate ${me.account}, samo ćete se prijaviti`,
    ),
    manager: tr(cap(ru.manager.one), cap(en.manager), cap(me.manager.one)),
    "manager.contact": tr(
      `Написать ${ru.manager.to}`,
      `Contact a ${en.manager}`,
      `Pišite ${me.manager.to}`,
    ),
    "request.publish": tr("Опубликовать", "Publish", "Objavite"),
    "request.summary": tr(
      `Краткая суть для ${ru.provider.for}`,
      `Summary for ${en.provider.many}`,
      `Sažetak za ${me.provider.audience}`,
    ),
    response: tr(cap(ru.response), cap(en.response), cap(me.response.one)),
    "response.submit": tr("Откликнуться", "Respond", "Prijavite se za posao"),
    "response.record": tr(
      `Отметить ${ru.response}`,
      `Record a ${en.response}`,
      `Evidentirajte ${me.response.object}`,
    ),
    proposal: tr(cap(ru.proposal), cap(en.proposal), cap(me.proposal.one)),
    "proposal.approve": tr(
      `Согласовать ${ru.proposal}`,
      `Approve ${en.proposal}`,
      `Prihvatite ${me.proposal.object}`,
    ),
    "chat.to_customer": tr(
      `Написать ${ru.customer.to}`,
      `Message ${en.customer.one}`,
      `Pišite ${me.customer.to}`,
    ),
    "chat.to_provider": tr(
      `Написать ${ru.provider.to}`,
      `Message ${en.provider.one}`,
      `Pišite ${me.provider.to}`,
    ),
    "audience.customers": tr(
      cap(ru.customer.audience),
      `For ${en.customer.many}`,
      `Za ${me.customer.audience}`,
    ),
    "audience.providers": tr(
      cap(ru.provider.audience),
      `For ${en.provider.many}`,
      `Za ${me.provider.audience}`,
    ),
    home: tr("Главная", "Home", "Početna"),
    services: tr("Услуги", "Services", "Usluge"),
    how: tr("Как это работает", "How it works", "Kako funkcioniše"),
    about: tr("О сервисе", "About the service", "O servisu"),
    questions: tr("Вопросы", "Questions", "Pitanja"),
    privacy: tr("Конфиденциальность", "Privacy", "Privatnost"),
    "privacy.demo": tr(
      "В демоверсии тестовые " +
        ru.request.many +
        " хранятся в памяти вкладки до перезагрузки. Используйте вымышленные данные.",
      "Demo " + en.request.many + " stay in this tab until you reload it. Use fictional details.",
      "Probni " +
        me.request.many +
        " ostaju u ovoj kartici do ponovnog učitavanja. Koristite izmišljene podatke.",
    ),
    "privacy.matching": tr(
      "Подходящие " +
        ru.provider.many +
        " видят краткое описание задачи без ваших контактов. Мы передадим контакты только с вашего разрешения, когда вы согласуете условия.",
      "Matching " +
        en.provider.many +
        " see a brief description without contact details. We share your details only after you agree on the terms and give permission.",
      "Odgovarajući " +
        me.provider.many +
        " vide kratak opis bez kontakt podataka. Kontakt podatke dijelimo tek nakon dogovora o uslovima i uz vašu saglasnost.",
    ),
    "privacy.summary": tr(
      "Как мы используем данные",
      "How we use your data",
      "Kako koristimo vaše podatke",
    ),
    "cookie.description": tr(
      "Ваш выбор сохраняется в этом браузере. В демоверсии аналитика отключена при любом выборе.",
      "Your choice is saved in this browser. Analytics is off in the demo and no visit data is sent.",
      "Izbor se čuva u ovom pregledaču. Analitika je isključena u demo verziji i podaci o posjetama se ne šalju.",
    ),
    "cookie.analytics": tr("Разрешить аналитику", "Allow analytics", "Dozvoli analitiku"),
    "cookie.save": tr("Сохранить выбор", "Save preferences", "Sačuvaj izbor"),
    "cookie.failed": tr(
      "Браузер не сохранил выбор. Проверьте настройки хранения данных.",
      "Couldn’t save your choice. Check your browser’s storage settings.",
      "Izbor nije sačuvan. Provjerite podešavanja čuvanja podataka u pregledaču.",
    ),
    "cookie.settings": tr("Настройки cookie", "Cookie settings", "Podešavanja kolačića"),
    "cookie.accept": tr("Принять", "Accept", "Prihvatite"),
    "cookie.necessary": tr("Только необходимые", "Necessary only", "Samo neophodni"),
    rental: tr("Прокат авто", "Car rental", "Iznajmljivanje automobila"),
    "rental.company": tr(
      `${cap(ru.dashboard)} ${ru.company}`,
      `${cap(en.company)} ${en.dashboard}`,
      `${cap(me.dashboard)} ${me.company}`,
    ),
    "request.cancel": tr(
      `Отменить ${ru.request.object}`,
      `Cancel ${en.request.one}`,
      `Otkažite ${me.request.one}`,
    ),
    "loading.submit": tr("Отправляем…", "Sending…", "Slanje…"),
    "status.updated": tr("Статус обновлён", "Status updated", "Status je ažuriran"),
    "profile.submitted": tr(
      `${cap(ru.profile)} отправлен на проверку`,
      `${cap(en.profile)} submitted for review`,
      `${cap(me.profile)} je poslat na provjeru`,
    ),
    "country.cities_example": tr(
      "Например, {{first}}, {{second}}",
      "For example, {{first}}, {{second}}",
      "Na primjer, {{first}}, {{second}}",
    ),
    "country.contact_example": tr(contactExample, contactExample, contactExample),
  };
  const translation = {
    city: tr("Город", "City", "Grad"),
    forProviders: terms["audience.providers"],
    forCustomers: terms["audience.customers"],
    privacy: terms.privacy,
    signin: terms["auth.sign_in"],
    logout: terms["auth.sign_out"],
    retryLogout: tr("Повторить выход", "Try signing out again", "Ponovite odjavu"),
    manager: terms.manager,
    provider: terms["account.provider"],
    profile: terms["provider.profile"],
    rentals: terms.rental,
    company: terms["rental.company"],
    fleet: tr(`Автопарк ${ru.company}`, `${cap(en.company)} fleet`, "Vozni park"),
    office: tr(`${cap(ru.dashboard)} ${ru.manager.of}`, "Office", `Kabinet ${me.manager.of}`),
    officeLogin: tr(
      `Вход ${ru.manager.of}`,
      `${cap(en.manager)} sign-in`,
      `Prijava ${me.manager.of}`,
    ),
    customers: tr(cap(ru.customer.many), cap(en.customer.many), cap(me.customer.many)),
    officeRentals: tr("Управление прокатом", "Rental management", "Upravljanje najmom"),
    missing: tr("Страница не найдена", "Page not found", "Stranica nije pronađena"),
    examplePage: tr("Пример страницы", "Example page", "Primjer stranice"),
    breadcrumbs: tr("Навигационная цепочка", "Breadcrumbs", "Putanja stranice"),
    footerContacts: tr("Контакты", "Contacts", "Kontakti"),
    footerNavigation: tr("Навигация", "Navigation", "Navigacija"),
    footerInformation: tr("Информация", "Information", "Informacije"),
    siteSection: tr("Раздел", "Section", "Odjeljak"),
    mainNavigation: tr("Основная навигация", "Main navigation", "Glavna navigacija"),
    country: tr("Страна", "Country", "Država"),
    language: tr("Язык", "Language", "Jezik"),
    services: terms.services,
    close: tr("Закрыть", "Close", "Zatvori"),
    backHome: tr("На главную", "Back home", "Na početnu"),
    loading: tr("Загрузка…", "Loading…", "Učitavanje…"),
    error: tr("Ошибка загрузки", "Failed to load", "Greška pri učitavanju"),
    retry: tr("Повторить", "Try again", "Pokušajte ponovo"),
    account: terms.account,
    appError: tr(
      "Не удалось открыть страницу",
      "Unable to open the page",
      "Nije moguće otvoriti stranicu",
    ),
    uiLink: tr("UI-компоненты", "UI components", "UI komponente"),
  };
  const countryNames = {
    montenegro: tr("Черногория", "Montenegro", "Crna Gora"),
    serbia: tr("Сербия", "Serbia", "Srbija"),
  } satisfies CountryNames;
  const serviceNames = {
    rentals: tr("Аренда жилья", "Home rentals", "Najam smještaja"),
    "home-repair": tr("Дом и ремонт", "Home repairs", "Kućne popravke"),
    "air-conditioning-appliances": tr(
      "Кондиционеры и техника",
      "AC and appliance services",
      "Klima-uređaji i tehnika",
    ),
    cleaning: tr(
      "Уборка и химчистка",
      "Cleaning and upholstery care",
      "Čišćenje i dubinsko pranje",
    ),
    "moving-delivery": tr("Переезды и доставка", "Moving and delivery", "Selidbe i dostava"),
    "car-service": tr("Автосервис", "Car services", "Auto-servis"),
    "property-care": tr("Присмотр за жильём", "Property care", "Briga o nekretnini"),
    "residence-visas-documents": tr(
      "ВНЖ, визы и документы",
      "Residence, visas and documents",
      "Boravak, vize i dokumenta",
    ),
    "car-sale-assistance": tr(
      "Помощь с продажей автомобиля",
      "Help selling your car",
      "Pomoć pri prodaji vozila",
    ),
    "business-support": tr("Помощь бизнесу", "Business support", "Podrška poslovanju"),
    "staff-recruitment": tr("Поиск сотрудников", "Find employees", "Pronalaženje zaposlenih"),
    "other-services": tr(
      "Помощь с нестандартной задачей",
      "Help with a custom task",
      "Pomoć za poseban zadatak",
    ),
  };
  return { forms, terms, translation, countryNames, cityNames, serviceNames };
}
export const glossary = createGlossary();

// Only development components register this namespace.
export function createDevelopmentGlossary({ forms, terms } = glossary) {
  const { ru, en, me, telegram, email } = forms;
  return {
    pages: tr("Страницы", "Pages", "Stranice"),
    demoCode: tr("Демо-код {{code}}", "Demo code {{code}}", "Demo kod {{code}}"),
    ui: tr("Компоненты", "Components", "Komponente"),
    palette: tr("Палитра", "Palette", "Paleta"),
    colourDetails: tr("Цвета интерфейса", "Interface colours", "Boje interfejsa"),
    typography: tr("Типографика", "Typography", "Tipografija"),
    dimensions: tr("Размеры и эффекты", "Sizes and effects", "Dimenzije i efekti"),
    states: tr("Состояния кнопок", "Button states", "Stanja dugmadi"),
    controls: tr("Интерактивные примеры", "Interactive examples", "Interaktivni primjeri"),
    editStyles: tr("Общие стили", "Shared styles", "Zajednički stilovi"),
    lightSurface: tr("Светлый фон", "Light surface", "Svijetla pozadina"),
    darkSurface: tr("Тёмный фон", "Dark surface", "Tamna pozadina"),
    primaryColor: tr("Основной цвет", "Primary colour", "Osnovna boja"),
    secondaryColor: tr("Дополнительный цвет", "Secondary colour", "Dodatna boja"),
    linkSample: tr("Ссылка", "Link", "Link"),
    linkHover: tr("Ссылка при наведении", "Link on hover", "Link pri prelasku mišem"),
    backgrounds: tr(
      "Фоны, текст и границы",
      "Backgrounds, text and borders",
      "Pozadine, tekst i ivice",
    ),
    interactions: tr("Элементы управления", "Controls", "Kontrole"),
    feedback: tr("Сообщения", "Feedback", "Poruke"),
    successSample: tr("Изменения сохранены", "Changes saved", "Izmjene su sačuvane"),
    warningSample: tr("Проверьте данные", "Check your details", "Provjerite podatke"),
    errorSample: tr("Не удалось сохранить", "Could not save changes", "Čuvanje nije uspjelo"),
    typeHeadings: tr("Заголовки", "Headings", "Naslovi"),
    typeBody: tr("Основной текст", "Body text", "Osnovni tekst"),
    typeSample: tr("Уборка квартиры", "Apartment cleaning", "Čišćenje stana"),
    bodySample: tr(
      "Укажите площадь и удобное время для уборки.",
      "Enter the floor area and a convenient time for cleaning.",
      "Navedite površinu i vrijeme koje vam odgovara za čišćenje.",
    ),
    typeScale: tr("Размеры текста", "Text sizes", "Veličine teksta"),
    spacing: tr("Отступы", "Spacing", "Razmaci"),
    shapes: tr("Скругления и тени", "Corners and shadows", "Uglovi i sjenke"),
    primary: tr("Основная", "Primary", "Osnovno"),
    outline: tr("Контурная", "Outline", "Sa ivicom"),
    text: tr("Текстовая", "Text", "Tekstualno"),
    danger: tr("Опасная", "Danger", "Opasno"),
    hover: tr("Наведение", "Hover", "Prelazak mišem"),
    defaultState: tr("Обычный вид", "Default", "Početno stanje"),
    fieldHint: tr(
      "Так вас увидят другие пользователи",
      "Other users will see this name",
      "Drugi korisnici će vidjeti ovo ime",
    ),
    unavailableLink: tr("Недоступная ссылка", "Disabled link", "Nedostupan link"),
    unavailableChoice: tr("Вариант недоступен", "Unavailable option", "Nedostupna opcija"),
    mocks: tr("Моки", "Mock data", "Testni podaci"),
    buttons: tr("Кнопки", "Buttons", "Dugmad"),
    divider: tr("Разделитель", "Divider", "Razdjelnik"),
    openDialog: tr("Открыть окно", "Open dialog", "Otvori dijalog"),
    enable: tr("Включить поля", "Enable fields", "Omogući polja"),
    disable: tr("Отключить поля", "Disable fields", "Onemogući polja"),
    all: tr("Выбрать всё", "Select all", "Izaberi sve"),
    none: tr("Снять выбор", "Clear selection", "Poništi izbor"),
    busy: tr("Загрузка", "Loading", "Učitavanje"),
    disabled: tr("Недоступно", "Disabled", "Nedostupno"),
    size: tr("Размер кнопок", "Button size", "Veličina dugmadi"),
    normal: tr("Обычный", "Regular", "Standardna"),
    compact: tr("Компактный", "Compact", "Kompaktna"),
    channels: tr("Каналы уведомлений", "Notification channels", "Kanali za obavještenja"),
    telegram: tr(telegram, telegram, telegram),
    email: terms["auth.email_label"],
    dialog: tr("Диалоговое окно", "Dialog", "Dijalog"),
    selected: tr(
      "Выбрано каналов уведомлений — <amount>{{count}}</amount>.",
      "Selected notification channels — <amount>{{count}}</amount>.",
      "Broj izabranih kanala za obavještenja — <amount>{{count}}</amount>.",
    ),
    done: tr("Готово", "Done", "Gotovo"),
    fields: tr("Поля формы", "Form fields", "Polja obrasca"),
    name: tr("Имя", "Name", "Ime"),
    exampleName: tr("Анна", "Anna", "Ana"),
    comment: tr("Комментарий", "Comment", "Komentar"),
    message: tr("Текст сообщения", "Your message", "Tekst poruke"),
    exampleError: tr(
      "Пример сообщения об ошибке",
      "Sample error message",
      "Primjer poruke o grešci",
    ),
    links: tr("Ссылки и меню", "Links and menus", "Linkovi i meniji"),
    sections: tr("Разделы", "Sections", "Odjeljci"),
    choice: tr("Выбор", "Choices", "Izbor"),
    urgent: tr("Срочно", "Urgent", "Hitno"),
    noCall: tr("Без звонка", "No calls", "Bez poziva"),
    when: tr("Срок", "When", "Rok"),
    today: tr("Сегодня", "Today", "Danas"),
    tomorrow: tr("Завтра", "Tomorrow", "Sjutra"),
    accordion: tr("Аккордеон", "Accordion", "Harmonika"),
    how: tr(
      `Как оставить ${ru.request.object}?`,
      `How do I submit a ${en.request.one}?`,
      `Kako da pošaljem ${me.request.one}?`,
    ),
    instructions: tr(
      "Выберите услугу, укажите город и опишите задачу.",
      "Choose a service, enter your city and describe the job.",
      "Izaberite uslugu, navedite grad i opišite zadatak.",
    ),
    status: tr(
      "Где проверить статус?",
      "Where can I check the status?",
      "Gdje mogu da provjerim status?",
    ),
    development: tr("Разработка", "Development", "Razvoj"),
    scenarios: tr("Сценарии", "Scenarios", "Scenariji"),
    currentSession: tr("Текущая сессия", "Current session", "Trenutna sesija"),
    currentSessionHint: tr(
      "Меняет пользователя сразу, без формы входа.",
      "Switch users immediately without the sign-in form.",
      "Odmah promijenite korisnika bez obrasca za prijavu.",
    ),
    loginProfile: tr("Роли при входе", "Roles at sign-in", "Uloge pri prijavi"),
    loginProfileHint: tr(
      `Для входа и регистрации через ${telegram} или ${cap(email)}. Выбор сохраняется до сброса или обновления страницы.`,
      `For sign-in and registration via ${telegram} or ${cap(email)}. The selection lasts until reset or reload.`,
      `Za prijavu i registraciju putem ${telegram} ili ${cap(email)}. Izbor važi do resetovanja ili osvježavanja stranice.`,
    ),
    response: tr("Ответ API для данных", "API response for data", "API odgovor za podatke"),
    delay: tr("Задержка ответа", "Response delay", "Kašnjenje odgovora"),
    duration: tr("{{ms}} мс", "{{ms}} ms", "{{ms}} ms"),
    reset: tr("Сбросить", "Reset", "Resetuj"),
    source: tr("Источник", "Source", "Izvor"),
    testRequest: tr(
      `Тестовая ${ru.request.one}`,
      `Test ${en.request.one}`,
      `Probni ${me.request.one}`,
    ),
    sampleRequest: tr(
      "Например, собрать шкаф",
      "For example, assemble a wardrobe",
      "Na primjer, sastaviti ormar",
    ),
    add: tr("Добавить", "Add", "Dodaj"),
    createError: tr(
      `Не удалось создать ${ru.request.object}`,
      `Could not create ${en.request.one}`,
      `${cap(me.request.one)} nije poslat`,
    ),
    httpStatus: tr("HTTP {{status}}", "HTTP {{status}}", "HTTP {{status}}"),
    noData: tr("Нет данных", "No data", "Nema podataka"),
    sources: {
      requests: tr(cap(ru.request.many), cap(en.request.many), cap(me.request.many)),
      companies: tr(
        cap(ru.rentalCompany.many),
        `Rental ${en.companies}`,
        cap(me.rentalCompany.many),
      ),
      bookings: tr("Бронирования", "Bookings", "Rezervacije"),
      session: tr("Сессия", "Session", "Sesija"),
    },
    profiles: {
      auto: tr("По данным аккаунта", "Use account roles", "Prema nalogu"),
      guest: tr("Гость", "Guest", "Gost"),
      history: tr(
        `Гость с ${ru.request.with}`,
        `Guest with ${en.request.many}`,
        `Gost sa ${me.request.with}`,
      ),
      customer: terms.customer,
      provider: terms.provider,
      incomplete: tr(
        `${cap(ru.provider.one)} · без профиля`,
        `${cap(en.provider.short)} · no profile`,
        `${cap(me.provider.one)} · bez profila`,
      ),
      pending: tr(
        `${cap(ru.provider.one)} · на проверке`,
        `${cap(en.provider.short)} · under review`,
        `${cap(me.provider.one)} · na provjeri`,
      ),
      suspended: tr(
        `${cap(ru.provider.one)} · приостановка`,
        `${cap(en.provider.short)} · suspended`,
        `${cap(me.provider.one)} · obustava`,
      ),
      company: tr(cap(ru.rentalCompany.one), `Rental ${en.company}`, cap(me.rentalCompany.one)),
      admin: terms.manager,
    },
    modes: {
      normal: tr("Обычный ответ", "Normal response", "Uobičajeni odgovor"),
      empty: tr("Пустой список", "Empty list", "Prazna lista"),
      many: tr("Много данных", "Long list", "Duga lista"),
      error: tr("Ошибка 500", "Error 500", "Greška 500"),
      forbidden: tr("Доступ запрещён", "Forbidden", "Pristup zabranjen"),
      offline: tr("Нет сети", "Offline", "Nema mreže"),
    },
    exampleEmail: tr("demo@", "demo@", "demo@"),
  };
}
