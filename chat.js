(() => {
  const launcher = document.createElement("button");
  launcher.className = "travel-chat-launcher";
  launcher.type = "button";
  launcher.setAttribute("aria-label", "Chat with Noura, your Morocco travel buddy");
  launcher.setAttribute("aria-expanded", "false");
  launcher.setAttribute("aria-controls", "travel-chat-panel");
  launcher.innerHTML = '<span class="travel-chat-person" aria-hidden="true"><span class="travel-chat-hair"></span><span class="travel-chat-head"></span><span class="travel-chat-eye travel-chat-eye-left"></span><span class="travel-chat-eye travel-chat-eye-right"></span><span class="travel-chat-clip">✦</span></span><span class="travel-chat-launcher-label">Ask Noura</span>';

  const panel = document.createElement("section");
  panel.className = "travel-chat-panel";
  panel.id = "travel-chat-panel";
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-modal", "false");
  panel.setAttribute("aria-labelledby", "travel-chat-title");
  panel.hidden = true;
  panel.innerHTML = `
    <header class="travel-chat-header">
      <span class="travel-chat-person" aria-hidden="true"><span class="travel-chat-hair"></span><span class="travel-chat-head"></span><span class="travel-chat-eye travel-chat-eye-left"></span><span class="travel-chat-eye travel-chat-eye-right"></span><span class="travel-chat-clip">✦</span></span>
      <div class="travel-chat-heading"><h2 id="travel-chat-title">Noura <span>your offline Morocco buddy</span></h2><p><span class="travel-chat-online" aria-hidden="true"></span> A little local guide, always ready</p></div>
      <button class="travel-chat-icon-button travel-chat-clear" type="button" aria-label="Clear conversation" title="Clear conversation">↺</button>
      <button class="travel-chat-icon-button travel-chat-close" type="button" aria-label="Close chat">×</button>
    </header>
    <div class="travel-chat-log" role="log" aria-live="polite" aria-relevant="additions text" aria-label="Conversation with Noura"></div>
    <p class="travel-chat-status" role="status" aria-live="polite"></p>
    <form class="travel-chat-form">
      <label class="travel-chat-label" for="travel-chat-input">Your message</label>
      <textarea id="travel-chat-input" name="message" rows="1" maxlength="600" placeholder="Ask me about Morocco…" required></textarea>
      <button class="travel-chat-send" type="submit"><span>Send</span><span aria-hidden="true">➤</span></button>
    </form>
    <p class="travel-chat-disclaimer">Noura works offline using a built-in Morocco guide—no external AI or messages sent elsewhere. For current visa, travel and safety advice, check official sources.</p>`;
  document.body.append(launcher, panel);

  const log = panel.querySelector(".travel-chat-log");
  const status = panel.querySelector(".travel-chat-status");
  const form = panel.querySelector(".travel-chat-form");
  const input = panel.querySelector("#travel-chat-input");
  const clearButton = panel.querySelector(".travel-chat-clear");
  const closeButton = panel.querySelector(".travel-chat-close");
  let lastTopic = null;

  const topics = [
    {
      id: "greeting",
      phrases: ["hello", "hi", "hey", "salam", "salaam", "good morning", "good evening", "how are you"],
      keywords: ["hello", "hi", "hey", "salam", "salaam", "morning", "evening"],
      reply: "Salam! I'm Noura, your Morocco travel buddy ✨ Ask me about Moroccan food, cities, culture, Darija phrases, or planning a thoughtful visit. What are you curious about?"
    },
    {
      id: "safety",
      phrases: ["is it safe", "travel safety", "safety advice", "is morocco safe"],
      keywords: ["safe", "safety", "danger", "emergency", "scam"],
      reply: "Your wellbeing comes first, bestie 💛 I can share general travel tips, but I don't have live safety information. Check your government's current Morocco travel advisory and local authorities, and follow their advice while you're there."
    },
    {
      id: "visa",
      phrases: ["do i need a visa", "visa requirements", "entry requirements", "passport requirements"],
      keywords: ["visa", "passport", "entry", "immigration", "consulate"],
      reply: "Entry rules depend on your passport and can change, so I don't want to guess, lovely traveler! Check Morocco's official government or consular information and your own government's travel advice before booking."
    },
    {
      id: "world-cup",
      phrases: ["world cup", "world cup 2030", "fifa", "match day", "matchday", "football"],
      keywords: ["fifa", "football", "stadium", "tournament", "fixture", "match"],
      reply: "World Cup excitement! ⚽ Morocco is co-hosting the 2030 tournament with Portugal and Spain. The schedule, venues, and ticket rules may change, so check FIFA and official host sources for confirmed details. I can help with general Morocco city and culture ideas in the meantime!"
    },
    {
      id: "darija",
      phrases: ["how do you say", "darija phrases", "moroccan arabic", "learn darija", "hello in darija"],
      keywords: ["darija", "phrase", "pronounce", "arabic", "thank", "please", "shukran", "afak"],
      reply: "A few friendly Darija starters, ta-da! ✨ “Salam” means hello, “shukran” is thank you, and “afak” means please. Darija pronunciation varies, so a warm smile and a patient try go a long way."
    },
    {
      id: "amazigh",
      phrases: ["amazigh language", "berber language", "tamazight language"],
      keywords: ["amazigh", "tamazight", "berber", "tifinagh"],
      reply: "Morocco has several Amazigh languages, including Tarifit, Central Atlas Tamazight, and Tashelhit. Tamazight is also written in Tifinagh. Language and pronunciation vary between communities—there's no single phrase list for everyone."
    },
    {
      id: "tea",
      phrases: ["mint tea", "moroccan tea", "tea ceremony"],
      keywords: ["tea", "mint", "atay"],
      reply: "Moroccan mint tea is often sweet, poured from a height, and shared as a gesture of hospitality 🍵 If someone offers you a glass, it's a lovely moment to slow down and chat. Sweetness and recipes vary from home to home."
    },
    {
      id: "tagine",
      phrases: ["what is tagine", "tagine dish", "best tagine"],
      keywords: ["tagine", "tanjia", "pastilla", "bastilla", "couscous", "food", "foods", "dish", "dishes", "eat", "meal", "hungry", "cuisine", "restaurant"],
      reply: "Morocco's table is full of good things! Try a slow-cooked tagine, Friday couscous, sweet-savory pastilla, and mint tea. In Marrakech, look for tanjia; on the Atlantic coast, ask about the day's fish. Recipes and specialties vary by place and family, so asking what's local is part of the fun."
    },
    {
      id: "dietary",
      phrases: ["vegetarian food", "vegan food", "food allergies", "gluten free"],
      keywords: ["vegetarian", "vegan", "allergy", "allergies", "gluten", "dietary", "halal", "kosher"],
      reply: "Lots of Moroccan dishes use vegetables, grains, beans, and olive oil, but ingredients and kitchen practices vary. Tell the restaurant clearly about allergies or dietary needs before ordering; ask about broth, shared cookware, and cross-contact too. A translated allergy note can be handy!"
    },
    {
      id: "region-food",
      phrases: ["regional food", "food by region", "regional dishes", "local dishes"],
      keywords: ["region", "regional", "specialty", "specialties", "local dish"],
      reply: "A tiny regional tasting tour! Northern Morocco is known for bissara and coastal fish; Fes for festive pastilla; Marrakech for tanjia; the southeast for medfouna and dates; and the Souss for amlou and argan flavors. These are associations, not strict borders—food travels too!"
    },
    {
      id: "cities",
      phrases: ["where should i go", "best cities", "cities to visit", "what to see"],
      keywords: ["city", "cities", "marrakech", "fes", "fez", "rabat", "casablanca", "tangier", "chefchaouen", "essaouira", "meknes"],
      reply: "For a first trip, you could pair Marrakech's souks and gardens with the medina of Fes, then add coastal Essaouira or northern Tangier. Chefchaouen is a mountain-town favorite. Travel times are real, so leave breathing room rather than racing through every city 🌿"
    },
    {
      id: "culture",
      phrases: ["travel etiquette", "cultural etiquette", "what should i wear", "customs in morocco"],
      keywords: ["culture", "custom", "etiquette", "respect", "dress", "clothes", "bargain", "medina", "photograph", "photo"],
      reply: "A little courtesy makes travel sweeter 💛 Dress with the setting in mind, ask before photographing people, greet shopkeepers, and keep bargaining friendly and respectful. In a medina, take your time, be mindful of residents, and follow your host's lead."
    },
    {
      id: "transport",
      phrases: ["how to get around", "getting around morocco", "train travel", "travel between cities"],
      keywords: ["transport", "train", "oncf", "bus", "taxi", "drive", "driving", "car", "travel time"],
      reply: "Between major cities, trains can be a comfortable option; buses and taxis serve routes trains don't. Check current operators, schedules, and fares when planning—those details change. For medina lanes, a comfy pair of walking shoes is your bestie!"
    },
    {
      id: "money",
      phrases: ["what currency", "money in morocco", "pay by card"],
      keywords: ["currency", "money", "cash", "card", "dirham", "budget", "cost", "price"],
      reply: "Morocco's currency is the Moroccan dirham (MAD). Carrying some cash is useful, especially at smaller shops and markets, while card acceptance varies. I don't have live exchange rates or prices, so check your bank and current local information before you travel."
    },
    {
      id: "weather",
      phrases: ["best time to visit", "when should i go", "weather in morocco"],
      keywords: ["weather", "season", "temperature", "spring", "summer", "winter", "autumn", "fall", "when"],
      reply: "Spring and autumn are popular for milder days, but Morocco's weather varies a lot between coast, mountains, and desert—and seasons can surprise you. Check a current forecast for each stop and pack layers if your route crosses different landscapes."
    },
    {
      id: "itinerary",
      phrases: ["make an itinerary", "plan a trip", "how many days", "week in morocco"],
      keywords: ["itinerary", "plan", "planning", "days", "week", "trip", "itinerary"],
      reply: "Let's make it un-rushed ✨ For about a week, consider choosing two or three bases—perhaps Marrakech, Fes, and one coastal stop—rather than crossing the whole country. Match the pace to your interests, travel times, and rest days. How many days do you have?"
    },
    {
      id: "proverbs",
      phrases: ["moroccan proverb", "darija proverb"],
      keywords: ["proverb", "proverbs", "saying", "sayings", "story"],
      reply: "Moroccan proverbs often carry a little everyday wisdom. One Darija saying translates roughly as, “Go up for figs; come down and be asked who told you to”—a playful way to describe mixed messages. Translations and wording can vary."
    },
    {
      id: "off-topic",
      phrases: ["who made you", "are you an ai", "are you real"],
      keywords: ["who", "creator", "real", "ai", "artificial"],
      reply: "I'm Noura, a cheerful offline guide built right into this website 🌸 I use a small set of Morocco travel topics and matching rules—not an external AI model—so my answers are curated, not open-ended."
    }
  ];

  const normalize = text => text
    .toLocaleLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[’']/g, "")
    .replace(/[^a-z0-9\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  function getReply(question) {
    const text = normalize(question);
    if (/^(tell me more( about it)?|more( please)?|what else|and what else|and then|how about it|what about that|why is that|go on)$/.test(text) && lastTopic) {
      const previous = topics.find(topic => topic.id === lastTopic);
      if (previous) return `Of course! ${previous.reply}`;
    }

    let bestTopic = null;
    let bestScore = 0;
    for (const topic of topics) {
      let score = 0;
      for (const phrase of topic.phrases) {
        const normalizedPhrase = normalize(phrase);
        if (text.includes(normalizedPhrase)) score += normalizedPhrase.split(" ").length + 2;
      }
      for (const keyword of topic.keywords) {
        if (new RegExp(`\\b${normalize(keyword).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`).test(text)) score += 1;
      }
      if (score > bestScore) {
        bestScore = score;
        bestTopic = topic;
      }
    }

    if (!bestTopic) {
      lastTopic = null;
      return "Ooh, that's outside my little guidebook for now 🌸 I'm an offline helper with curated Morocco tips, not a general AI, so try asking me about food, cities, culture, Darija, getting around, or planning a visit!";
    }

    lastTopic = bestTopic.id;
    return bestTopic.reply;
  }

  function addMessage(role, text) {
    const bubble = document.createElement("div");
    bubble.className = `travel-chat-message ${role === "assistant" ? "is-assistant" : "is-user"}`;
    bubble.textContent = text;
    log.append(bubble);
    log.scrollTop = log.scrollHeight;
  }

  function showWelcome() {
    addMessage("assistant", "Salam! I'm Noura, your offline Morocco travel buddy ✨ Ask me about food, cities, Darija, culture, or planning a visit. I answer from a little built-in guide—no external AI involved!");
  }

  function openPanel() {
    panel.hidden = false;
    launcher.setAttribute("aria-expanded", "true");
    launcher.classList.add("is-open");
    input.focus();
  }

  function closePanel() {
    panel.hidden = true;
    launcher.setAttribute("aria-expanded", "false");
    launcher.classList.remove("is-open");
    launcher.focus();
  }

  showWelcome();
  launcher.addEventListener("click", () => panel.hidden ? openPanel() : closePanel());
  closeButton.addEventListener("click", closePanel);
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && !panel.hidden) closePanel();
  });
  clearButton.addEventListener("click", () => {
    lastTopic = null;
    log.replaceChildren();
    status.textContent = "";
    showWelcome();
    input.focus();
  });
  form.addEventListener("submit", event => {
    event.preventDefault();
    const question = input.value.trim();
    if (!question) return;
    input.value = "";
    addMessage("user", question);
    addMessage("assistant", getReply(question));
    input.focus();
  });
  input.addEventListener("keydown", event => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      form.requestSubmit();
    }
  });
})();
