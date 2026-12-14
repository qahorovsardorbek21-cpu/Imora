import { listMarketKeyOptions } from "./marketplacePricing.js";
import { allowedRegions } from "./unitConversion.js";
import {
  findProviderByPhone,
  generateReadablePassword,
  listProviderListingsByPhone,
  normalizeTelegramPhone,
  registerProviderListingFromTelegram
} from "../repositories/telegramRepository.js";

const regions = allowedRegions.filter(region => region !== "default");

const TEXT = {
  uz: {
    chooseLang: "Assalomu alaykum! Imora / BuildAI botiga xush kelibsiz.\nTilni tanlang / Выберите язык:",
    welcome: "Imora hamkorlar boti!\n\nBu yerda saytga kirmasdan turib maxsus texnika ijarasi yoki quruvchi/usta xizmatini ro‘yxatdan o‘tkazishingiz mumkin. E’loningiz darhol marketga chiqadi va saytdagi shaxsiy kabinetga kirish ochiladi.",
    btnEquipment: "🚜 Texnika egasi (Ijara)",
    btnService: "👷 Quruvchi / Usta",
    btnMyListings: "📋 Mening e’lonlarim",
    btnChangeLang: "🌐 Til / Язык",
    btnCancel: "❌ Bekor qilish",
    btnSkip: "O‘tkazib yuborish",
    btnUseCategory: "Kategoriya nomini qo‘yish",
    btnGenPass: "🔐 Avto-parol yaratish",
    btnSharePhone: "📱 Telefon raqamni yuborish",
    btnConfirm: "✅ Tasdiqlash va joylash",
    askCategoryEq: "1/8. Texnika turini tanlang:",
    askCategorySrv: "1/8. Qurilish yo‘nalishingizni tanlang:",
    askCity: "2/8. Qaysi hududda ishlaysiz?",
    askName: "3/8. Ismingiz yoki kompaniya nomini kiriting (masalan: Sardor Texnika Servis):",
    askTitle: "4/8. E’lon sarlavhasini kiriting (masalan: Ekskavator JCB 3CX yoki G‘isht teruvchi brigada):",
    askPrice: "5/8. Narxni kiriting (faqat raqam, so‘mda — birlik: {unit}):\nMasalan: 1200000",
    invalidPrice: "Iltimos, to‘g‘ri narx kiriting (kamida 1000 so‘m, faqat raqam).",
    askStock: "6/8. Nechta texnika yoki brigadangiz bor? (raqam kiriting yoki tugmani bosing):",
    invalidStock: "Iltimos, 1 dan katta butun son kiriting.",
    askNote: "7/8. Qisqa izoh yozing (tajriba, model, shartlar) yoki «O‘tkazib yuborish» tugmasini bosing:",
    defaultNote: "Telegram bot orqali ro‘yxatdan o‘tgan hamkor",
    askPhone: "8/8. Telefon raqamingizni yuboring — pastdagi «📱 Telefon raqamni yuborish» tugmasini bosing yoki +998901234567 ko‘rinishida yozing:",
    invalidPhone: "Telefon raqami noto‘g‘ri. Masalan: +998901234567",
    askPassword: "Saytdagi shaxsiy kabinetga kirish uchun parol o‘ylab toping (kamida 8 ta belgi) yoki avto-parol yarating:",
    invalidPassword: "Parol kamida 8 ta belgidan iborat bo‘lishi kerak.",
    existingAccountNote: "ℹ️ Bu raqam bilan hisob allaqachon mavjud — eski parolingiz saqlanib qoladi.",
    confirmTitle: "Ma’lumotlarni tekshiring:",
    roleEq: "Maxsus texnika ijarasi",
    roleSrv: "Quruvchi / usta xizmati",
    cancelled: "Jarayon bekor qilindi.",
    success: "✅ Tabriklaymiz! Siz ro‘yxatdan o‘tdingiz va e’loningiz marketga chiqdi (VERIFIED).\n\n🆔 E’lon ID: {listingId}\n📌 Nomi: {title}\n💰 Narx: {price} so‘m / {unit}\n📍 Hudud: {city}",
    loginNew: "\n\n🔑 Saytga kirish ma’lumotlari:\n🌐 Sayt: {url}\n📱 Telefon: {phone}\n🔒 Parol: {password}\nRol: Usta / sotuvchi / ijara beruvchi",
    loginExisting: "\n\n🔑 Saytdagi kabinetga kirish:\n🌐 Sayt: {url}\n📱 Telefon: {phone}\n🔒 Parol: avvalgi parolingiz",
    askMyPhone: "E’lonlaringizni ko‘rish uchun telefon raqamingizni yuboring:",
    noListings: "Bu raqam bo‘yicha hali e’lon topilmadi.",
    myListingsHeader: "📋 Sizning oxirgi e’lonlaringiz ({phone}):\n\n",
    errorGeneric: "Xatolik yuz berdi: {error}"
  },
  ru: {
    chooseLang: "Assalomu alaykum! Добро пожаловать в бот Imora / BuildAI.\nTilni tanlang / Выберите язык:",
    welcome: "Бот для партнёров Imora!\n\nЗдесь владельцы спецтехники и строители могут зарегистрироваться без входа на сайт. Объявление сразу попадёт на витрину маркета, а также откроется доступ в личный кабинет на сайте.",
    btnEquipment: "🚜 Владелец спецтехники",
    btnService: "👷 Строитель / Мастер",
    btnMyListings: "📋 Мои объявления",
    btnChangeLang: "🌐 Til / Язык",
    btnCancel: "❌ Отмена",
    btnSkip: "Пропустить",
    btnUseCategory: "Использовать название категории",
    btnGenPass: "🔐 Сгенерировать пароль",
    btnSharePhone: "📱 Отправить номер телефона",
    btnConfirm: "✅ Подтвердить и опубликовать",
    askCategoryEq: "1/8. Выберите тип спецтехники:",
    askCategorySrv: "1/8. Выберите специализацию:",
    askCity: "2/8. В каком регионе вы работаете?",
    askName: "3/8. Введите ваше имя или название компании (например: Sardor Texnika Servis):",
    askTitle: "4/8. Введите название объявления (например: Экскаватор JCB 3CX или Бригада каменщиков):",
    askPrice: "5/8. Укажите цену (только число, в сумах за {unit}):\nНапример: 1200000",
    invalidPrice: "Пожалуйста, введите корректную цену (минимум 1000 сум, только цифры).",
    askStock: "6/8. Сколько единиц техники или бригад доступно? (введите число или выберите кнопку):",
    invalidStock: "Введите целое число от 1 и выше.",
    askNote: "7/8. Добавьте короткое описание (опыт, модель, условия) или нажмите «Пропустить»:",
    defaultNote: "Партнёр зарегистрирован через Telegram-бота",
    askPhone: "8/8. Отправьте номер телефона — нажмите кнопку «📱 Отправить номер телефона» ниже или введите вручную (+998901234567):",
    invalidPhone: "Неверный формат номера. Пример: +998901234567",
    askPassword: "Придумайте пароль для входа в личный кабинет на сайте (минимум 8 символов) или сгенерируйте автоматически:",
    invalidPassword: "Пароль должен содержать минимум 8 символов.",
    existingAccountNote: "ℹ️ Аккаунт с этим номером уже существует — ваш текущий пароль сохранится.",
    confirmTitle: "Проверьте данные перед публикацией:",
    roleEq: "Аренда спецтехники",
    roleSrv: "Строитель / мастер",
    cancelled: "Регистрация отменена.",
    success: "✅ Готово! Вы зарегистрированы, а объявление уже опубликовано на маркете (VERIFIED).\n\n🆔 ID объявления: {listingId}\n📌 Название: {title}\n💰 Цена: {price} сум / {unit}\n📍 Регион: {city}",
    loginNew: "\n\n🔑 Данные для входа на сайт:\n🌐 Сайт: {url}\n📱 Телефон: {phone}\n🔒 Пароль: {password}\nРоль: Usta / sotuvchi / ijara beruvchi",
    loginExisting: "\n\n🔑 Вход в личный кабинет:\n🌐 Сайт: {url}\n📱 Телефон: {phone}\n🔒 Пароль: ваш прежний пароль",
    askMyPhone: "Чтобы посмотреть ваши объявления, отправьте номер телефона:",
    noListings: "По этому номеру пока нет объявлений.",
    myListingsHeader: "📋 Ваши последние объявления ({phone}):\n\n",
    errorGeneric: "Произошла ошибка: {error}"
  }
};

