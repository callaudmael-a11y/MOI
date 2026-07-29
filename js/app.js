// SOS Hyperphagie — logique de l'application. 100% locale, aucune donnée envoyée en ligne.
(function () {
  "use strict";

  /* ------------------------------------------------------------------ */
  /* Stockage local                                                      */
  /* ------------------------------------------------------------------ */
  const store = {
    get(key, fallback) {
      try {
        const raw = localStorage.getItem(key);
        return raw === null ? fallback : JSON.parse(raw);
      } catch (e) { return fallback; }
    },
    set(key, value) {
      try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* stockage indisponible */ }
    }
  };

  /* ------------------------------------------------------------------ */
  /* Navigation                                                          */
  /* ------------------------------------------------------------------ */
  const views = document.querySelectorAll(".view");
  let previousView = "home";
  let currentView = "home";

  function navigate(name, opts) {
    opts = opts || {};
    if (currentView !== name) previousView = currentView;
    views.forEach(v => v.classList.toggle("view-active", v.dataset.view === name));
    currentView = name;
    window.scrollTo(0, 0);
    if (name === "quiz" && !opts.keep) startQuiz();
    if (name === "journal") renderJournal();
    if (name === "settings") renderSettings();
  }

  document.addEventListener("click", (e) => {
    const back = e.target.closest("[data-nav-back]");
    if (back) { navigate(previousView === "tool" ? "home" : previousView); return; }

    const el = e.target.closest("[data-nav]");
    if (!el) return;
    const target = el.dataset.nav;

    if (target === "results" && el.dataset.mode === "skip") {
      renderResults(null);
      navigate("results");
      return;
    }
    if (target === "tool") {
      openTool(el.dataset.tool);
      navigate("tool");
      return;
    }
    navigate(target);
  });

  /* ------------------------------------------------------------------ */
  /* Toast                                                                */
  /* ------------------------------------------------------------------ */
  let toastTimer = null;
  function toast(msg) {
    const t = document.getElementById("toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("show"), 2200);
  }

  /* ------------------------------------------------------------------ */
  /* QUIZ                                                                 */
  /* ------------------------------------------------------------------ */
  const QUESTIONS = [
    {
      id: "stage",
      question: "Où en es-tu, là, maintenant ?",
      options: [
        { value: "before", emoji: "⏱️", label: "L'envie monte, je n'ai pas encore commencé" },
        { value: "during", emoji: "🌀", label: "C'est en train de se passer" },
        { value: "after", emoji: "💭", label: "C'est fini, et je culpabilise" }
      ]
    },
    {
      id: "trigger",
      question: "Qu'est-ce qui a le plus déclenché cette envie ?",
      hint: "Choisis ce qui te semble le plus proche.",
      options: [
        { value: "stress", emoji: "😖", label: "Stress / anxiété" },
        { value: "sadness", emoji: "😔", label: "Tristesse / déprime" },
        { value: "boredom", emoji: "🥱", label: "Ennui" },
        { value: "loneliness", emoji: "🫂", label: "Solitude" },
        { value: "anger", emoji: "😤", label: "Colère / frustration" },
        { value: "fatigue", emoji: "😴", label: "Fatigue" },
        { value: "hunger", emoji: "🍽️", label: "Vraie faim physique" },
        { value: "unknown", emoji: "🤷", label: "Je ne sais pas" }
      ]
    },
    {
      id: "alone",
      question: "Es-tu seul(e) en ce moment ?",
      options: [
        { value: "yes", emoji: "🚪", label: "Oui" },
        { value: "no", emoji: "👥", label: "Non" }
      ]
    },
    {
      id: "intensity",
      question: "À quel point l'envie est forte, là maintenant ?",
      options: [
        { value: "low", emoji: "🟢", label: "Ça commence" },
        { value: "medium", emoji: "🟠", label: "C'est difficile" },
        { value: "high", emoji: "🔴", label: "Très fort, je me sens débordé(e)" }
      ]
    }
  ];

  let quizIndex = 0;
  let quizAnswers = {};
  const quizBody = document.getElementById("quiz-body");
  const quizProgress = document.getElementById("quiz-progress");

  function startQuiz() {
    quizIndex = 0;
    quizAnswers = {};
    renderQuizStep();
  }

  function renderQuizStep() {
    const q = QUESTIONS[quizIndex];
    quizProgress.style.width = Math.round(((quizIndex) / QUESTIONS.length) * 100) + "%";
    quizBody.innerHTML =
      '<div class="quiz-question">' + q.question + "</div>" +
      (q.hint ? '<div class="quiz-hint">' + q.hint + "</div>" : "") +
      '<div class="option-list">' +
      q.options.map(o =>
        '<button class="option-btn" data-value="' + o.value + '">' +
        '<span class="option-emoji">' + o.emoji + "</span><span>" + o.label + "</span>" +
        "</button>"
      ).join("") +
      "</div>";
  }

  quizBody.addEventListener("click", (e) => {
    const btn = e.target.closest(".option-btn");
    if (!btn) return;
    const q = QUESTIONS[quizIndex];
    quizAnswers[q.id] = btn.dataset.value;
    quizIndex++;
    if (quizIndex < QUESTIONS.length) {
      renderQuizStep();
    } else {
      quizProgress.style.width = "100%";
      renderResults(quizAnswers);
      navigate("results");
    }
  });

  /* ------------------------------------------------------------------ */
  /* PLAN PERSONNALISÉ                                                    */
  /* ------------------------------------------------------------------ */
  const STAGE_CARDS = {
    before: [
      {
        title: "Mets 10 minutes entre toi et l'action",
        emoji: "⏳",
        text: "L'envie est une vague : elle monte, elle est intense, puis elle redescend — même si tu ne fais rien. Donne-toi 10 minutes avant de décider quoi que ce soit.",
        tool: "timer", cta: "Démarrer les 10 minutes"
      },
      {
        title: "Éloigne-toi physiquement de la nourriture",
        emoji: "🚶",
        text: "Change de pièce, mets tes chaussures, sors quelques minutes si tu peux. Bouger le corps aide l'esprit à changer de direction.",
        tool: null, cta: null
      },
      {
        title: "Calme ton corps avec la respiration",
        emoji: "🫁",
        text: "Quelques respirations lentes réduisent la tension physique qui alimente l'impulsion.",
        tool: "breathing", cta: "Commencer la respiration"
      }
    ],
    during: [
      {
        title: "Tu peux t'arrêter maintenant, à tout moment",
        emoji: "✋",
        text: "Peu importe où tu en es : t'arrêter maintenant compte. Ce n'est ni tout, ni rien.",
        tool: null, cta: null
      },
      {
        title: "Pose une barrière physique",
        emoji: "🧊",
        text: "Ferme le paquet, repousse l'assiette, lève-toi, va boire un verre d'eau dans une autre pièce.",
        tool: null, cta: null
      },
      {
        title: "Reviens dans le présent",
        emoji: "🌿",
        text: "Un exercice d'ancrage sensoriel très court peut interrompre le pilote automatique.",
        tool: "grounding", cta: "Faire l'ancrage 5-4-3-2-1"
      }
    ],
    after: [
      {
        title: "Stoppe le cycle de culpabilité",
        emoji: "💛",
        text: "Un épisode ne définit pas ta journée ni ta valeur. Se punir (restreindre, sauter le prochain repas) entretient le cycle — ça ne l'arrête pas.",
        tool: "compassion", cta: "Lire des phrases d'ancrage"
      },
      {
        title: "Prévois ton prochain repas normalement",
        emoji: "🍽️",
        text: "Le geste le plus utile maintenant : manger normalement à la prochaine occasion, comme prévu. Pas de compensation, pas de restriction.",
        tool: null, cta: null
      },
      {
        title: "Note ce qui s'est passé",
        emoji: "📓",
        text: "Deux minutes pour noter le déclencheur t'aideront à repérer le schéma la prochaine fois — sans jugement.",
        tool: null, cta: "Ouvrir mon journal", nav: "journal"
      }
    ]
  };

  const TRIGGER_CARDS = {
    stress: { title: "Calme le corps avant l'esprit", emoji: "😖", text: "Le stress active ton système d'alerte. La respiration lente signale à ton corps qu'il n'y a pas de danger réel.", tool: "breathing", cta: "Respirer" },
    sadness: { title: "Tu n'as pas à traverser ça seul(e)", emoji: "😔", text: "La tristesse cherche souvent du réconfort. Un appel ou un message peut apaiser bien plus durablement qu'un aliment.", tool: "contacts", cta: "Voir qui contacter" },
    boredom: { title: "Occupe tes mains et ton attention", emoji: "🥱", text: "L'ennui cherche une stimulation. Une activité courte et concrète peut suffire à faire retomber l'envie.", tool: "timer", cta: "Voir des idées" },
    loneliness: { title: "Contacte quelqu'un, maintenant", emoji: "🫂", text: "Même un message court à quelqu'un ('juste pour parler') peut casser le sentiment d'isolement.", tool: "contacts", cta: "Voir qui contacter" },
    anger: { title: "Libère la tension physiquement", emoji: "😤", text: "Secoue les mains, presse un glaçon, marche vite quelques minutes, ou crie dans un coussin. La colère a besoin de circuler, pas d'être mangée.", tool: null, cta: null },
    fatigue: { title: "Ton corps te demande du repos, pas de nourriture en pilote automatique", emoji: "😴", text: "Si tu peux, allonge-toi 10 minutes, ferme les yeux, même sans dormir. La fatigue imite souvent la faim.", tool: null, cta: null },
    hunger: { title: "Cette faim est peut-être réelle", emoji: "🍽️", text: "Si tu n'as pas assez mangé depuis un moment, un repas normal et calme est la bonne réponse. Manger parce que tu as faim n'est pas un échec.", tool: null, cta: null },
    unknown: { title: "Identifie ce qui se passe avec HALT", emoji: "🤔", text: "Demande-toi : ai-je faim (réellement) ? suis-je en colère ? seul(e) ? fatigué(e) ? Nommer le besoin réel aide à y répondre directement.", tool: null, cta: null }
  };

  function cardHtml(card, extraClass) {
    const ctaBtn = card.tool
      ? '<button class="do-btn" data-nav="tool" data-tool="' + card.tool + '">' + (card.cta || "Faire maintenant") + "</button>"
      : (card.nav
          ? '<button class="do-btn" data-nav="' + card.nav + '">' + (card.cta || "Ouvrir") + "</button>"
          : "");
    return (
      '<div class="action-card ' + (extraClass || "") + '">' +
      "<h3><span>" + card.emoji + "</span>" + card.title + "</h3>" +
      "<p>" + card.text + "</p>" +
      ctaBtn +
      "</div>"
    );
  }

  function renderResults(answers) {
    const body = document.getElementById("results-body");
    let banner = "";
    let cards = [];

    if (!answers) {
      banner = "Voici les techniques qui aident dans la plupart des crises. Choisis celle que tu te sens capable de faire tout de suite.";
      cards = [
        STAGE_CARDS.before[0],
        STAGE_CARDS.during[2],
        STAGE_CARDS.after[0],
        { title: "Contacter quelqu'un", emoji: "📞", text: "Parler à quelqu'un — un proche ou une ligne d'écoute — peut suffire à faire retomber la tension.", tool: "contacts", cta: "Voir les contacts" }
      ];
    } else {
      const stage = answers.stage || "before";
      cards = STAGE_CARDS[stage].slice();
      const trig = TRIGGER_CARDS[answers.trigger];
      if (trig) cards.push(trig);
      if (answers.alone === "yes" && answers.trigger !== "loneliness" && answers.trigger !== "sadness") {
        cards.push({ title: "Tu n'es pas obligé(e) de gérer ça seul(e)", emoji: "📞", text: "Un message ou un appel, même bref, peut changer la suite de ce moment.", tool: "contacts", cta: "Voir qui contacter" });
      }
      if (answers.intensity === "high") {
        banner = "L'envie est très forte maintenant, et c'est justement le moment où ces techniques comptent le plus. Une étape à la fois — tu n'as pas à tout faire d'un coup.";
      } else if (answers.intensity === "medium") {
        banner = "C'est difficile, mais gérable. Commence par la première action ci-dessous.";
      } else {
        banner = "C'est le bon moment pour agir, avant que l'envie ne monte davantage.";
      }
    }

    body.innerHTML =
      '<div class="priority-banner">' + banner + "</div>" +
      cards.map(c => cardHtml(c)).join("") +
      crisisStripHtml() +
      '<button class="restart-btn" data-nav="quiz">Refaire les questions</button>';
  }

  function crisisStripHtml() {
    return (
      '<div class="crisis-strip">' +
      "<strong>Si tu te sens en danger ou dépassé(e), tu peux appeler :</strong>" +
      "Anorexie Boulimie Info Écoute — <a href=\"tel:0969325900\">09 69 32 59 00</a> (lun/mar/jeu/ven 16h–18h)<br>" +
      "SOS Amitié — <a href=\"tel:0972394050\">09 72 39 40 50</a> (24h/24, 7j/7)<br>" +
      "Numéro national de prévention du suicide — <a href=\"tel:3114\">3114</a> (24h/24, 7j/7, gratuit)<br>" +
      "Urgence vitale — <a href=\"tel:15\">15</a> ou <a href=\"tel:112\">112</a><br><br>" +
      "Cette application est un outil d'appoint, pas un substitut à un suivi médical ou psychologique." +
      "</div>"
    );
  }

  document.getElementById("results-body").addEventListener("click", (e) => {
    const el = e.target.closest("[data-nav]");
    if (!el) return;
    if (el.dataset.nav === "tool") openTool(el.dataset.tool);
  });

  /* ------------------------------------------------------------------ */
  /* OUTILS                                                               */
  /* ------------------------------------------------------------------ */
  const toolBody = document.getElementById("tool-body");
  const toolTitle = document.getElementById("tool-title");
  let breathingTimer = null;
  let delayTimer = null;

  function openTool(name) {
    stopBreathing();
    stopDelayTimer();
    if (name === "breathing") return renderBreathing();
    if (name === "timer") return renderDelayTimer();
    if (name === "grounding") return renderGrounding();
    if (name === "contacts") return renderContactsTool();
    if (name === "compassion") return renderCompassion();
  }

  /* --- Respiration guidée --- */
  function renderBreathing() {
    toolTitle.textContent = "Respiration guidée";
    toolBody.innerHTML =
      '<p class="desc">Suis le cercle : il grandit quand tu inspires, reste stable quand tu retiens, et rétrécit quand tu expires. Fais 5 à 6 cycles.</p>' +
      '<div class="breath-circle" id="breath-circle">Prêt(e) ?</div>' +
      '<div id="breath-count" class="quiz-hint" style="text-align:center">0 cycle effectué</div>' +
      '<button class="big-btn" id="breath-start">Commencer</button>' +
      '<button class="secondary-btn" id="breath-stop">Arrêter</button>';
  }

  toolBody.addEventListener("click", (e) => {
    if (e.target.id === "breath-start") startBreathing();
    if (e.target.id === "breath-stop") stopBreathing();
  });

  function startBreathing() {
    stopBreathing();
    const circle = document.getElementById("breath-circle");
    const counter = document.getElementById("breath-count");
    if (!circle) return;
    let cycles = 0;
    const steps = [
      { cls: "inhale", label: "Inspire… 4s", dur: 4000 },
      { cls: "hold", label: "Retiens… 4s", dur: 4000 },
      { cls: "exhale", label: "Expire… 6s", dur: 6000 }
    ];
    let stepIndex = 0;
    function tick() {
      const s = steps[stepIndex];
      circle.className = "breath-circle " + s.cls;
      circle.textContent = s.label;
      breathingTimer = setTimeout(() => {
        stepIndex++;
        if (stepIndex >= steps.length) {
          stepIndex = 0;
          cycles++;
          if (counter) counter.textContent = cycles + (cycles > 1 ? " cycles effectués" : " cycle effectué");
        }
        tick();
      }, s.dur);
    }
    tick();
  }

  function stopBreathing() {
    if (breathingTimer) { clearTimeout(breathingTimer); breathingTimer = null; }
    const circle = document.getElementById("breath-circle");
    if (circle) { circle.className = "breath-circle"; circle.textContent = "Arrêté"; }
  }

  /* --- Minuteur d'attente --- */
  const DISTRACTIONS = [
    "Prends une douche ou passe de l'eau fraîche sur ton visage",
    "Sors marcher 5 minutes, même juste devant chez toi",
    "Appelle ou écris à quelqu'un, même pour parler d'autre chose",
    "Mets une chanson précise que tu aimes et écoute-la en entier",
    "Range ou nettoie un petit espace (un tiroir, une étagère)",
    "Dessine, écris ou gribouille pendant quelques minutes",
    "Tiens un glaçon dans la main ou passe de l'eau froide sur tes poignets",
    "Fais 10 étirements ou quelques mouvements physiques"
  ];
  let delayRemaining = 600;
  let delayRunning = false;

  function renderDelayTimer() {
    toolTitle.textContent = "J'attends 10 minutes";
    delayRemaining = 600;
    delayRunning = false;
    toolBody.innerHTML =
      '<p class="desc">L\'envie retombe souvent avant la fin du minuteur. Choisis une durée, puis lance-le.</p>' +
      '<div class="option-list" style="flex-direction:row">' +
      '<button class="secondary-btn" data-dur="120">2 min</button>' +
      '<button class="secondary-btn" data-dur="300">5 min</button>' +
      '<button class="secondary-btn" data-dur="600">10 min</button>' +
      "</div>" +
      '<div class="timer-display" id="timer-display">10:00</div>' +
      '<button class="big-btn" id="timer-start">Démarrer</button>' +
      '<button class="secondary-btn" id="timer-reset">Réinitialiser</button>' +
      '<p class="desc" style="margin-top:10px">Pendant ce temps, essaie :</p>' +
      '<div class="distraction-list">' +
      DISTRACTIONS.map(d => '<div class="distraction-item">' + d + "</div>").join("") +
      "</div>";
  }

  toolBody.addEventListener("click", (e) => {
    const durBtn = e.target.closest("[data-dur]");
    if (durBtn) {
      delayRemaining = parseInt(durBtn.dataset.dur, 10);
      updateTimerDisplay();
      return;
    }
    if (e.target.id === "timer-start") startDelayTimer();
    if (e.target.id === "timer-reset") { stopDelayTimer(); delayRemaining = 600; updateTimerDisplay(); }
  });

  function updateTimerDisplay() {
    const disp = document.getElementById("timer-display");
    if (!disp) return;
    const m = Math.floor(delayRemaining / 60).toString().padStart(2, "0");
    const s = (delayRemaining % 60).toString().padStart(2, "0");
    disp.textContent = m + ":" + s;
  }

  function startDelayTimer() {
    if (delayRunning) return;
    delayRunning = true;
    delayTimer = setInterval(() => {
      delayRemaining--;
      updateTimerDisplay();
      if (delayRemaining <= 0) {
        stopDelayTimer();
        toast("Bravo, tu as tenu ! Comment te sens-tu ?");
      }
    }, 1000);
  }

  function stopDelayTimer() {
    delayRunning = false;
    if (delayTimer) { clearInterval(delayTimer); delayTimer = null; }
  }

  /* --- Ancrage 5-4-3-2-1 --- */
  const GROUNDING_STEPS = [
    { n: 5, instruction: "Nomme 5 choses que tu peux voir autour de toi." },
    { n: 4, instruction: "Nomme 4 sons que tu peux entendre." },
    { n: 3, instruction: "Nomme 3 choses que tu peux toucher — touche-les vraiment." },
    { n: 2, instruction: "Nomme 2 odeurs autour de toi (ou 2 que tu aimes)." },
    { n: 1, instruction: "Nomme 1 chose que tu apprécies chez toi, là maintenant." }
  ];
  let groundingIndex = 0;

  function renderGrounding() {
    toolTitle.textContent = "Ancrage 5-4-3-2-1";
    groundingIndex = 0;
    renderGroundingStep();
  }

  function renderGroundingStep() {
    const step = GROUNDING_STEPS[groundingIndex];
    const isLast = groundingIndex === GROUNDING_STEPS.length - 1;
    toolBody.innerHTML =
      '<p class="desc">Étape ' + (groundingIndex + 1) + " / " + GROUNDING_STEPS.length + "</p>" +
      '<div class="grounding-step active">' +
      "<h4>" + step.n + " — " + step.instruction + "</h4>" +
      '<textarea rows="2" placeholder="Tu peux écrire ici (facultatif, pas sauvegardé)"></textarea>' +
      "</div>" +
      '<button class="big-btn" id="grounding-next">' + (isLast ? "Terminer" : "Suivant") + "</button>";
  }

  toolBody.addEventListener("click", (e) => {
    if (e.target.id === "grounding-next") {
      if (groundingIndex < GROUNDING_STEPS.length - 1) {
        groundingIndex++;
        renderGroundingStep();
      } else {
        toast("Bien joué. Tu es ici, maintenant.");
        navigate(previousView === "tool" ? "home" : previousView);
      }
    }
  });

  /* --- Contacts --- */
  function renderContactsTool() {
    toolTitle.textContent = "Contacts d'aide";
    const name = store.get("sos_contact_name", "");
    const phone = store.get("sos_contact_phone", "");
    const personal = name && phone
      ? '<div class="contact-card"><div class="info"><h4>' + name + '</h4><span>Ton contact de confiance</span></div><a class="call-btn" href="tel:' + phone.replace(/\s/g, "") + '">Appeler</a></div>'
      : '<div class="contact-card"><div class="info"><h4>Aucun contact ajouté</h4><span>Ajoute un proche dans les réglages</span></div><button class="secondary-btn" data-nav="settings">Ajouter</button></div>';

    toolBody.innerHTML =
      '<p class="desc">Parler à quelqu\'un — un proche ou un professionnel — peut suffire à faire retomber la tension.</p>' +
      personal +
      '<div class="contact-card"><div class="info"><h4>Anorexie Boulimie Info Écoute</h4><span>Spécialistes TCA · lun/mar/jeu/ven 16h–18h</span></div><a class="call-btn" href="tel:0969325900">Appeler</a></div>' +
      '<div class="contact-card"><div class="info"><h4>SOS Amitié</h4><span>Écoute, 24h/24 · 7j/7</span></div><a class="call-btn" href="tel:0972394050">Appeler</a></div>' +
      '<div class="contact-card"><div class="info"><h4>Prévention du suicide</h4><span>3114 · 24h/24 · 7j/7 · gratuit</span></div><a class="call-btn" href="tel:3114">Appeler</a></div>' +
      '<div class="contact-card"><div class="info"><h4>Urgence vitale</h4><span>SAMU / urgences européennes</span></div><a class="call-btn" href="tel:15">15 / 112</a></div>';
  }

  /* --- Phrases d'ancrage / auto-compassion --- */
  const COMPASSION_PHRASES = [
    "Une crise ne définit pas qui tu es. C'est un symptôme, pas un échec personnel.",
    "Tu n'as pas à être parfait(e) pour mériter du repos et de la nourriture.",
    "Ce que tu ressens maintenant va passer. Les émotions sont des vagues, pas des marées permanentes.",
    "Tu fais de ton mieux avec les outils que tu as en ce moment. C'est suffisant.",
    "Se punir après une crise ne répare rien, ça alimente le cycle. Sois aussi doux/douce avec toi qu'avec un ami.",
    "Un excès ou un repas manqué ne défait pas tous tes efforts.",
    "Tu as le droit de recommencer, là, maintenant, sans attendre demain ou lundi.",
    "Ton corps n'est pas ton ennemi. Il essaie de gérer quelque chose de difficile.",
    "Demander de l'aide n'est pas un échec, c'est une force.",
    "Respire. Tu as déjà traversé des moments difficiles avant celui-ci."
  ];
  let compassionIndex = 0;

  function renderCompassion() {
    toolTitle.textContent = "Phrases d'ancrage";
    compassionIndex = Math.floor(Math.random() * COMPASSION_PHRASES.length);
    const why = store.get("sos_why", "");
    toolBody.innerHTML =
      (why ? '<div class="compassion-card" style="min-height:auto;font-size:1rem;">' + why + "</div>" : "") +
      '<div class="compassion-card" id="compassion-text">' + COMPASSION_PHRASES[compassionIndex] + "</div>" +
      '<button class="big-btn" id="compassion-next">Phrase suivante</button>';
  }

  toolBody.addEventListener("click", (e) => {
    if (e.target.id === "compassion-next") {
      let next;
      do { next = Math.floor(Math.random() * COMPASSION_PHRASES.length); } while (next === compassionIndex && COMPASSION_PHRASES.length > 1);
      compassionIndex = next;
      document.getElementById("compassion-text").textContent = COMPASSION_PHRASES[compassionIndex];
    }
  });

  /* ------------------------------------------------------------------ */
  /* JOURNAL                                                              */
  /* ------------------------------------------------------------------ */
  const TRIGGER_LABELS = {
    stress: "Stress / anxiété", sadness: "Tristesse / déprime", boredom: "Ennui",
    loneliness: "Solitude", anger: "Colère / frustration", fatigue: "Fatigue",
    hunger: "Vraie faim physique", unknown: "Je ne sais pas"
  };

  function renderJournal() {
    const body = document.getElementById("journal-body");
    const entries = store.get("sos_journal", []);
    body.innerHTML =
      '<div class="field-group">' +
      "<label>Qu'est-ce qui a déclenché ce moment ?</label>" +
      '<select id="journal-trigger">' +
      '<option value="">— choisir —</option>' +
      Object.entries(TRIGGER_LABELS).map(([v, l]) => '<option value="' + v + '">' + l + "</option>").join("") +
      "</select>" +
      "</div>" +
      '<div class="field-group">' +
      "<label>Une note (facultatif)</label>" +
      '<textarea id="journal-note" placeholder="Ce qui s\'est passé, ce qui a aidé…"></textarea>' +
      "</div>" +
      '<button class="big-btn" id="journal-save">Ajouter au journal</button>' +
      '<div id="journal-list" style="margin-top:8px;display:flex;flex-direction:column;gap:12px;"></div>';
    renderJournalList(entries);
  }

  function renderJournalList(entries) {
    const list = document.getElementById("journal-list");
    if (!entries.length) {
      list.innerHTML = '<div class="journal-empty">Aucune entrée pour l\'instant.</div>';
      return;
    }
    list.innerHTML = entries.slice().reverse().map((e, i) => {
      const realIndex = entries.length - 1 - i;
      return (
        '<div class="journal-entry">' +
        '<div class="meta">' + new Date(e.date).toLocaleString("fr-FR") + (e.trigger ? " · " + (TRIGGER_LABELS[e.trigger] || e.trigger) : "") + "</div>" +
        (e.note ? "<div>" + escapeHtml(e.note) + "</div>" : "") +
        '<button class="secondary-btn" style="margin-top:8px;padding:6px 10px;font-size:0.8rem" data-del="' + realIndex + '">Supprimer</button>' +
        "</div>"
      );
    }).join("");
  }

  function escapeHtml(s) {
    return s.replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  document.getElementById("journal-body").addEventListener("click", (e) => {
    if (e.target.id === "journal-save") {
      const trigger = document.getElementById("journal-trigger").value;
      const note = document.getElementById("journal-note").value.trim();
      if (!trigger && !note) { toast("Ajoute au moins une info"); return; }
      const entries = store.get("sos_journal", []);
      entries.push({ date: Date.now(), trigger, note });
      store.set("sos_journal", entries);
      toast("Ajouté à ton journal");
      renderJournal();
      return;
    }
    const del = e.target.closest("[data-del]");
    if (del) {
      const entries = store.get("sos_journal", []);
      entries.splice(parseInt(del.dataset.del, 10), 1);
      store.set("sos_journal", entries);
      renderJournal();
    }
  });

  /* ------------------------------------------------------------------ */
  /* REGLAGES                                                             */
  /* ------------------------------------------------------------------ */
  function renderSettings() {
    const body = document.getElementById("settings-body");
    const name = store.get("sos_contact_name", "");
    const phone = store.get("sos_contact_phone", "");
    const why = store.get("sos_why", "");
    body.innerHTML =
      '<div class="field-group">' +
      "<label>Contact de confiance — nom</label>" +
      '<input id="set-name" type="text" value="' + escapeHtml(name) + '" placeholder="Ex. Julie">' +
      "</div>" +
      '<div class="field-group">' +
      "<label>Contact de confiance — téléphone</label>" +
      '<input id="set-phone" type="tel" value="' + escapeHtml(phone) + '" placeholder="Ex. 06 12 34 56 78">' +
      "</div>" +
      '<div class="field-group">' +
      "<label>Ta raison à toi (affichée dans les phrases d'ancrage)</label>" +
      '<textarea id="set-why" placeholder="Ex. Je fais ça pour me sentir mieux dans mon corps, pas pour être parfait(e).">' + escapeHtml(why) + "</textarea>" +
      "</div>" +
      '<button class="big-btn" id="settings-save">Enregistrer</button>' +
      '<p class="privacy-note">Ces informations restent uniquement sur ton téléphone.</p>';
  }

  document.getElementById("settings-body").addEventListener("click", (e) => {
    if (e.target.id === "settings-save") {
      store.set("sos_contact_name", document.getElementById("set-name").value.trim());
      store.set("sos_contact_phone", document.getElementById("set-phone").value.trim());
      store.set("sos_why", document.getElementById("set-why").value.trim());
      toast("Réglages enregistrés");
    }
  });

  /* ------------------------------------------------------------------ */
  /* Service worker (fonctionnement hors-ligne)                          */
  /* ------------------------------------------------------------------ */
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("service-worker.js").catch(() => {});
    });
  }

  /* Init */
  navigate("home", { keep: true });
})();
