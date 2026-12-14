const revealTargets = [
  ".welcome",
  ".football-history",
  ".topic-section",
  ".topic-card",
  ".pull-quote",
  ".editorial",
  ".culture-detail",
  ".culture-regions",
  ".music-guide",
  ".culture-experiences",
  ".writing-intro",
  ".writing-card",
  ".literary-card",
  ".writer-list article",
  ".writing-promo",
  ".writing-resources",
  ".proverb-card",
  ".proverbs-resources",
  ".etiquette",
  ".resource-band",
  ".food-intro",
  ".food-regions",
  ".dish-card",
  ".tea-art",
  ".tea-copy",
  ".food-tips",
  ".language-intro",
  ".phrase-heading",
  ".phrase-table tbody tr",
  ".language-note",
  ".trip-intro",
  ".trip-steps article",
  ".trip-note"
].join(", ");

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const aboutDancer = document.querySelector(".about-dancer");

if (aboutDancer) {
  const danceStyles = ["bounce", "twirl", "sway"];
  aboutDancer.dataset.dance = danceStyles[Math.floor(Math.random() * danceStyles.length)];
}

if (!reduceMotion && "IntersectionObserver" in window) {
  const targets = document.querySelectorAll(revealTargets);

  targets.forEach((target, index) => {
    target.dataset.reveal = "";
    target.style.setProperty("--reveal-delay", `${Math.min(index % 4, 3) * 90}ms`);
  });

  document.documentElement.classList.add("motion-ready");

  const observer = new IntersectionObserver((entries, currentObserver) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        currentObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -36px 0px" });

  targets.forEach(target => observer.observe(target));
}

const playerCarousel = document.querySelector("[data-player-carousel]");

if (playerCarousel) {
  const playerCards = [...playerCarousel.querySelectorAll("[data-player-card]")];
  const playerDots = [...playerCarousel.querySelectorAll("[data-player-go]")];
  const previousButton = playerCarousel.querySelector("[data-player-prev]");
  const nextButton = playerCarousel.querySelector("[data-player-next]");
  const rotationButton = playerCarousel.querySelector("[data-player-toggle]");
  const playerStatus = playerCarousel.querySelector("[data-player-status]");
  let currentPlayer = 0;
  let isRotating = !reduceMotion;
  let rotationTimer;
  let idleTimer;

  const renderPlayer = (index, announce = false) => {
    currentPlayer = (index + playerCards.length) % playerCards.length;

    playerCards.forEach((card, cardIndex) => {
      let offset = cardIndex - currentPlayer;

      if (offset > playerCards.length / 2) offset -= playerCards.length;
      if (offset < -playerCards.length / 2) offset += playerCards.length;

      card.dataset.position = Math.abs(offset) <= 2 ? String(offset) : "hidden";
      card.setAttribute("aria-hidden", String(offset !== 0));
      card.querySelectorAll(".player-image-credit a").forEach(link => {
        link.tabIndex = offset === 0 ? 0 : -1;
      });
    });

    playerDots.forEach((dot, dotIndex) => {
      dot.setAttribute("aria-pressed", String(dotIndex === currentPlayer));
    });

    if (announce && playerStatus) {
      playerStatus.textContent = playerCards[currentPlayer].querySelector("h4").textContent;
    }
  };

  const stopRotationTimer = () => {
    window.clearInterval(rotationTimer);
    rotationTimer = undefined;
  };

  const startRotationTimer = () => {
    window.clearTimeout(idleTimer);
    idleTimer = undefined;
    stopRotationTimer();

    if (isRotating && !document.hidden) {
      rotationTimer = window.setInterval(() => {
        renderPlayer(currentPlayer + 1);
      }, 4000);
    }
  };

  const scheduleRotationAfterInput = () => {
    stopRotationTimer();
    window.clearTimeout(idleTimer);
    idleTimer = undefined;

    if (isRotating && !document.hidden) {
      idleTimer = window.setTimeout(startRotationTimer, 1200);
    }
  };

  const updateRotationButton = () => {
    rotationButton.setAttribute("aria-pressed", String(isRotating));
    rotationButton.innerHTML = isRotating
      ? '<span aria-hidden="true">Ⅱ</span> Pause rotation'
      : '<span aria-hidden="true">▶</span> Start rotation';
  };

  if (playerCards.length && playerDots.length === playerCards.length && previousButton && nextButton && rotationButton) {
    renderPlayer(currentPlayer);
    updateRotationButton();
    startRotationTimer();

    previousButton.addEventListener("click", () => {
      renderPlayer(currentPlayer - 1, true);
      scheduleRotationAfterInput();
    });
    nextButton.addEventListener("click", () => {
      renderPlayer(currentPlayer + 1, true);
      scheduleRotationAfterInput();
    });
    playerDots.forEach((dot, index) => {
      dot.addEventListener("click", () => {
        renderPlayer(index, true);
        scheduleRotationAfterInput();
      });
    });
    playerCards.forEach((card, index) => {
      card.addEventListener("click", () => {
        if (index !== currentPlayer) {
          renderPlayer(index, true);
          scheduleRotationAfterInput();
        }
      });
    });
    rotationButton.addEventListener("click", () => {
      isRotating = !isRotating;
      updateRotationButton();
      if (isRotating) {
        startRotationTimer();
      } else {
        stopRotationTimer();
        window.clearTimeout(idleTimer);
        idleTimer = undefined;
      }
    });
    playerCarousel.addEventListener("pointermove", scheduleRotationAfterInput, { passive: true });
    playerCarousel.addEventListener("pointerdown", scheduleRotationAfterInput);
    playerCarousel.addEventListener("keydown", scheduleRotationAfterInput);
    playerCarousel.addEventListener("touchstart", scheduleRotationAfterInput, { passive: true });
    document.addEventListener("visibilitychange", startRotationTimer);
  }
}

const genreFilter = document.querySelector("#music-genre");
const regionFilter = document.querySelector("#music-region");
const musicCards = [...document.querySelectorAll("[data-music-card]")];
const musicFilterStatus = document.querySelector("#music-filter-status");

if (genreFilter && regionFilter && musicCards.length && musicFilterStatus) {
  const updateMusicCards = () => {
    let visibleCount = 0;

    musicCards.forEach(card => {
      const matchesGenre = genreFilter.value === "all" || card.dataset.genre === genreFilter.value;
      const matchesRegion = regionFilter.value === "all" || card.dataset.region === regionFilter.value;
      card.hidden = !matchesGenre || !matchesRegion;
      visibleCount += Number(!card.hidden);
    });

    musicFilterStatus.textContent = `Showing ${visibleCount} ${visibleCount === 1 ? "tradition" : "traditions"}.`;
  };

  genreFilter.addEventListener("change", updateMusicCards);
  regionFilter.addEventListener("change", updateMusicCards);
}

const foodRegionExplorer = document.querySelector(".food-region-explorer");

if (foodRegionExplorer) {
  const foodDishPhotos = {
    tagine: {
      src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/97/Moroccan_tagine.jpg/330px-Moroccan_tagine.jpg",
      alt: "Moroccan tagine served in a traditional dish",
      source: "https://commons.wikimedia.org/wiki/File:Moroccan_tagine.jpg",
      credit: "Khammal92",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
    },
    couscous: {
      src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/88/Couscous_%2874111%29.jpg/330px-Couscous_%2874111%29.jpg",
      alt: "A plate of couscous",
      source: "https://commons.wikimedia.org/wiki/File:Couscous_(74111).jpg",
      credit: "Laurhim",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
    },
    pastilla: {
      src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f5/Fish_pastilla%2C_Beni_Mellal%2C_Morocco.jpg/330px-Fish_pastilla%2C_Beni_Mellal%2C_Morocco.jpg",
      alt: "Moroccan fish pastilla pastry",
      source: "https://commons.wikimedia.org/wiki/File:Fish_pastilla,_Beni_Mellal,_Morocco.jpg",
      credit: "Vassia Atanassova - Spiritia",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
    },
    sardines: {
      src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/04/Grilled_sardines_with_onions.jpg/330px-Grilled_sardines_with_onions.jpg",
      alt: "Grilled sardines with onions",
      source: "https://commons.wikimedia.org/wiki/File:Grilled_sardines_with_onions.jpg",
      credit: "Wimmiden",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
    },
    bissara: {
      src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/42/Bissara_Moroccan_split_pea_and_fava_bean_soup.jpg/330px-Bissara_Moroccan_split_pea_and_fava_bean_soup.jpg",
      alt: "A bowl of Moroccan bissara soup",
      source: "https://commons.wikimedia.org/wiki/File:Bissara_Moroccan_split_pea_and_fava_bean_soup.jpg",
      credit: "Ruby Josephine Smith",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
    },
    jben: {
      src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2b/Ary-jben_mak%C3%AAye_Rif_coirbeye.JPG/330px-Ary-jben_mak%C3%AAye_Rif_coirbeye.JPG",
      alt: "Fresh Jebli jben cheese",
      source: "https://commons.wikimedia.org/wiki/File:Ary-jben_mak%C3%AAye_Rif_coirbeye.JPG",
      credit: "Lucyin",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
    },
    karane: {
      src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3b/Karan_Dejan.png/330px-Karan_Dejan.png",
      alt: "A serving of karan, a chickpea snack",
      source: "https://commons.wikimedia.org/wiki/File:Karan_Dejan.png",
      credit: "Karinjo 31",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
    },
    rfissa: {
      src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/47/Rfissa_is_a_beyond_delicious_meal.jpg/330px-Rfissa_is_a_beyond_delicious_meal.jpg",
      alt: "A plate of Moroccan rfissa",
      source: "https://commons.wikimedia.org/wiki/File:Rfissa_is_a_beyond_delicious_meal.jpg",
      credit: "kasparrox",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
    },
    harira: {
      src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/51/Liat_Portal_for_Foodie_Disorder_-_Harira_soup_prepared_at_home.jpg/330px-Liat_Portal_for_Foodie_Disorder_-_Harira_soup_prepared_at_home.jpg",
      alt: "A bowl of harira soup",
      source: "https://commons.wikimedia.org/wiki/File:Liat_Portal_for_Foodie_Disorder_-_Harira_soup_prepared_at_home.jpg",
      credit: "HaJunkiyada",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
    },
    medfouna: {
      src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ef/Medfouna_or_Berber_Pizza_at_a_local_restaurant_near_Merzouga%2C_Errachidia%2C_Morocco.jpg/330px-Medfouna_or_Berber_Pizza_at_a_local_restaurant_near_Merzouga%2C_Errachidia%2C_Morocco.jpg",
      alt: "Medfouna, a stuffed Berber flatbread, served in Morocco",
      source: "https://commons.wikimedia.org/wiki/File:Medfouna_or_Berber_Pizza_at_a_local_restaurant_near_Merzouga,_Errachidia,_Morocco.jpg",
      credit: "Karima El Youbi",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
    },
    dates: {
      src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9f/ASC_Leiden_-_van_Achterberg_Collection_-_07_-_039_-_Bols_avec_des_dates_et_des_oignons._Un_souk_%C3%A0_Mekn%C3%A8s%2C_Maroc_-_D%C3%A9but_des_ann%C3%A9es_1990.jpg/330px-ASC_Leiden_-_van_Achterberg_Collection_-_07_-_039_-_Bols_avec_des_dates_et_des_oignons._Un_souk_%C3%A0_Mekn%C3%A8s%2C_Maroc_-_D%C3%A9but_des_ann%C3%A9es_1990.jpg",
      alt: "A bowl of dates at a market in Meknes, Morocco",
      source: "https://commons.wikimedia.org/wiki/File:ASC_Leiden_-_van_Achterberg_Collection_-_07_-_039_-_Bols_avec_des_dates_et_des_oignons._Un_souk_%C3%A0_Mekn%C3%A8s,_Maroc_-_D%C3%A9but_des_ann%C3%A9es_1990.jpg",
      credit: "Angeline A. van Achterberg",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
    },
    amlou: {
      src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c3/ArganAmlou_Oil_Mill.jpg/330px-ArganAmlou_Oil_Mill.jpg",
      alt: "Amlou and argan products in Morocco",
      source: "https://commons.wikimedia.org/wiki/File:ArganAmlou_Oil_Mill.jpg",
      credit: "Simo.Boualam",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
    },
    bread: {
      src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/45/Pains_matlou_dans_une_boulangerie_de_la_rue_d%27Aligre%2C_%C3%A0_Paris.jpg/330px-Pains_matlou_dans_une_boulangerie_de_la_rue_d%27Aligre%2C_%C3%A0_Paris.jpg",
      alt: "Round matlou bread loaves",
      source: "https://commons.wikimedia.org/wiki/File:Pains_matlou_dans_une_boulangerie_de_la_rue_d%27Aligre,_%C3%A0_Paris.jpg",
      credit: "Indif",
      license: "CC BY-SA 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/"
    },
    mechoui: {
      src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5a/%D9%84%D8%AD%D9%85_%D8%AE%D8%B1%D9%88%D9%81_%D9%85%D8%B4%D9%88%D9%8A.jpg/330px-%D9%84%D8%AD%D9%85_%D8%AE%D8%B1%D9%88%D9%81_%D9%85%D8%B4%D9%88%D9%8A.jpg",
      alt: "Roasted lamb",
      source: "https://commons.wikimedia.org/wiki/File:%D9%84%D8%AD%D9%85_%D8%AE%D8%B1%D9%88%D9%81_%D9%85%D8%B4%D9%88%D9%8A.jpg",
      credit: "إيان",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
    },
    oysters: {
      src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/06/Plate_of_oysters_with_lemon.jpg/330px-Plate_of_oysters_with_lemon.jpg",
      alt: "A plate of oysters with lemon",
      source: "https://commons.wikimedia.org/wiki/File:Plate_of_oysters_with_lemon.jpg",
      credit: "Wilfredor",
      license: "CC0",
      licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/"
    }
  };
  const regionDetails = {
    "tangier-tetouan-al-hoceima": {
      name: "Tanger-Tetouan-Al Hoceima",
      note: "A meeting point of Mediterranean and mountain cooking, known for seafood and hearty northern staples.",
      dishes: [
        { name: "Bissara (fava bean soup)", photo: "bissara" },
        { name: "Grilled Mediterranean fish", photo: "sardines" },
        { name: "Jben (fresh Jebli cheese)", photo: "jben" }
      ]
    },
    oriental: {
      name: "Oriental",
      note: "Oujda and the east are known for comforting street foods and sweets shaped by cross-border traditions.",
      dishes: [
        { name: "Karane (chickpea flan)", photo: "karane" },
        { name: "Maakouda (potato fritters)", photo: "karane" },
        { name: "Kaak (anise-seed biscuits)", photo: "pastilla" }
      ]
    },
    "fes-meknes": {
      name: "Fes-Meknes",
      note: "The imperial cities are celebrated for elaborate dishes, slow-cooked specialties and festive cooking.",
      dishes: [
        { name: "Fassi pastilla", photo: "pastilla" },
        { name: "Seffa (sweet vermicelli or couscous)", photo: "couscous" },
        { name: "Khlii (preserved meat)", photo: "tagine" }
      ]
    },
    "rabat-sale-kenitra": {
      name: "Rabat-Sale-Kenitra",
      note: "Coastal produce and the refined cooking of the capital region meet in its everyday and celebratory tables.",
      dishes: [
        { name: "Seafood pastilla", photo: "pastilla" },
        { name: "Grilled Atlantic fish", photo: "sardines" },
        { name: "Rfissa (chicken with msemen and lentils)", photo: "rfissa" }
      ]
    },
    "beni-mellal-khenifra": {
      name: "Beni Mellal-Khenifra",
      note: "Amazigh and mountain traditions shape hearty meals, with local produce, grains and olive oil.",
      dishes: [
        { name: "Amazigh-style couscous", photo: "couscous" },
        { name: "Vegetable tagine with local olive oil", photo: "tagine" },
        { name: "Khobz (country bread)", photo: "bread" }
      ]
    },
    "casablanca-settat": {
      name: "Casablanca-Settat",
      note: "The Atlantic coast and Morocco’s largest city bring a wide mix of seafood, market snacks and classic dishes.",
      dishes: [
        { name: "Grilled sardines", photo: "sardines" },
        { name: "Seafood chermoula", photo: "sardines" },
        { name: "Harira (tomato and lentil soup)", photo: "harira" }
      ]
    },
    "marrakech-safi": {
      name: "Marrakech-Safi",
      note: "Marrakech’s famous slow-cooked specialties share the table with the seafood traditions of the Safi coast.",
      dishes: [
        { name: "Tanjia Marrakchia", photo: "tagine" },
        { name: "Mechoui (slow-roasted lamb)", photo: "mechoui" },
        { name: "Safi sardines", photo: "sardines" }
      ]
    },
    "draa-tafilalet": {
      name: "Draa-Tafilalet",
      note: "Oasis cooking makes generous use of dates, grains and preserved ingredients from the desert-edge valleys.",
      dishes: [
        { name: "Medfouna (stuffed desert bread)", photo: "medfouna" },
        { name: "Date-filled dishes", photo: "dates" },
        { name: "Amazigh vegetable couscous", photo: "couscous" }
      ]
    },
    "souss-massa": {
      name: "Souss-Massa",
      note: "Amazigh culinary traditions, argan-growing country and the Atlantic coast all influence local flavors.",
      dishes: [
        { name: "Amlou (almond, honey and argan spread)", photo: "amlou" },
        { name: "Tagine with argan oil", photo: "tagine" },
        { name: "Agadir grilled fish", photo: "sardines" }
      ]
    },
    "guelmim-oued-noun": {
      name: "Guelmim-Oued Noun",
      note: "Market-town and Saharan influences meet in dishes built around grains, dates and local produce.",
      dishes: [
        { name: "Saharan-style couscous", photo: "couscous" },
        { name: "Date dishes", photo: "dates" },
        { name: "Slow-cooked meat tagine", photo: "tagine" }
      ]
    },
    "laayoune-sakia-el-hamra": {
      name: "Laayoune-Sakia El Hamra",
      note: "Local food reflects Saharan hospitality, with generous shared meals and fresh Atlantic ingredients.",
      dishes: [
        { name: "Camel meat tagine", photo: "tagine" },
        { name: "Saharan couscous", photo: "couscous" },
        { name: "Atlantic seafood", photo: "sardines" }
      ]
    },
    "dakhla-oued-ed-dahab": {
      name: "Dakhla-Oued Ed-Dahab",
      note: "Dakhla is especially known for exceptionally fresh Atlantic seafood and simple preparations that let it shine.",
      dishes: [
        { name: "Dakhla oysters", photo: "oysters" },
        { name: "Grilled Atlantic fish", photo: "sardines" },
        { name: "Seafood tagine", photo: "tagine" }
      ]
    }
  };
  const regionButtons = [...foodRegionExplorer.querySelectorAll(".food-region-button")];
  const mapRegions = [...foodRegionExplorer.querySelectorAll(".map-region")];
  const regionName = foodRegionExplorer.querySelector("#food-region-name");
  const regionNote = foodRegionExplorer.querySelector("#food-region-note");
  const regionDishes = foodRegionExplorer.querySelector("#food-region-dishes");

  const selectFoodRegion = id => {
    const region = regionDetails[id];

    if (!region) return;

    regionButtons.forEach(button => {
      const selected = button.dataset.region === id;
      button.classList.toggle("is-selected", selected);
      button.setAttribute("aria-pressed", String(selected));
    });

    mapRegions.forEach(mapRegion => {
      const selected = mapRegion.dataset.region === id;
      mapRegion.classList.toggle("is-selected", selected);
      mapRegion.setAttribute("aria-pressed", String(selected));
    });

    regionName.textContent = region.name;
    regionNote.textContent = region.note;
    regionDishes.replaceChildren(...region.dishes.map(dish => {
      const item = document.createElement("li");
      const photo = foodDishPhotos[dish.photo];
      const image = document.createElement("img");
      image.src = photo.src;
      image.alt = photo.alt;
      image.loading = "lazy";
      image.decoding = "async";

      const content = document.createElement("span");
      const name = document.createElement("strong");
      name.textContent = dish.name;
      const credit = document.createElement("small");
      const sourceLink = document.createElement("a");
      sourceLink.href = photo.source;
      sourceLink.target = "_blank";
      sourceLink.rel = "noopener noreferrer";
      sourceLink.textContent = photo.credit;
      const licenseLink = document.createElement("a");
      licenseLink.href = photo.licenseUrl;
      licenseLink.target = "_blank";
      licenseLink.rel = "noopener noreferrer";
      licenseLink.textContent = photo.license;
      credit.append(sourceLink, " · ", licenseLink);
      content.append(name, credit);
      item.append(image, content);
      return item;
    }));
  };

  regionButtons.forEach(button => {
    button.addEventListener("click", () => selectFoodRegion(button.dataset.region));
  });

  mapRegions.forEach(mapRegion => {
    const regionName = mapRegion.querySelector("title").textContent;
    mapRegion.setAttribute("role", "button");
    mapRegion.setAttribute("aria-label", regionName);
    mapRegion.setAttribute("aria-pressed", String(mapRegion.classList.contains("is-selected")));
    mapRegion.setAttribute("tabindex", "0");
    mapRegion.addEventListener("click", () => selectFoodRegion(mapRegion.dataset.region));
    mapRegion.addEventListener("keydown", event => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        selectFoodRegion(mapRegion.dataset.region);
      }
    });
  });
}