const state = {
  running: false,
  stopping: false,
  token: "",
  botUsername: "",
  lastError: "",
  offset: 0,
  sessions: new Map(),
  loopPromise: null
};

function t(lang, key, vars = {}) {
  const dict = TEXT[lang] || TEXT.uz;
  let template = dict[key] || TEXT.uz[key] || key;
  for (const [varKey, val] of Object.entries(vars)) {
    template = template.replaceAll(`{${varKey}}`, String(val ?? ""));
  }
  return template;
}

function getSession(chatId) {
  const key = String(chatId);
  if (!state.sessions.has(key)) {
    state.sessions.set(key, {
      lang: "uz",
      step: "choose_lang",
      draft: {},
      lastVerifiedPhone: ""
    });
  }
  return state.sessions.get(key);
}

function publicWebUrl() {
  const explicit = String(process.env.PUBLIC_WEB_URL || "").trim();
  if (explicit) return explicit;
  const port = Number(process.env.PORT || 3000);
  return `http://localhost:${port}`;
}

async function tgCall(method, payload = null, { timeoutMs = 15000 } = {}) {
  const url = `https://api.telegram.org/bot${state.token}/${method}`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload || {}),
      signal: controller.signal
    });
    const data = await response.json();
    if (!data.ok) {
      throw new Error(data.description || `Telegram API error (${method})`);
    }
    return data.result;
  } finally {
    clearTimeout(timer);
  }
}

async function sendMessage(chatId, text, replyMarkup = undefined) {
  const payload = { chat_id: chatId, text };
  if (replyMarkup) payload.reply_markup = replyMarkup;
  return tgCall("sendMessage", payload);
}

async function answerCallback(callbackQueryId, text = "") {
  return tgCall("answerCallbackQuery", {
    callback_query_id: callbackQueryId,
    ...(text ? { text } : {})
  }).catch(() => null);
}

function langKeyboard() {
  return {
    inline_keyboard: [
      [
        { text: "🇺🇿 O‘zbekcha", callback_data: "lang:uz" },
        { text: "🇷🇺 Русский", callback_data: "lang:ru" }
      ]
    ]
  };
}

function mainMenuKeyboard(lang) {
  return {
    inline_keyboard: [
      [{ text: t(lang, "btnEquipment"), callback_data: "role:equipment" }],
      [{ text: t(lang, "btnService"), callback_data: "role:service" }],
      [{ text: t(lang, "btnMyListings"), callback_data: "menu:my" }],
      [{ text: t(lang, "btnChangeLang"), callback_data: "menu:lang" }]
    ]
  };
}

function categoryKeyboard(type, lang) {
  const options = listMarketKeyOptions()[type] || [];
  const rows = [];
  for (let i = 0; i < options.length; i += 2) {
    rows.push(
      options.slice(i, i + 2).map(option => ({
        text: `${option.label} (${option.unit})`,
        callback_data: `cat:${option.key}`
      }))
    );
  }
  rows.push([{ text: t(lang, "btnCancel"), callback_data: "wizard:cancel" }]);
  return { inline_keyboard: rows };
}

function cityKeyboard(lang) {
  const rows = [];
  for (let i = 0; i < regions.length; i += 2) {
    rows.push(
      regions.slice(i, i + 2).map(city => ({
        text: city,
        callback_data: `city:${city}`
      }))
    );
  }
  rows.push([{ text: t(lang, "btnCancel"), callback_data: "wizard:cancel" }]);
  return { inline_keyboard: rows };
}

function cancelKeyboard(lang) {
  return { inline_keyboard: [[{ text: t(lang, "btnCancel"), callback_data: "wizard:cancel" }]] };
}

function phoneReplyKeyboard(lang) {
  return {
    keyboard: [
      [{ text: t(lang, "btnSharePhone"), request_contact: true }],
      [{ text: t(lang, "btnCancel") }]
    ],
    resize_keyboard: true,
    one_time_keyboard: true
  };
}

async function sendMainMenu(chatId, session) {
  session.step = "menu";
  session.draft = {};
  await sendMessage(chatId, t(session.lang, "welcome"), mainMenuKeyboard(session.lang));
}

async function startWizard(chatId, session, type) {
  session.step = "choose_category";
  session.draft = { type };
  const promptKey = type === "equipment" ? "askCategoryEq" : "askCategorySrv";
  await sendMessage(chatId, t(session.lang, promptKey), categoryKeyboard(type, session.lang));
}

async function showConfirmation(chatId, session) {
  session.step = "confirm";
  const d = session.draft;
  const lang = session.lang;
  const roleLabel = d.type === "equipment" ? t(lang, "roleEq") : t(lang, "roleSrv");
  const lines = [
    t(lang, "confirmTitle"),
    "",
    `• ${lang === "ru" ? "Направление" : "Yo‘nalish"}: ${roleLabel}`,
    `• ${lang === "ru" ? "Категория" : "Kategoriya"}: ${d.categoryLabel}`,
    `• ${lang === "ru" ? "Регион" : "Hudud"}: ${d.city}`,
    `• ${lang === "ru" ? "Имя / компания" : "Ism / kompaniya"}: ${d.business}`,
    `• ${lang === "ru" ? "Название" : "Nomi"}: ${d.title}`,
    `• ${lang === "ru" ? "Цена" : "Narx"}: ${Number(d.price).toLocaleString("ru-RU")} / ${d.unit}`,
    `• ${lang === "ru" ? "Количество" : "Miqdor"}: ${d.stock}`,
    `• ${lang === "ru" ? "Описание" : "Izoh"}: ${d.note}`,
    `• ${lang === "ru" ? "Телефон" : "Telefon"}: ${d.phone}`
  ];
  if (d.hasExistingPassword) {
    lines.push("", t(lang, "existingAccountNote"));
  }
  await sendMessage(chatId, lines.join("\n"), {
    inline_keyboard: [
      [{ text: t(lang, "btnConfirm"), callback_data: "wizard:confirm" }],
      [{ text: t(lang, "btnCancel"), callback_data: "wizard:cancel" }]
    ]
  });
}

async function handlePhoneInput(chatId, session, rawPhone, contactVerified) {
  const phone = normalizeTelegramPhone(rawPhone);
  if (!phone) {
    await sendMessage(chatId, t(session.lang, "invalidPhone"), phoneReplyKeyboard(session.lang));
    return;
  }

  session.lastVerifiedPhone = phone;

  if (session.step === "my_phone") {
    await sendMessage(chatId, "⏳ ...", { remove_keyboard: true });
    await showMyListings(chatId, session, phone);
    return;
  }

  session.draft.phone = phone;
  session.draft.contactVerified = Boolean(contactVerified);

  const existing = await findProviderByPhone(phone);
  await sendMessage(chatId, `📱 ${phone}`, { remove_keyboard: true });

  if (existing?.accountStatus === "SUSPENDED") {
    await sendMessage(chatId, t(session.lang, "errorGeneric", { error: "Account suspended" }));
    await sendMainMenu(chatId, session);
    return;
  }

  if (existing?.hasPassword) {
    session.draft.hasExistingPassword = true;
    await showConfirmation(chatId, session);
    return;
  }

  session.draft.hasExistingPassword = false;
  session.step = "enter_password";
  await sendMessage(chatId, t(session.lang, "askPassword"), {
    inline_keyboard: [
      [{ text: t(session.lang, "btnGenPass"), callback_data: "pass:generate" }],
      [{ text: t(session.lang, "btnCancel"), callback_data: "wizard:cancel" }]
    ]
  });
}

async function showMyListings(chatId, session, phone) {
  const listings = await listProviderListingsByPhone(phone);
  if (!listings.length) {
    await sendMessage(chatId, t(session.lang, "noListings"), mainMenuKeyboard(session.lang));
    session.step = "menu";
    return;
  }
  const body = listings.map((item, idx) =>
    `${idx + 1}. ${item.title} (${item.status})\n   ${Number(item.price).toLocaleString("ru-RU")} / ${item.unit} · ${item.city} · stock: ${item.stock}`
  ).join("\n\n");
  await sendMessage(chatId, t(session.lang, "myListingsHeader", { phone }) + body, mainMenuKeyboard(session.lang));
  session.step = "menu";
}

async function finalizeRegistration(chatId, session, fromUser) {
  const d = session.draft;
  const result = await registerProviderListingFromTelegram({
    name: d.name,
    business: d.business,
    phone: d.phone,
    password: d.password,
    city: d.city,
    type: d.type,
    marketKey: d.marketKey,
    title: d.title,
    price: d.price,
    unit: d.unit,
    stock: d.stock,
    note: d.note,
    telegramUsername: fromUser?.username || "",
    telegramUserId: fromUser?.id || chatId,
    contactVerified: d.contactVerified
  });

  const url = publicWebUrl();
  let text = t(session.lang, "success", {
    listingId: result.listing.id,
    title: result.listing.title,
    price: Number(result.listing.price).toLocaleString("ru-RU"),
    unit: result.listing.unit,
    city: result.listing.city
  });

  text += result.passwordCreated
    ? t(session.lang, "loginNew", { url, phone: result.user.phone, password: d.password })
    : t(session.lang, "loginExisting", { url, phone: result.user.phone });

  session.step = "menu";
  session.draft = {};
  await sendMessage(chatId, text, mainMenuKeyboard(session.lang));
}

async function handleCallbackQuery(query) {
  const chatId = query.message?.chat?.id;
  if (!chatId) return;
  const session = getSession(chatId);
  const data = String(query.data || "");

  await answerCallback(query.id);

  if (data.startsWith("lang:")) {
    session.lang = data === "lang:ru" ? "ru" : "uz";
    await sendMainMenu(chatId, session);
    return;
  }

  if (data === "menu:lang") {
    session.step = "choose_lang";
    await sendMessage(chatId, t(session.lang, "chooseLang"), langKeyboard());
    return;
  }

  if (data === "wizard:cancel") {
    session.draft = {};
    await sendMessage(chatId, t(session.lang, "cancelled"), { remove_keyboard: true });
    await sendMainMenu(chatId, session);
    return;
  }

  if (data === "role:equipment" || data === "role:service") {
    await startWizard(chatId, session, data === "role:equipment" ? "equipment" : "service");
    return;
  }

  if (data === "menu:my") {
    if (session.lastVerifiedPhone) {
      await showMyListings(chatId, session, session.lastVerifiedPhone);
    } else {
      session.step = "my_phone";
      await sendMessage(chatId, t(session.lang, "askMyPhone"), phoneReplyKeyboard(session.lang));
    }
    return;
  }

  if (data.startsWith("cat:") && session.step === "choose_category") {
    const key = data.slice(4);
    const options = listMarketKeyOptions()[session.draft.type] || [];
    const option = options.find(entry => entry.key === key);
    if (!option) return;
    session.draft.marketKey = option.key;
    session.draft.categoryLabel = option.label;
    session.draft.unit = option.unit;
    session.step = "choose_city";
    await sendMessage(chatId, t(session.lang, "askCity"), cityKeyboard(session.lang));
    return;
  }

  if (data.startsWith("city:") && session.step === "choose_city") {
    const city = data.slice(5);
    if (!regions.includes(city)) return;
    session.draft.city = city;
    session.step = "enter_name";
    await sendMessage(chatId, t(session.lang, "askName"), cancelKeyboard(session.lang));
    return;
  }

  if (data === "title:default" && session.step === "enter_title") {
    session.draft.title = session.draft.categoryLabel;
    session.step = "enter_price";
    await sendMessage(chatId, t(session.lang, "askPrice", { unit: session.draft.unit }), cancelKeyboard(session.lang));
    return;
  }

  if (data.startsWith("stock:") && session.step === "enter_stock") {
    const stock = Number(data.slice(6));
    if (!Number.isInteger(stock) || stock < 1) return;
    session.draft.stock = stock;
    session.step = "enter_note";
    await sendMessage(chatId, t(session.lang, "askNote"), {
      inline_keyboard: [
        [{ text: t(session.lang, "btnSkip"), callback_data: "note:skip" }],
        [{ text: t(session.lang, "btnCancel"), callback_data: "wizard:cancel" }]
      ]
    });
    return;
  }

  if (data === "note:skip" && session.step === "enter_note") {
    session.draft.note = t(session.lang, "defaultNote");
    session.step = "enter_phone";
    await sendMessage(chatId, t(session.lang, "askPhone"), phoneReplyKeyboard(session.lang));
    return;
  }

  if (data === "pass:generate" && session.step === "enter_password") {
    session.draft.password = generateReadablePassword();
    await showConfirmation(chatId, session);
    return;
  }

  if (data === "wizard:confirm" && session.step === "confirm") {
    try {
      await finalizeRegistration(chatId, session, query.from);
    } catch (error) {
      await sendMessage(chatId, t(session.lang, "errorGeneric", { error: error.message }));
      await sendMainMenu(chatId, session);
    }
  }
}

async function handleTextOrContactMessage(message) {
  const chatId = message.chat?.id;
  if (!chatId) return;
  const session = getSession(chatId);
  const text = String(message.text || "").trim();

  if (text === "/start") {
    session.step = "choose_lang";
    session.draft = {};
    await sendMessage(chatId, t(session.lang, "chooseLang"), langKeyboard());
    return;
  }

  if (text === "/cancel" || text === t("uz", "btnCancel") || text === t("ru", "btnCancel")) {
    session.draft = {};
    await sendMessage(chatId, t(session.lang, "cancelled"), { remove_keyboard: true });
    await sendMainMenu(chatId, session);
    return;
  }

  if (text === "/register") {
    await sendMainMenu(chatId, session);
    return;
  }

  if (text === "/my") {
    if (session.lastVerifiedPhone) {
      await showMyListings(chatId, session, session.lastVerifiedPhone);
    } else {
      session.step = "my_phone";
      await sendMessage(chatId, t(session.lang, "askMyPhone"), phoneReplyKeyboard(session.lang));
    }
    return;
  }

  if (text === "/help") {
    await sendMainMenu(chatId, session);
    return;
  }

  if (message.contact?.phone_number) {
    if (session.step !== "enter_phone" && session.step !== "my_phone") {
      const phone = normalizeTelegramPhone(message.contact.phone_number);
      if (phone) session.lastVerifiedPhone = phone;
      await sendMessage(chatId, `📱 ${phone || message.contact.phone_number}`, { remove_keyboard: true });
      await sendMainMenu(chatId, session);
      return;
    }
    await handlePhoneInput(chatId, session, message.contact.phone_number, true);
    return;
  }

  if (session.step === "enter_name") {
    if (text.length < 2) {
      await sendMessage(chatId, t(session.lang, "askName"), cancelKeyboard(session.lang));
      return;
    }
    session.draft.name = text.slice(0, 80);
    session.draft.business = text.slice(0, 80);
    session.step = "enter_title";
    await sendMessage(chatId, t(session.lang, "askTitle"), {
      inline_keyboard: [
        [{ text: `${t(session.lang, "btnUseCategory")}: ${session.draft.categoryLabel}`, callback_data: "title:default" }],
        [{ text: t(session.lang, "btnCancel"), callback_data: "wizard:cancel" }]
      ]
    });
    return;
  }

  if (session.step === "enter_title") {
    if (text.length < 2) {
      await sendMessage(chatId, t(session.lang, "askTitle"), cancelKeyboard(session.lang));
      return;
    }
    session.draft.title = text.slice(0, 120);
    session.step = "enter_price";
    await sendMessage(chatId, t(session.lang, "askPrice", { unit: session.draft.unit }), cancelKeyboard(session.lang));
    return;
  }

  if (session.step === "enter_price") {
    const cleaned = Number(text.replace(/[\s,_]/g, ""));
    if (!Number.isFinite(cleaned) || cleaned < 1000 || cleaned > 100000000000) {
      await sendMessage(chatId, t(session.lang, "invalidPrice"), cancelKeyboard(session.lang));
      return;
    }
    session.draft.price = Math.round(cleaned);
    session.step = "enter_stock";
    await sendMessage(chatId, t(session.lang, "askStock"), {
      inline_keyboard: [
        [
          { text: "1", callback_data: "stock:1" },
          { text: "2", callback_data: "stock:2" },
          { text: "3", callback_data: "stock:3" },
          { text: "5", callback_data: "stock:5" }
        ],
        [{ text: t(session.lang, "btnCancel"), callback_data: "wizard:cancel" }]
      ]
    });
    return;
  }

  if (session.step === "enter_stock") {
    const stock = Number(text.replace(/\s+/g, ""));
    if (!Number.isInteger(stock) || stock < 1 || stock > 100000) {
      await sendMessage(chatId, t(session.lang, "invalidStock"), cancelKeyboard(session.lang));
      return;
    }
    session.draft.stock = stock;
    session.step = "enter_note";
    await sendMessage(chatId, t(session.lang, "askNote"), {
      inline_keyboard: [
        [{ text: t(session.lang, "btnSkip"), callback_data: "note:skip" }],
        [{ text: t(session.lang, "btnCancel"), callback_data: "wizard:cancel" }]
      ]
    });
    return;
  }

  if (session.step === "enter_note") {
    session.draft.note = text ? text.slice(0, 350) : t(session.lang, "defaultNote");
    session.step = "enter_phone";
    await sendMessage(chatId, t(session.lang, "askPhone"), phoneReplyKeyboard(session.lang));
    return;
  }

  if (session.step === "enter_phone" || session.step === "my_phone") {
    await handlePhoneInput(chatId, session, text, false);
    return;
  }

  if (session.step === "enter_password") {
    if (text.length < 8) {
      await sendMessage(chatId, t(session.lang, "invalidPassword"), {
        inline_keyboard: [
          [{ text: t(session.lang, "btnGenPass"), callback_data: "pass:generate" }],
          [{ text: t(session.lang, "btnCancel"), callback_data: "wizard:cancel" }]
        ]
      });
      return;
    }
    session.draft.password = text.slice(0, 64);
    await showConfirmation(chatId, session);
    return;
  }

  if (session.step === "choose_lang") {
    await sendMessage(chatId, t(session.lang, "chooseLang"), langKeyboard());
    return;
  }

  await sendMainMenu(chatId, session);
}

async function processUpdate(update) {
  if (update.callback_query) {
    await handleCallbackQuery(update.callback_query);
  } else if (update.message) {
    await handleTextOrContactMessage(update.message);
  }
}

async function pollLoop() {
  while (!state.stopping) {
    try {
      const updates = await tgCall(
        "getUpdates",
        {
          offset: state.offset,
          timeout: 25,
          allowed_updates: ["message", "callback_query"]
        },
        { timeoutMs: 35000 }
      );
      state.lastError = "";
      for (const update of updates) {
        state.offset = Math.max(state.offset, update.update_id + 1);
        await processUpdate(update).catch(error => {
          console.error("Telegram update error:", error.message);
        });
      }
    } catch (error) {
      if (state.stopping) break;
      state.lastError = error.message;
      console.error("Telegram polling error:", error.message);
      await new Promise(resolve => setTimeout(resolve, 4000));
    }
  }
}

/**
 * Starts Telegram bot long-polling when TELEGRAM_BOT_TOKEN is configured.
 */
export async function startTelegramBot() {
  const token = String(process.env.TELEGRAM_BOT_TOKEN || "").trim();
  if (!token) {
    return { configured: false, running: false, botUsername: "" };
  }
  if (state.running) {
    return getTelegramBotStatus();
  }

  state.token = token;
  state.stopping = false;
  state.lastError = "";

  try {
    const me = await tgCall("getMe");
    state.botUsername = me.username || "";
    await tgCall("deleteWebhook", { drop_pending_updates: false }).catch(() => null);
    await tgCall("setMyCommands", {
      commands: [
        { command: "start", description: "Boshlash / Начать" },
        { command: "register", description: "Ro‘yxatdan o‘tish / Регистрация" },
        { command: "my", description: "Mening e’lonlarim / Мои объявления" },
        { command: "cancel", description: "Bekor qilish / Отмена" }
      ]
    }).catch(() => null);

    state.running = true;
    state.loopPromise = pollLoop();
    console.log(`Telegram bot ulandi: @${state.botUsername}`);
    return getTelegramBotStatus();
  } catch (error) {
    state.running = false;
    state.lastError = error.message;
    console.error("Telegram bot ulanmadi:", error.message);
    return getTelegramBotStatus();
  }
}

export function stopTelegramBot() {
  state.stopping = true;
  state.running = false;
}

export function getTelegramBotStatus() {
  return {
    configured: Boolean(String(process.env.TELEGRAM_BOT_TOKEN || "").trim()),
    running: state.running,
    botUsername: state.botUsername || "",
    lastError: state.lastError || ""
  };
}
