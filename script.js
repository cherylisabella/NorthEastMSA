"use strict";

const GOOGLE_FORM = {
  formResponseUrl: "https://docs.google.com/forms/d/e/1FAIpQLSdHNg-rVol4O0J3-4nGdnOLvMDOJs0kPTYbkjLYTbYKDuao5Q/formResponse",
  entries: {
    usedPastWeek:     "1967660055",   
    heardBefore:      "64875593",   
    childGoals:       "1770922782",   
    fiveYears:        "1355903579",   
    industry:         "379338923",   
    questions:        "496957504",   
    involvement:      "677700292",   
    confidence:       "993179928",   
    followUp:         "176838343",   
    explainersOpened: "1712407464",   // which explainers each person opened
    version:          ""                    // optional: leave "" (empty) for now
  },
  multiSelectSeparator: "; ",
  timeoutMs: 15000
};

// optional "version" column if another question is to be added
const QUESTIONNAIRE_VERSION = "v2-story";

const TIME_ESTIMATE = "About 5 minutes";


/* ---- 1b. How will results be shared?  (a group decision) -------------------
   mode:
     "after" = Route 1: a public website once the questionnaire closes
     "live"  = Route 2: people see how their answer compares, as they go
     "both"  = Route 3: live comparisons AND a full public dashboard at the end
     "none"  = nothing promised (hides the dashboard wording and Question 9)

   Only say a date here when it is CONFIRMED. If a date is left as "" the
   wording is written without a date and the setup checker reminder is added.        */
const RESULTS = {
  mode: "live",
  closingDate: "",     // e.g. "12 March 2027"   (when the questionnaire closes)
  publishDate: "",     // e.g. "April 2027"      (when the public dashboard goes live)

  liveCsvUrl: "https://docs.google.com/spreadsheets/d/e/2PACX-1vQo5KTVlPnszUTpmm4zhQ3JZEazjRD_oxEY_MMllBub2eQhG5t6qhAHNG6TxIn1cYz8M050GLcTh8_0/pub?gid=175903549&single=true&output=csv",
  minResponsesToShow: 5,      // hide comparisons until this many people have answered
  autoShow: false,             // false = people tap "See how others answered" (reduces copying the crowd)

  // Route 1 / 3: tells people written answers are checked before anything is published. Only keep this if you will really do it.
  moderationNote: true
};


/* ---- 1c. Is the content approved? -------------------------------------------
   Every explainer fact must be approved by the Authority and carry a source.
   While this is "draft", every explainer shows a small "Draft" tag. Change it to
   "approved" when sign-off is done.                                            */
const CONTENT = { status: "draft" };


/* ============================================================================
   SECTION 2 – STORY CONTENT   (EDIT HERE)
   ============================================================================ */

/* ---- 2a. The six screens (these names are the progress bar) ---------------- */
const STORY = [
  { name: "Your everyday",     accent: "blue",   bridge: "Let’s start with something familiar: the tools you already use." },
  { name: "What’s coming",     accent: "purple", bridge: "Now, a look at what’s planned for the North East." },
  { name: "Your children",     accent: "orange", bridge: "One part of the plan starts with children." },
  { name: "Work in your area", accent: "teal",   bridge: "Another part of the plan is about work." },
  { name: "Your questions",    accent: "green",  bridge: "Plans like this raise fair questions." },
  { name: "Your say",          accent: "red",    bridge: "Finally: how could you help shape what happens next?" }
];

/* ---- 2b. "Here's what's planned" (shown to EVERYONE, Screen 2) --------------
   Draft wording from the proposal. EVERY FACT MUST BE CHECKED by the Authority. */
const PLAN = {
  title: "Here’s what’s planned",
  lead: "The UK Government has chosen the North East as an ‘AI Growth Zone’.",
  decided: {
    title: "Already decided",
    text: "This means we will build large data centres (buildings full of the computers that run AI) at Cambois near Blyth and at Cobalt Park."
  },
  spendingIntro: "Alongside this, the North East Mayoral Strategic Authority (“the Authority”) is spending £5 million on three things:",
  strands: [
    { icon: "🎒", title: "AI skills",         text: "Helping people learn AI skills, starting with primary school children.", link: "You’ll tell us what you think on Screen 3." },
    { icon: "🏢", title: "Local companies",   text: "Helping local people start and grow companies.",                          link: "" },
    { icon: "🏭", title: "A key industry",    text: "Helping one of the region’s key industries use AI well.",                 link: "You’ll tell us what you think on Screen 4." }
  ],
  open: {
    title: "Still being shaped",
    text: "The data centres are going ahead, but how the £5 million is used is still being shaped. That’s why we’re asking you."
  },
  sources: "Sources: UK Government, September 2025; North East Mayoral Strategic Authority."
};

/* ---- 2c. Optional videos (layer 3 of an explainer) --------------------------
   Paste an EMBED address (for example https://www.youtube-nocookie.com/embed/VIDEO_ID).
   Leave "" for no video. Nothing loads from the video site until someone clicks. */
const VIDEOS = {
  q1:        { url: "", title: "AI in everyday life" },
  plan:      { url: "", title: "What’s planned for the North East" },
  classroom: { url: "", title: "AI learning in a primary classroom" }
};

/* ---- 2d. Question 1 explainer ------------------------------------------------ */
const Q1_EXPLAINER = {
  line: "Every one of these uses AI. AI is software that learns patterns from lots of examples, like which roads get busy at 8am.",
  lineNone: "Lots of everyday tools use AI without us noticing. AI is software that learns patterns from lots of examples, like which roads get busy at 8am.",
  more: [
    "AI doesn’t “think” the way a person does. It’s software that has been shown huge numbers of examples and has learned the patterns in them.",
    "Your sat-nav has seen how traffic moves on each road at different times of day, so it can predict a busy 8am. Streaming and shopping suggestions spot what people with similar tastes chose. Predictive text has learned which words usually follow each other.",
    "In each case it’s making an informed guess from patterns, not understanding things the way you do."
  ]
};

/* ---- 2e. Question 3 explainer: ONE real example from the programme team ------
   "What might this look like in a classroom?"  Leave "" until you have it.
   Until then it is hidden from the public (and flagged in the setup checker). */
const CLASSROOM_EXAMPLE = "";

/* ---- 2f. Question 5: one explainer per industry --------------------------------
   Draft wording; check every statement before use.                               */
const INDUSTRY_EXPLAINERS = {
  "Health and care": {
    works:     "Some hospitals use AI to help check scans, such as X-rays, so that the most urgent ones can be looked at first by a specialist.",
    struggles: "It can’t offer comfort or understand a person’s whole situation the way a nurse or carer can."
  },
  "Manufacturing": {
    works:     "Factories use sensors and AI to spot when a machine is starting to wear out, so it can be fixed before it breaks down.",
    struggles: "It can struggle with situations it has never seen before, so people still need to step in when something unexpected happens."
  },
  "Energy": {
    works:     "AI helps forecast how much electricity people will need, and how much wind and solar power will be available, so supply and demand can be balanced.",
    struggles: "It learns from the past, so rare events such as extreme weather or sudden faults are much harder for it to predict."
  },
  "Shops and hospitality": {
    works:     "AI can help shops and restaurants predict how much stock they will need, which can mean less waste.",
    struggles: "It can’t replace a friendly welcome, or read the room the way a person can."
  },
  "Transport": {
    works:     "AI is used to predict traffic and delays, and to plan better routes and timetables.",
    struggles: "Unusual situations, such as an accident scene or roadworks, are hard for it to handle safely without a person."
  },
  "Creative and digital": {
    works:     "AI tools can quickly draft text, images and music, and take care of repetitive editing jobs.",
    struggles: "It can make convincing mistakes, and it doesn’t have lived experience or personal taste."
  }
};

/* ---- 2g. Question 6: "What we know so far" box for each question ------------------
   These are DRAFTS: general background only. The Authority must supply or approve the
   local facts and the source line for each.  Put the source in `source` ("" = not yet).
   (Question keys must match the `key` of the options in Section 3.)                 */
const KNOW = {
  jobs: {
    known:   "Building and running data centres creates jobs, from construction to engineering and security, although running them usually takes fewer people than you might expect for buildings of their size. AI tools can also change the tasks within existing jobs, and create new kinds of work.",
    unknown: "How many local jobs this programme will create or change, and who will get them, isn’t known yet. Part of the £5 million is meant to help local people build AI skills and start companies.",
    source:  ""
  },
  data: {
    known:   "Data centres store and process information for the organisations that rent space in them. UK law, including the UK GDPR and the Data Protection Act 2018, sets rules on how personal data must be handled, and you have rights over your own data.",
    unknown: "Which organisations will use the planned data centres, and what data they will hold, isn’t known yet. Your answers to this questionnaire are anonymous.",
    source:  ""
  },
  fair: {
    known:   "AI systems learn from past examples, so they can repeat unfairness found in that data, for example working better for some groups of people than for others. Testing results for fairness, and keeping people involved in important decisions, are common ways to reduce this.",
    unknown: "How fairness will be checked in the projects the £5 million funds isn’t known yet.",
    source:  ""
  },
  energy: {
    known:   "Data centres use a lot of electricity to run and cool their computers, and some use water for cooling. How much depends on their design and how they are powered.",
    unknown: "Figures for the planned sites at Cambois and Cobalt Park need to be confirmed by the Authority.",
    source:  ""
  },
  bills: {
    known:   "Data centres are large electricity users. Whether a new large user affects household bills depends on how it is connected to the grid and who pays for any upgrades.",
    unknown: "What the planned data centres will mean for household bills in the North East isn’t known yet.",
    source:  ""
  },
  real: {
    known:   "AI can now make realistic images, audio, video and text, and it can make confident mistakes. Useful habits: check who published something, look for the original source, and be wary of content designed to provoke a strong reaction.",
    unknown: "Tools that detect or label AI-made content are improving, but none is perfect.",
    source:  ""
  },
  decides: {
    known:   "The UK Government chose the North East as an AI Growth Zone, and the data-centre sites have already been chosen. The North East Mayoral Strategic Authority is shaping how its £5 million is used.",
    unknown: "How local people will be able to take part in those decisions is what Screen 6 asks you about.",
    source:  ""
  }
};

/* ---- 2h. Thank-you screen ------------------------------------------------------------
   Fill in `who` and `decides` once confirmed, e.g. who: "the Authority",
   decides: "how the £5 million is spent". With a publishDate they make the sentence:
   "On April 2027, the results go on a public dashboard; the Authority will use them to
   decide how the £5 million is spent."                                               */
const THANK_YOU = {
  sent:    "Your answers have been sent. We really appreciate you taking the time to share your views.",
  test:    "This was a test run in preview mode, so nothing was sent or saved. Once you connect your Google Form, real answers will be sent.",
  who:     "",
  decides: ""
};

const NOT_SURE_LABEL = "Not sure";


/* ============================================================================
   SECTION 3 – THE QUESTIONS   (edit ONLY IF a question has to be changed)
   ============================================================================
   Each step is one screen of the questionnaire.
     id         Unique name. Questions sent to Google must match GOOGLE_FORM.entries.
     screen     Which of the six screens (0 = first) it belongs to.
     type       "single" | "multi" | "text" | "scale" | "plan"
     title      The question (or a function that returns it)
     hint       Small helper text
     options    The choices. Each can have:
                  label      text shown          value   text saved (defaults to label)
                  hint       small line under it icon    an emoji
                  exclusive  true = un-ticks everything else (e.g. "None of these")
                  allowText  true = opens a "please say" box
                  key        short name linking to the KNOW boxes (Question 6)
     maxSelect  most boxes that can be ticked
     compare    true = people can see how others answered (Routes 2 and 3)
   !! Changing an option's saved text later makes old and new answers differ.
   ============================================================================ */

const STEPS = [

  /* ---- Screen 1 · Q1 ------------------------------------------------------ */
  {
    id: "usedPastWeek", screen: 0, type: "multi", compare: true,
    title: "Which of these have you or your family used in the past week?",
    hint: "Choose as many as you like. There’s no right answer.",
    options: [
      { icon: "🎙️", label: "Voice assistants such as Siri or Alexa" },
      { icon: "🗺️", label: "Sat-nav and traffic apps" },
      { icon: "🎬", label: "“You might also like…” suggestions when streaming or shopping" },
      { icon: "🌡️", label: "Smart heating or home gadgets" },
      { icon: "📷", label: "Photo editing on your phone" },
      { icon: "💬", label: "Chatbots or AI assistants" },
      { icon: "✍️", label: "Predictive text and autocorrect" },
      { icon: "🚫", label: "None of these", exclusive: true },
      { icon: "🤷", label: "Not sure",      exclusive: true }
    ],
    explainer: { id: "q1", when: "answered", video: VIDEOS.q1 }
  },

  /* ---- Screen 2 · Q2 and the plan ----------------------------------------- */
  {
    id: "heardBefore", screen: 1, type: "single", compare: true,
    title: "Before today, how much had you heard about plans for AI in the North East?",
    hint: "No problem either way. We’re just keen to know where people are starting from.",
    options: [
      { label: "Nothing at all" },
      { label: "I’d heard the name" },
      { label: "I know a little" },
      { label: "I know quite a lot" }
    ]
  },
  {
    id: "plan", screen: 1, type: "plan", countsAsQuestion: false,
    title: PLAN.title
  },

  /* ---- Screen 3 · Q3 and Q4 ----------------------------------------------- */
  {
    id: "childGoals", screen: 2, type: "multi", maxSelect: 3, compare: true,
    title: "Part of the plan is to help primary school children learn about AI. What would you most want your child to get from it?",
    hint: "Choose up to three. No child of your own? Think of a child you know.",
    options: [
      { icon: "🧩", label: "Understand how the apps and games they use actually work" },
      { icon: "🛡️", label: "Stay safe online and spot things that are fake" },
      { icon: "🎨", label: "Be creative: make music, art or stories" },
      { icon: "🤔", label: "Know when not to trust a computer’s answer" },
      { icon: "💼", label: "Feel ready for future jobs" },
      { icon: "🙅", label: "I’d rather they didn’t learn about AI at primary school", exclusive: true },
      { icon: "🤷", label: "Not sure", exclusive: true },
      { icon: "➕", label: "Something else (please say)", value: "Something else", allowText: true, textLabel: "What would you want your child to get from it?" }
    ],
    explainer: { id: "classroom", when: "always", title: "What might this look like in a classroom?", video: VIDEOS.classroom }
  },
  {
    id: "fiveYears", screen: 2, type: "text", maxLength: 1500,
    title: "Now picture yourself, five years from now. If this AI Growth Zone has gone well, what would be different in your own life, at work, at home, or day-to-day?",
    hint: "Optional. A few words is fine. Please don’t include names or personal details.",
    placeholder: "Type your thoughts here…"
  },

  /* ---- Screen 4 · Q5 ------------------------------------------------------- */
  {
    id: "industry", screen: 3, type: "single", compare: true, tailored: true,
    title: "The plan will help one of the region’s industries start using AI. Which would make the biggest difference to families like yours?",
    hint: "Choose one.",
    options: [
      { icon: "🩺", label: "Health and care" },
      { icon: "🏭", label: "Manufacturing" },
      { icon: "⚡", label: "Energy" },
      { icon: "🛍️", label: "Shops and hospitality" },
      { icon: "🚌", label: "Transport" },
      { icon: "💻", label: "Creative and digital" },
      { icon: "🤷", label: "Not sure" }
    ]
  },

  /* ---- Screen 5 · Q6 ------------------------------------------------------- */
  {
    id: "questions", screen: 4, type: "multi", compare: true,
    title: "Plans like this raise fair questions. Which would you most want answered?",
    hint: "Tick any. When you tick a question, you can open “What we know so far”.",
    options: [
      { icon: "💼", key: "jobs",    label: "Will it create jobs for local people, or take them away?" },
      { icon: "🔒", key: "data",    label: "What happens to my family’s personal data?" },
      { icon: "⚖️", key: "fair",    label: "Will it treat everyone fairly?" },
      { icon: "💧", key: "energy",  label: "How much energy and water will the data centres use?" },
      { icon: "💷", key: "bills",   label: "Will it affect our bills?" },
      { icon: "🔍", key: "real",    label: "How can we tell what’s real and what’s made by AI?" },
      { icon: "🏛️", key: "decides", label: "Who decides how it’s used?" },
      { icon: "🙂", label: "I don’t have any questions", exclusive: true },
      { icon: "➕", label: "Something else (please say)", value: "Something else", allowText: true, textLabel: "What would you like answered?" },
      { icon: "🤷", label: "Not sure", exclusive: true }
    ]
  },

  /* ---- Screen 6 · Q7, Q8, Q9 ------------------------------------------------ */
  {
    id: "involvement", screen: 5, type: "multi", compare: true,
    title: "Right now there’s no regular way for local people to help shape this programme. Which of these would you actually use?",
    hint: "Tick any.",
    options: [
      { icon: "📬", label: "Updates through my child’s school" },
      { icon: "📋", label: "A short questionnaire like this one, a few times a year" },
      { icon: "🏫", label: "A drop-in at school or a community venue" },
      { icon: "👨‍👩‍👧", label: "A family workshop where adults and children try things together" },
      { icon: "🗣️", label: "A local panel that helps make decisions" },
      { icon: "🤖", label: "Talking to a chatbot" },
      { icon: "➕", label: "Something else (please say)", value: "Something else", allowText: true, textLabel: "How else would you take part?" },
      { icon: "🚫", label: "None of these", exclusive: true }
    ]
  },
  {
    id: "confidence", screen: 5, type: "scale", compare: true,
    title: () => dashboardPromised()
      ? "Remember, answers from this questionnaire will be shared on a public online dashboard" + (RESULTS.publishDate ? " from " + RESULTS.publishDate : "") + ". How confident are you that the Authority will act on what people say?"
      : "How confident are you that the Authority will act on what people say?",
    hint: "Choose a number from 0 to 10. There’s no right or wrong answer.",
    lowLabel: "0 = Not at all confident",  highLabel: "10 = Completely confident",
    lowSrText: "not at all confident",     highSrText: "completely confident",
    notSure: { label: "Not sure", exclusive: true }
  },
  {
    id: "followUp", screen: 5, type: "single", compare: true,
    showIf: () => dashboardPromised(),
    title: "When the results go online, do you think you’ll take a look?",
    hint: "",
    options: [ { label: "Yes" }, { label: "No" }, { label: "Not sure" } ]
  }
];


/* ============================================================================
   SECTION 4 – APP LOGIC   (do NOT edit)
   ============================================================================ */

/* ---------- 4.1  Small helpers ------------------------------------------- */
const $ = (id) => document.getElementById(id);
const isBlank = (s) => typeof s !== "string" || s.trim() === "";
const optValue = (o) => (o.value !== undefined ? o.value : o.label);
const slug = (t) => String(t).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (value === false || value === null || value === undefined) continue;
    if (key === "text") node.textContent = value;
    else node.setAttribute(key, value === true ? "" : value);
  }
  for (const child of children.flat()) {
    if (child === null || child === undefined || child === false) continue;
    node.append(child);
  }
  return node;
}

function svgCheck() {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("viewBox", "0 0 24 24"); svg.setAttribute("aria-hidden", "true"); svg.setAttribute("focusable", "false");
  const p = document.createElementNS(ns, "path");
  p.setAttribute("d", "m5 12.5 4.5 4.5L19 7.5"); p.setAttribute("fill", "none"); p.setAttribute("stroke", "currentColor");
  p.setAttribute("stroke-width", "3.5"); p.setAttribute("stroke-linecap", "round"); p.setAttribute("stroke-linejoin", "round");
  svg.append(p); return svg;
}

const resolve = (v) => (typeof v === "function" ? v(state.answers) : v);
const dashboardPromised = () => RESULTS.mode === "after" || RESULTS.mode === "both";
const compareEnabled   = () => RESULTS.mode === "live"  || RESULTS.mode === "both";
const draftTag = () => (CONTENT.status !== "approved" ? el("span", { class: "tag-draft", text: "Draft: awaiting fact-check" }) : null);

/* ---------- 4.2  State and page parts ------------------------------------- */
const state = {
  current: "intro",
  answers: {},         // { usedPastWeek: ["Chatbots or AI assistants"], heardBefore: "I know a little", ... }
  opened: [],          // ids of explainers this person opened (saved with their answers)
  expanded: {},        // which explainer panels are currently open
  compareShown: {},    // which comparison panels they asked to see
  industryView: null,  // industry whose explainer is being viewed
  maxScreen: 0,        // furthest screen reached (progress bar lets people go back to these)
  completed: false,
  sending: false,
  lastTicked: [],      // Screen 5 questions ticked (for the thank-you screen)
  compare: { status: "idle", data: null, isSample: false }
};

const dom = {
  intro: $("screen-intro"), form: $("questionnaire"), done: $("screen-done"), host: $("step-host"),
  start: $("start-button"), back: $("back-button"), next: $("next-button"),
  progressWrap: $("progress-wrap"), progressLabel: $("progress-label"), story: $("story"),
  status: $("form-status"), error: $("form-error"), honeypot: $("website"),
  testBanner: $("test-banner"), logo: $("brand-logo"),
  doneTitle: $("done-title"), doneMessage: $("done-message"),
  debugBox: $("debug-box"), debugOutput: $("debug-output"), restart: $("restart-button"),
  mightLike: $("might-like")
};

/* ---------- 4.3  Which steps apply to this person? ------------------------ */
const getPath = () => STEPS.filter((s) => !s.showIf || s.showIf(state.answers));
const getStep = (id) => STEPS.find((s) => s.id === id);
const isQuestion = (s) => s.countsAsQuestion !== false;
const markOpened = (id) => { if (!state.opened.includes(id)) state.opened.push(id); };

function hasAnswer(step) {
  const v = state.answers[step.id];
  if (step.type === "multi") return Array.isArray(v) && v.length > 0;
  if (step.type === "text") return typeof v === "string" && v.trim() !== "";
  if (step.type === "plan") return true;
  return v !== undefined && v !== null && v !== "";
}

/* ---------- 4.4  Drawing a step ------------------------------------------- */
function renderStep(step) {
  const sc = STORY[step.screen];
  const path = getPath();
  const first = path.find((s) => s.screen === step.screen) === step;
  const headingId = `${step.id}-title`, hintId = `${step.id}-hint`;

  const title = resolve(step.title);
  const hintText = resolve(step.hint);
  const heading = el("h2", { id: headingId, class: "step__title", tabindex: "-1", text: title });
  const hint = hintText ? el("p", { id: hintId, class: "step__hint", text: hintText }) : null;

  let body;
  if (step.type === "single" || step.type === "multi") body = renderChoices(step, headingId, hint ? hintId : null);
  else if (step.type === "text") body = renderTextBox(step, headingId, hint ? hintId : null);
  else if (step.type === "scale") body = renderScale(step, headingId, hint ? hintId : null);
  else if (step.type === "plan") { body = renderPlan(); markOpened("plan"); }

  dom.host.setAttribute("data-accent", sc.accent);
  dom.host.replaceChildren(el("div", { class: "step" },
    first ? el("p", { class: "step__kicker", text: `Screen ${step.screen + 1} · ${sc.name}` }) : null,
    first && sc.bridge ? el("p", { class: "step__bridge", text: sc.bridge }) : null,
    heading, hint, body,
    el("div", { class: "slot", "data-slot": "explainer" }),
    el("div", { class: "slot", "data-slot": "compare" })
  ));
  syncStep(step);
}

/* Pick-one and pick-several */
function renderChoices(step, headingId, hintId) {
  const multi = step.type === "multi";
  const saved = state.answers[step.id];
  const wrapper = el("div", {});
  const counter = step.maxSelect
    ? el("p", { id: `${step.id}-limit`, class: "limit-note", "aria-live": "polite" }) : null;
  const list = el("div", { class: "options", role: multi ? "group" : "radiogroup", "aria-labelledby": headingId, "aria-describedby": hintId });

  step.options.forEach((option, index) => {
    const value = optValue(option);
    const inputId = `${step.id}-option-${index}`;
    const input = el("input", {
      type: multi ? "checkbox" : "radio", id: inputId, name: step.id, value,
      "data-exclusive": option.exclusive ? "true" : false,
      "data-allow-text": option.allowText ? "true" : false
    });
    input.checked = multi ? Array.isArray(saved) && saved.includes(value) : saved === value;

    const box = el("span", { class: "option__box" },
      option.icon ? el("span", { class: "option__icon", "aria-hidden": "true", text: option.icon }) : null,
      el("span", { class: "option__text" },
        el("span", { class: "option__label", text: option.label }),
        option.hint ? el("span", { class: "option__hint", text: option.hint }) : null),
      el("span", { class: "option__mark", "aria-hidden": "true" }, svgCheck()));

    const wrap = el("div", { class: "option-wrap", "data-value": value, "data-key": option.key || false },
      el("label", { class: multi ? "option option--multi" : "option" }, input, box));

    if (option.allowText) {
      const textId = `${step.id}-other-text`;
      const textInput = el("input", { type: "text", id: textId, class: "text-input", maxlength: "200", autocomplete: "off", "data-other-for": step.id });
      textInput.value = state.answers[`${step.id}__text`] || "";
      wrap.append(el("div", { class: "other-field", "data-other-field": "true", hidden: true },
        el("label", { class: "other-field__label", for: textId, text: option.textLabel || "Please tell us more" }), textInput));
    }
    if (option.key) wrap.append(el("div", { class: "know-slot", "data-know-slot": option.key }));
    list.append(wrap);
  });
  if (counter) wrapper.append(counter);
  wrapper.append(list);
  return wrapper;
}

/* Open writing box */
function renderTextBox(step, headingId, hintId) {
  const counterId = `${step.id}-counter`;
  const area = el("textarea", {
    id: `${step.id}-textarea`, class: "textarea", rows: "7", maxlength: String(step.maxLength || 1500),
    placeholder: step.placeholder || "", "aria-labelledby": headingId,
    "aria-describedby": [hintId, counterId].filter(Boolean).join(" ")
  });
  area.value = state.answers[step.id] || "";
  const counter = el("p", { id: counterId, class: "counter", "aria-hidden": "true" });
  const update = () => { counter.textContent = `${area.value.length} / ${area.maxLength}`; };
  area.addEventListener("input", update); update();
  return el("div", {}, area, counter);
}

/* 0–10 scale plus "Not sure" */
function renderScale(step, headingId, hintId) {
  const saved = state.answers[step.id];
  const wrap = el("div", { class: "scale-group", role: "radiogroup", "aria-labelledby": headingId, "aria-describedby": hintId });
  const scale = el("div", { class: "scale" });
  for (let n = 0; n <= 10; n++) {
    const value = String(n);
    const input = el("input", { type: "radio", name: step.id, id: `${step.id}-${n}`, value });
    input.checked = saved === value;
    const sr = n === 0 ? `, ${step.lowSrText}` : n === 10 ? `, ${step.highSrText}` : "";
    scale.append(el("label", { class: "scale__item" }, input,
      el("span", { class: "scale__num" }, value, sr ? el("span", { class: "sr-only", text: sr }) : null)));
  }
  const ends = el("div", { class: "scale__ends", "aria-hidden": "true" }, el("span", { text: step.lowLabel }), el("span", { text: step.highLabel }));
  const nsInput = el("input", { type: "radio", name: step.id, id: `${step.id}-notsure`, value: step.notSure.label });
  nsInput.checked = saved === step.notSure.label;
  const notSure = el("div", { class: "option-wrap" }, el("label", { class: "option" }, nsInput,
    el("span", { class: "option__box" },
      el("span", { class: "option__text" }, el("span", { class: "option__label", text: step.notSure.label })),
      el("span", { class: "option__mark", "aria-hidden": "true" }, svgCheck()))));
  wrap.append(scale, ends, notSure);
  return wrap;
}

/* The "Here's what's planned" screen (shown to everyone) */
function renderPlan() {
  const strandCards = PLAN.strands.map((s) =>
    el("li", { class: "plan-strand" },
      el("span", { class: "plan-strand__icon", "aria-hidden": "true", text: s.icon }),
      el("div", {}, el("h4", { class: "plan-strand__title", text: s.title }), el("p", { class: "plan-strand__text", text: s.text }),
        s.link ? el("p", { class: "plan-strand__link", text: s.link }) : null)));
  return el("div", { class: "plan" },
    el("p", { class: "plan__tags" }, draftTag()),
    el("p", { class: "plan__lead", text: PLAN.lead }),
    el("div", { class: "plan-box plan-box--decided" },
      el("h3", { class: "plan-box__title" }, el("span", { "aria-hidden": "true", text: "✔ " }), PLAN.decided.title),
      el("p", { text: PLAN.decided.text })),
    el("p", { class: "plan__spend", text: PLAN.spendingIntro }),
    el("ul", { class: "plan-strands" }, strandCards),
    el("div", { class: "plan-box plan-box--open" },
      el("h3", { class: "plan-box__title" }, el("span", { "aria-hidden": "true", text: "✎ " }), PLAN.open.title),
      el("p", { text: PLAN.open.text })),
    PLAN.sources ? el("p", { class: "plan__sources", text: PLAN.sources }) : null,
    videoBlock("plan", VIDEOS.plan));
}

/* ---------- 4.5  Explainers (layered: one line, "tell me more", optional video) ---------- */
function videoBlock(id, video) {
  if (!video || isBlank(video.url)) return null;
  return el("div", { class: "video", "data-video-id": id },
    el("button", { type: "button", class: "button button--ghost button--small", "data-action": "load-video", "data-id": id, "data-url": video.url, "data-title": video.title || "Video" },
      "▶ Watch a short video"));
}

// A generic layered explainer card.
function explainerCard({ id, line, title, buttonText, paragraphs, video, missingNote }) {
  const open = !!state.expanded[id];
  const panelId = `ex-${id}`;
  return el("aside", { class: "explainer", "aria-label": "Explainer" },
    el("p", { class: "explainer__label" }, el("span", { "aria-hidden": "true", text: "💡 " }), "Explainer ", draftTag()),
    line ? el("p", { class: "explainer__line", text: line }) : null,
    el("button", {
      type: "button", class: "link-button", "data-action": "toggle", "data-id": id,
      "data-closed-text": buttonText, "data-open-text": "Show less",
      "aria-expanded": String(open), "aria-controls": panelId
    }, open ? "Show less" : buttonText),
    el("div", { id: panelId, class: "explainer__panel", hidden: !open },
      missingNote ? el("p", { class: "editor-note", text: missingNote }) : null,
      (paragraphs || []).map((p) => el("p", { text: p })),
      videoBlock(id, video)));
}

// Interactive: show the "Tell me more" toggle result.
function togglePanel(button) {
  const id = button.dataset.id, panel = $(`ex-${id}`) || $(`know-${id}`);
  if (!panel) return;
  const nowOpen = panel.hidden;               // currently hidden -> will open
  panel.hidden = !nowOpen;
  button.setAttribute("aria-expanded", String(nowOpen));
  button.textContent = nowOpen ? (button.dataset.openText || "Show less") : (button.dataset.closedText || "Tell me more");
  state.expanded[id] = nowOpen;
  if (nowOpen) markOpened(id);
}

function loadVideo(button) {
  const holder = button.closest(".video");
  const frame = el("iframe", {
    src: button.dataset.url, title: button.dataset.title, loading: "lazy", class: "video__frame",
    allow: "accelerometer; encrypted-media; picture-in-picture; fullscreen", referrerpolicy: "no-referrer",
    sandbox: "allow-scripts allow-same-origin allow-presentation", allowfullscreen: true
  });
  holder.replaceChildren(frame);
  markOpened("video-" + button.dataset.id);
}

/* "Industry" explainer: tailored to their answer, with a way to peek at the others */
function industryCard(step) {
  const answer = state.answers[step.id];
  if (!answer) return null;
  const names = Object.keys(INDUSTRY_EXPLAINERS);
  const view = state.industryView || (names.includes(answer) ? answer : null);
  const content = view ? INDUSTRY_EXPLAINERS[view] : null;
  const id = view ? `industry-${slug(view)}` : "industry-pick";
  const open = !!state.expanded[id] || (!content);

  const chips = el("div", { class: "chip-row chip-row--wrap" },
    el("span", { class: "chip-row__label", id: "ind-chips-label", text: answer === NOT_SURE_LABEL || !content ? "Pick one to see an example:" : "Curious about another industry?" }),
    el("ul", { class: "chip-row__list", "aria-labelledby": "ind-chips-label" },
      names.filter((n) => n !== view).map((n) =>
        el("li", {}, el("button", { type: "button", class: "chip-button", "data-action": "industry-view", "data-name": n, text: n })))));

  const lineText = content
    ? `Here’s one way AI is already used in ${view.toLowerCase()}, and one thing it isn’t good at.`
    : "Not sure which? No problem. You can look at an example from any industry.";

  return el("aside", { class: "explainer", "aria-label": "Explainer" },
    el("p", { class: "explainer__label" }, el("span", { "aria-hidden": "true", text: "💡 " }), "Explainer ", draftTag()),
    el("p", { class: "explainer__line", text: lineText }),
    content ? el("button", {
      type: "button", class: "link-button", "data-action": "toggle", "data-id": id,
      "data-closed-text": "Show me", "data-open-text": "Show less",
      "aria-expanded": String(open), "aria-controls": `ex-${id}`
    }, open ? "Show less" : "Show me") : null,
    content ? el("div", { id: `ex-${id}`, class: "explainer__panel", hidden: !open },
      el("div", { class: "balance" },
        el("div", { class: "balance__item balance__item--yes" }, el("h3", { text: "One way it’s already used" }), el("p", { text: content.works })),
        el("div", { class: "balance__item balance__item--no" }, el("h3", { text: "One thing it isn’t good at" }), el("p", { text: content.struggles })))) : null,
    chips);
}

/* "What we know so far" box under a ticked Screen 5 question */
function knowPanel(key, expandedId) {
  const k = KNOW[key];
  if (!k) return null;
  const sourceText = !isBlank(k.source) ? "Source: " + k.source : (CONTENT.status !== "approved" ? "Source: to be added by the Authority" : "");
  return el("div", { id: `know-${key}`, class: "know__panel", hidden: !state.expanded[key] },
    el("p", { class: "know__heading", text: "What we know so far" }), el("p", { text: k.known }),
    el("p", { class: "know__heading", text: "What isn’t known yet" }), el("p", { text: k.unknown }),
    sourceText ? el("p", { class: "know__source", text: sourceText }) : null);
}
function knowToggle(key) {
  const open = !!state.expanded[key];
  return el("button", {
    type: "button", class: "link-button", "data-action": "toggle", "data-id": key,
    "data-closed-text": "What we know so far", "data-open-text": "Hide",
    "aria-expanded": String(open), "aria-controls": `know-${key}`
  }, open ? "Hide" : "What we know so far");
}

/* ---------- 4.6  Live comparison ("how others answered so far") ------------------------ */
// Reads a tiny CSV: question,option,count  (quotes and commas are handled).
function parseCsv(text) {
  const rows = []; let row = [], cur = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) {
      if (ch === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += ch;
    } else if (ch === '"') q = true;
    else if (ch === ",") { row.push(cur); cur = ""; }
    else if (ch === "\n" || ch === "\r") { if (ch === "\r" && text[i + 1] === "\n") i++; row.push(cur); rows.push(row); row = []; cur = ""; }
    else cur += ch;
  }
  if (cur !== "" || row.length) { row.push(cur); rows.push(row); }
  return rows.filter((r) => r.some((c) => c.trim() !== ""));
}
function compareFromCsv(text) {
  const rows = parseCsv(text); const data = {};
  rows.forEach((r, i) => {
    if (r.length < 3) return;
    const [q, opt, cnt] = [r[0].trim(), r[1].trim(), Number(r[2])];
    if (i === 0 && /^question$/i.test(q)) return;          // header row
    if (!q || !opt || !Number.isFinite(cnt)) return;
    const d = data[q] || (data[q] = { answered: null, counts: {} });
    if (opt === "__answered") d.answered = cnt; else d.counts[opt] = cnt;
  });
  Object.values(data).forEach((d) => { if (d.answered === null) d.answered = Object.values(d.counts).reduce((a, b) => a + b, 0); });
  return data;
}
// Example numbers shown in preview mode only (so you can see the feature before it is wired up).
function sampleCompare() {
  const data = {}; let seed = 7;
  const rnd = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
  STEPS.filter((s) => s.compare).forEach((s) => {
    const answered = 87; const counts = {};
    const opts = s.type === "scale" ? [...Array(11).keys()].map(String).concat([s.notSure.label]) : s.options.map(optValue);
    if (s.type === "multi") opts.forEach((o) => { counts[o] = Math.round(answered * (0.12 + rnd() * 0.55)); });
    else { let left = answered; opts.forEach((o, i) => { const c = i === opts.length - 1 ? left : Math.round(left * (0.15 + rnd() * 0.4)); counts[o] = c; left -= c; }); }
    data[s.id] = { answered, counts };
  });
  return data;
}

function ensureCompareData() {
  const c = state.compare;
  if (c.status === "ready" || c.status === "error") return Promise.resolve();
  if (c.promise) return c.promise;
  if (isBlank(RESULTS.liveCsvUrl) || /^PASTE/.test(RESULTS.liveCsvUrl)) {
    c.status = "ready"; c.data = sampleCompare(); c.isSample = true; return Promise.resolve();
  }
  c.status = "loading";
  const controller = new AbortController(); const timer = setTimeout(() => controller.abort(), 8000);
  c.promise = fetch(RESULTS.liveCsvUrl, { cache: "no-store", credentials: "omit", referrerPolicy: "no-referrer", signal: controller.signal })
    .then((r) => { if (!r.ok) throw new Error("bad status"); return r.text(); })
    .then((t) => { c.data = compareFromCsv(t); c.status = "ready"; })
    .catch(() => { c.status = "error"; })
    .finally(() => { clearTimeout(timer); c.promise = null; });
  return c.promise;
}

function comparePanel(step) {
  const c = state.compare;
  const box = el("section", { class: "compare", "aria-label": "How others answered so far" });
  box.append(el("h3", { class: "compare__title", text: "How others answered so far" }));
  if (c.status === "loading" || c.status === "idle") { box.append(el("p", { class: "compare__meta", text: "Loading…" })); return box; }
  if (c.status === "error") { box.append(el("p", { class: "compare__meta", text: "We couldn’t load the comparison just now. You can carry on. Nothing is lost." })); return box; }
  const d = c.data[step.id];
  const answered = d ? d.answered : 0;
  if (!d || answered < RESULTS.minResponsesToShow) {
    box.append(el("p", { class: "compare__meta", text: "Not enough people have answered yet to show a fair comparison. Please check the public results later." }));
    return box;
  }
  box.append(el("p", { class: "compare__meta" }, `Based on ${answered} ${answered === 1 ? "person" : "people"} so far. ${step.type === "multi" ? "People could choose several, so percentages can add up to more than 100%. " : ""}There’s no right answer.`,
    c.isSample ? el("strong", { class: "compare__sample", text: " Example numbers for preview only." }) : null));

  const mine = state.answers[step.id];
  const isMine = (v) => (Array.isArray(mine) ? mine.includes(v) : mine === v);
  const pct = (v) => Math.round(((d.counts[v] || 0) / answered) * 100);

  if (step.type === "scale") {
    const labels = [...Array(11).keys()].map(String);
    const max = Math.max(1, ...labels.map(pct));
    const hist = el("ol", { class: "hist", "aria-label": "Share of people giving each score from 0 to 10" },
      labels.map((v) => el("li", { class: "hist__col" + (isMine(v) ? " hist__col--mine" : ""), "aria-label": `${v}: ${pct(v)}%${isMine(v) ? " (your answer)" : ""}` },
        el("span", { class: "hist__pct", text: pct(v) + "%" }),
        el("span", { class: "hist__bar", style: `height:${Math.max(4, (pct(v) / max) * 100)}%` }),
        el("span", { class: "hist__num", text: v }),
        isMine(v) ? el("span", { class: "chip-you", text: "You" }) : null)));
    box.append(hist);
    const ns = step.notSure.label;
    box.append(el("p", { class: "compare__meta" }, `Not sure: ${pct(ns)}%`, isMine(ns) ? el("span", { class: "chip-you", text: "You" }) : null));
  } else {
    const rows = step.options.map((o) => {
      const v = optValue(o), p = pct(v);
      return el("li", { class: "compare__row" + (isMine(v) ? " compare__row--mine" : "") },
        el("span", { class: "compare__label" }, o.label.replace(/ \(please say\)$/, ""), isMine(v) ? el("span", { class: "chip-you", text: "You" }) : null),
        el("span", { class: "compare__bar", "aria-hidden": "true" }, el("span", { style: `width:${p}%` })),
        el("span", { class: "compare__pct", text: p + "%" }));
    });
    box.append(el("ul", { class: "compare__list" }, rows));
  }
  return box;
}

/* ---------- 4.7  Keeping the extras in step with the answers ---------------------------- */
function syncStep(step) {
  syncOtherFields();
  applyLimit(step);
  syncKnowSlots(step);
  refreshExplainerSlot(step);
  refreshCompareSlot(step);
  refreshControls();
}

function syncOtherFields() {
  dom.host.querySelectorAll(".option-wrap").forEach((wrap) => {
    const box = wrap.querySelector('input[data-allow-text="true"]'), field = wrap.querySelector("[data-other-field]");
    if (box && field) field.hidden = !box.checked;
  });
}

// "Choose up to three": once three are ticked the others switch off until one is un-ticked.
function applyLimit(step) {
  if (!step.maxSelect) return;
  const boxes = [...dom.host.querySelectorAll('input[type="checkbox"]')];
  const ticked = boxes.filter((b) => b.checked && b.dataset.exclusive !== "true").length;
  const full = ticked >= step.maxSelect;
  boxes.forEach((b) => {
    const lock = full && !b.checked && b.dataset.exclusive !== "true";
    b.disabled = lock;
    b.closest(".option").classList.toggle("option--locked", lock);
  });
  const note = $(`${step.id}-limit`);
  if (note) note.textContent = full
    ? `You’ve chosen ${step.maxSelect}. Un-tick one if you’d like to swap.`
    : ticked > 0 ? `${ticked} of ${step.maxSelect} chosen` : "";
}

// Under each ticked Screen 5 question: a "What we know so far" button and box.
function syncKnowSlots(step) {
  if (step.id !== "questions") return;
  dom.host.querySelectorAll(".option-wrap[data-key]").forEach((wrap) => {
    const key = wrap.dataset.key, slot = wrap.querySelector("[data-know-slot]"), box = wrap.querySelector('input[type="checkbox"]');
    if (!slot || !box) return;
    const has = slot.firstChild;
    const panel = knowPanel(key);
    if (box.checked && !has && panel) slot.append(knowToggle(key), panel);
    else if (!box.checked && has) slot.replaceChildren();
  });
}

function refreshExplainerSlot(step) {
  const slot = dom.host.querySelector('[data-slot="explainer"]');
  if (!slot) return;
  slot.replaceChildren();
  const ex = step.explainer;

  if (step.id === "usedPastWeek" && hasAnswer(step)) {
    const picks = state.answers[step.id];
    const onlyNone = picks.every((p) => p === "None of these" || p === "Not sure");
    slot.append(explainerCard({ id: "q1", line: onlyNone ? Q1_EXPLAINER.lineNone : Q1_EXPLAINER.line, buttonText: "Tell me more", paragraphs: Q1_EXPLAINER.more, video: ex.video }));
  }
  if (step.id === "childGoals") {
    const have = !isBlank(CLASSROOM_EXAMPLE);
    if (have || setupVisible())
      slot.append(explainerCard({ id: "classroom", title: ex.title, line: "", buttonText: ex.title, video: ex.video,
        paragraphs: have ? [CLASSROOM_EXAMPLE] : [], missingNote: have ? "" : "Editor note: the classroom example hasn’t been added yet (CLASSROOM_EXAMPLE in script.js). It is hidden from the public until it is." }));
  }
  if (step.tailored) { const c = industryCard(step); if (c) slot.append(c); }
}

function refreshCompareSlot(step) {
  const slot = dom.host.querySelector('[data-slot="compare"]');
  if (!slot) return;
  slot.replaceChildren();
  if (!step.compare || !compareEnabled() || !hasAnswer(step)) return;
  if (state.compareShown[step.id] || RESULTS.autoShow) {
    if (RESULTS.autoShow && !state.compareShown[step.id]) { state.compareShown[step.id] = true; markOpened("compare-" + step.id); }
    slot.append(comparePanel(step));
    if (state.compare.status !== "ready" && state.compare.status !== "error")
      ensureCompareData().then(() => { if (state.current === step.id) refreshCompareSlot(step); });
  } else {
    slot.append(el("button", { type: "button", class: "button button--ghost button--small", "data-action": "compare", "data-id": step.id }, "👥 See how others answered so far"));
  }
}

/* ---------- 4.8  Reacting to what people do ------------------------------------------------ */
dom.host.addEventListener("change", (event) => {
  const input = event.target;
  if (!(input instanceof HTMLInputElement)) return;
  const step = getStep(state.current);
  if (!step) return;

  if (step.type === "single" || step.type === "scale") state.answers[step.id] = input.value;

  if (step.type === "multi" && input.type === "checkbox") {
    if (input.checked) {                         // exclusive options ("None of these" etc.)
      const exclusive = input.dataset.exclusive === "true";
      dom.host.querySelectorAll('input[type="checkbox"]').forEach((other) => {
        if (other === input) return;
        if (exclusive || other.dataset.exclusive === "true") other.checked = false;
      });
    }
    state.answers[step.id] = [...dom.host.querySelectorAll('input[type="checkbox"]:checked')].map((c) => c.value);
  }
  if (step.id === "industry") state.industryView = null;
  syncStep(step);
});

dom.host.addEventListener("input", (event) => {
  const input = event.target, step = getStep(state.current);
  if (!step) return;
  if (input.tagName === "TEXTAREA") state.answers[step.id] = input.value;
  if (input.dataset && input.dataset.otherFor) state.answers[`${input.dataset.otherFor}__text`] = input.value;
  refreshControls();
});

dom.host.addEventListener("click", (event) => {
  const target = event.target.closest("[data-action]");
  if (!target) return;
  const step = getStep(state.current);
  const action = target.dataset.action;

  if (action === "toggle") togglePanel(target);
  else if (action === "load-video") loadVideo(target);
  else if (action === "industry-view") {
    state.industryView = target.dataset.name;
    state.expanded[`industry-${slug(target.dataset.name)}`] = true;
    markOpened(`industry-${slug(target.dataset.name)}`);
    refreshExplainerSlot(step);
    const btn = dom.host.querySelector('[data-action="toggle"]'); if (btn) btn.focus();
  } else if (action === "compare") {
    state.compareShown[step.id] = true; markOpened("compare-" + step.id);
    refreshCompareSlot(step);
    ensureCompareData().then(() => { if (state.current === step.id) refreshCompareSlot(step); });
  }
});

/* ---------- 4.9  Progress bar (the story) and button labels ------------------------------------ */
function buildStoryNav() {
  dom.story.replaceChildren(...STORY.map((sc, i) =>
    el("li", { class: "story__item" },
      el("button", { type: "button", class: "story__seg", "data-screen": String(i), "data-accent": sc.accent },
        el("span", { class: "story__bar" }, el("span", { class: "story__fill" })),
        el("span", { class: "story__name", text: sc.name })))));
}

function refreshControls() {
  const step = getStep(state.current);
  if (!step) return;
  const path = getPath();
  const inScreen = path.filter((s) => s.screen === step.screen);
  const idx = inScreen.indexOf(step);
  state.maxScreen = Math.max(state.maxScreen, step.screen);

  const questions = path.filter(isQuestion);
  const qNum = isQuestion(step) ? questions.indexOf(step) + 1 : null;
  dom.progressLabel.replaceChildren(
    el("span", {}, el("strong", { text: `Screen ${step.screen + 1} of ${STORY.length}` }), `: ${STORY[step.screen].name}`),
    qNum ? el("span", { class: "progress__q", text: `Question ${qNum} of ${questions.length}` }) : el("span", { class: "progress__q", text: "A quick read" }));

  dom.story.querySelectorAll(".story__seg").forEach((btn) => {
    const i = Number(btn.dataset.screen);
    const done = i < step.screen, current = i === step.screen, reachable = i <= state.maxScreen && !current;
    btn.classList.toggle("is-done", done); btn.classList.toggle("is-current", current);
    btn.style.setProperty("--fill", done ? "100%" : current ? Math.max(35, Math.round((idx / inScreen.length) * 100)) + "%" : "0%");
    btn.disabled = !reachable && !current;
    btn.setAttribute("aria-label", `Screen ${i + 1}: ${STORY[i].name}${current ? " (you are here)" : done ? ", completed. Go back to it" : reachable ? ". Go to it" : ", not reached yet"}`);
    if (current) btn.setAttribute("aria-current", "step"); else btn.removeAttribute("aria-current");
  });

  if (state.sending) return;
  const isLast = path[path.length - 1] === step;
  if (isLast) dom.next.textContent = "Send my answers";
  else if (step.type === "plan") dom.next.textContent = "Continue";
  else dom.next.textContent = hasAnswer(step) ? "Next" : "Skip";
}

dom.story.addEventListener("click", (event) => {
  const btn = event.target.closest(".story__seg");
  if (!btn || state.sending) return;
  const i = Number(btn.dataset.screen);
  const target = getPath().find((s) => s.screen === i);
  if (target && target.id !== state.current) showScreen(target.id);
});

/* ---------- 4.10  Moving between screens ------------------------------------------------------------ */
function showScreen(id, { push = true } = {}) {
  if (id === "done" && !state.completed) id = "intro";
  if (state.completed && id !== "done" && id !== "intro") id = "done";
  const target = getStep(id);
  if (target && !getPath().includes(target)) {
    const earlier = STEPS.slice(0, STEPS.indexOf(target)).reverse().find((s) => getPath().includes(s));
    id = earlier ? earlier.id : "intro";
  }
  state.current = id;
  dom.error.hidden = true; dom.status.textContent = "";
  dom.intro.hidden = id !== "intro";
  dom.form.hidden = id === "intro" || id === "done";
  dom.done.hidden = id !== "done";
  dom.progressWrap.hidden = id === "intro" || id === "done";

  let focusTarget;
  if (id === "intro") focusTarget = $("intro-title");
  else if (id === "done") focusTarget = dom.doneTitle;
  else { renderStep(getStep(id)); focusTarget = dom.host.querySelector(".step__title"); }

  if (push) {
    const index = ((history.state && history.state.index) || 0) + 1;
    try { history.pushState({ id, index }, "", id === "intro" ? location.pathname + location.search : `#${id}`); } catch (e) { /* ignore */ }
  }
  window.scrollTo({ top: 0, behavior: "instant" });
  if (focusTarget) focusTarget.focus({ preventScroll: true });
}

window.addEventListener("popstate", (event) => showScreen((event.state && event.state.id) || "intro", { push: false }));

function goNext() {
  const path = getPath();
  const next = path[path.findIndex((s) => s.id === state.current) + 1];
  if (next) showScreen(next.id); else finish();
}
function goBack() {
  if (state.sending) return;
  const path = getPath(), pos = path.findIndex((s) => s.id === state.current);
  const previous = pos > 0 ? path[pos - 1].id : "intro";
  if (history.state && history.state.index > 0) history.back(); else showScreen(previous, { push: false });
}

/* ---------- 4.11  Sending the answers to Google Forms -------------------------------------------------- */
const cleanFormUrl = (u) => String(u || "").trim().replace(/\/viewform.*$/i, "/formResponse").replace(/\?.*$/, "");
const cleanEntryId = (v) => { v = String(v || "").trim(); return /^\d+$/.test(v) ? `entry.${v}` : v; };
const FORM_URL_RE = /^https:\/\/docs\.google\.com\/forms\/d\/e\/[A-Za-z0-9_-]+\/formResponse$/;

function getConfigProblems() {
  const problems = [];
  if (!FORM_URL_RE.test(cleanFormUrl(GOOGLE_FORM.formResponseUrl))) problems.push("formResponseUrl is not set (or is not a valid Google Forms /formResponse address).");
  STEPS.filter((s) => s.type !== "plan").forEach((s) => {
    if (!/^entry\.\d+$/.test(cleanEntryId(GOOGLE_FORM.entries[s.id]))) problems.push(`entries.${s.id} is not set (should look like entry.1234567890).`);
  });
  if (!/^entry\.\d+$/.test(cleanEntryId(GOOGLE_FORM.entries.explainersOpened))) problems.push("entries.explainersOpened is not set.");
  if (GOOGLE_FORM.entries.version && !/^entry\.\d+$/.test(cleanEntryId(GOOGLE_FORM.entries.version))) problems.push('entries.version is set but not valid. Leave it as "" if unused.');
  return problems;
}
const isConfigured = () => getConfigProblems().length === 0;

// What gets saved in the "Explainers opened" column. Every name is unambiguous so the
// dashboard can count each one reliably (e.g. "know-energy" is never confused with "explainer-industry-energy").
function openedName(id) {
  if (id === "plan") return "plan-viewed";
  if (id === "q1" || id === "classroom" || id.startsWith("industry-")) return "explainer-" + id;
  if (id.startsWith("compare-") || id.startsWith("video-")) return id;
  return "know-" + id;            // the Screen 5 "What we know so far" boxes
}

// Turn the stored answers into one tidy piece of text per question (only steps that applied to this person).
function buildPayload() {
  const payload = {};
  for (const step of getPath()) {
    if (step.type === "plan") continue;
    const value = state.answers[step.id]; let text = "";
    if (step.type === "multi") {
      const picked = Array.isArray(value) ? value : [];
      text = picked.map((v) => {
        const opt = step.options.find((o) => optValue(o) === v);
        const extra = opt && opt.allowText ? (state.answers[`${step.id}__text`] || "").trim() : "";
        return extra ? `${v}: ${extra}` : v;
      }).join(GOOGLE_FORM.multiSelectSeparator);
    } else if (typeof value === "string") text = value.trim();
    if (text !== "") payload[step.id] = text;
  }
  if (state.opened.length) payload.explainersOpened = state.opened.map(openedName).join(GOOGLE_FORM.multiSelectSeparator);
  if (GOOGLE_FORM.entries.version) payload.version = QUESTIONNAIRE_VERSION;
  return payload;
}

// "no-cors" is how a website talks to Google Forms: the browser sends the data but
// is NOT allowed to read Google's reply. So success here means "Google's server
// answered", not "Google accepted it". (An honest limit of this approach.)
async function postToGoogle(url, fields, timeoutMs) {
  const body = new URLSearchParams();
  for (const [key, value] of fields) body.append(key, value);
  const controller = new AbortController(); const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    await fetch(url, { method: "POST", mode: "no-cors", credentials: "omit", cache: "no-store", referrerPolicy: "no-referrer", body, signal: controller.signal });
    return true;
  } catch (e) { return false; } finally { clearTimeout(timer); }
}
const sendAnswers = (payload) => postToGoogle(cleanFormUrl(GOOGLE_FORM.formResponseUrl),
  Object.entries(payload).map(([k, v]) => [cleanEntryId(GOOGLE_FORM.entries[k]), v]), GOOGLE_FORM.timeoutMs);

async function finish() {
  if (state.sending) return;
  state.lastTicked = Array.isArray(state.answers.questions) ? [...state.answers.questions] : [];

  if (dom.honeypot.value.trim() !== "") {            // spam trap: pretend all is well
    state.completed = true; state.answers = {}; showScreen("done"); renderDone("sent", null); return;
  }
  const payload = buildPayload();
  if (!isConfigured()) {                            
    state.completed = true; state.answers = {}; showScreen("done"); renderDone("test", payload); return;
  }
  state.sending = true; dom.error.hidden = true; dom.next.disabled = true; dom.back.disabled = true;
  dom.next.textContent = "Sending…"; dom.status.textContent = "Sending your answers…";
  const ok = await sendAnswers(payload);
  state.sending = false; dom.next.disabled = false; dom.back.disabled = false; dom.status.textContent = "";
  if (ok) { state.completed = true; state.answers = {}; showScreen("done"); renderDone("sent", null); }
  else {
    dom.next.textContent = "Try again"; dom.error.hidden = false;
    dom.error.replaceChildren(
      el("p", {}, el("strong", { text: "We couldn’t confirm that your answers were sent." })),
      el("p", { text: "Please check your internet connection and press “Try again”. Your answers are still here, so nothing has been lost." }));
  }
}

/* ---------- 4.12  Thank-you screen: close the loop ---------------------------------------------------------- */
function nextStepsText() {
  if (!dashboardPromised()) return "";
  const when = RESULTS.publishDate ? `on ${RESULTS.publishDate} the results go` : "the results will go";
  const use = !isBlank(THANK_YOU.who) && !isBlank(THANK_YOU.decides) ? ` ${THANK_YOU.who} will use them to decide ${THANK_YOU.decides}.` : "";
  return `Here’s what happens next: ${when} on a public dashboard${use ? ";" : "."}${use}`;
}

function renderDone(kind, payload) {
  dom.doneMessage.replaceChildren(
    el("span", { text: kind === "test" ? THANK_YOU.test : THANK_YOU.sent }),
    nextStepsText() ? el("span", { class: "done__next", text: nextStepsText() }) : null);

  // "You might also like…": one explainer linked to a question they ticked on Screen 5
  dom.mightLike.hidden = true; dom.mightLike.replaceChildren();
  const quest = getStep("questions");
  const keys = state.lastTicked.map((v) => (quest.options.find((o) => optValue(o) === v) || {}).key).filter((k) => k && KNOW[k]);
  const pick = keys.find((k) => !state.opened.includes(k)) || keys[0];
  if (pick) {
    const label = quest.options.find((o) => o.key === pick).label;
    dom.mightLike.hidden = false;
    dom.mightLike.append(
      el("h3", { class: "done-card__title" }, "You might also like…"),
      el("p", { class: "done-card__text" }, "You said you’d like this answered: ", el("strong", { text: label }), " ", draftTag()),
      knowToggle("done-" + pick));
    const kp = knowPanelFor(pick); if (kp) dom.mightLike.append(kp);
  }

  if (kind === "test" && payload) {
    dom.debugOutput.textContent = Object.entries(payload).map(([k, v]) => `${GOOGLE_FORM.entries[k] || k}  (${k}):\n   ${v}`).join("\n\n") || "(no answers given)";
    dom.debugBox.hidden = false;
  } else { dom.debugBox.hidden = true; dom.debugOutput.textContent = ""; }
}
// The thank-you explainer uses its own element ids so it never clashes with the question screen.
function knowPanelFor(key) {
  const p = knowPanel(key); if (!p) return null;
  p.id = `know-done-${key}`; p.hidden = true; return p;
}

// Clicks on the thank-you screen (toggle the "You might also like" box)
dom.done.addEventListener("click", (event) => {
  const btn = event.target.closest('[data-action="toggle"]');
  if (!btn) return;
  const panel = $(`know-${btn.dataset.id}`);
  const nowOpen = panel.hidden; panel.hidden = !nowOpen;
  btn.setAttribute("aria-expanded", String(nowOpen)); btn.textContent = nowOpen ? "Hide" : "What we know so far";
});

/* ---------- 4.13  Start-up: landing wording, setup checker, buttons ------------------------------------------- */
const setupVisible = () => !isConfigured() || /(^|[?&])setup(=|&|$)/.test(location.search);

function fillResultsNotes() {
  const list = $("results-notes"); list.replaceChildren();
  const m = RESULTS.mode;
  if (m === "after" || m === "both") {
    list.append(el("li", { text: `When the questionnaire closes${RESULTS.closingDate ? " on " + RESULTS.closingDate : ""}, we’ll share what everyone said on a public website, so you can see the results for yourself.` }));
    if (RESULTS.moderationNote) list.append(el("li", { text: "Before anything is published, we’ll check written answers and remove personal details." }));
  }
  if (m === "live" || m === "both") list.append(el("li", { text: "As you complete this, you’ll see how your answer compares with other people who’ve taken part so far." }));
  list.hidden = list.children.length === 0;
}

function getSetupItems() {
  const items = [];
  const cfg = getConfigProblems();
  if (cfg.length) items.push("Connect the Google Form (Section 1a of script.js). " + cfg.length + " setting(s) still to fill in.");
  if (CONTENT.status !== "approved") items.push("Get every explainer fact approved by the Authority and add a source to each “What we know so far” box (Section 2), then set CONTENT.status to \"approved\".");
  if (dashboardPromised() && isBlank(RESULTS.closingDate)) items.push("RESULTS.closingDate is empty, so the start screen says “when the questionnaire closes” with no date.");
  if (dashboardPromised() && isBlank(RESULTS.publishDate)) items.push("RESULTS.publishDate is empty, so Question 8 leaves out the dashboard sentence’s date.");
  if (dashboardPromised() && (isBlank(THANK_YOU.who) || isBlank(THANK_YOU.decides))) items.push("THANK_YOU.who and THANK_YOU.decides are empty, so the thank-you screen doesn’t say who will use the results.");
  if (compareEnabled() && (isBlank(RESULTS.liveCsvUrl) || /^PASTE/.test(RESULTS.liveCsvUrl))) items.push("Live comparison (RESULTS.liveCsvUrl) isn’t connected, so it shows EXAMPLE numbers. Connect it, or set RESULTS.mode to \"after\".");
  if (isBlank(CLASSROOM_EXAMPLE)) items.push("Add the classroom example for Question 3 (CLASSROOM_EXAMPLE). It is hidden from the public until you do.");
  return items;
}

function showSetupBanner() {
  const items = getSetupItems();
  if (!setupVisible()) return;
  const unconnected = !isConfigured();
  dom.testBanner.hidden = false;
  dom.testBanner.replaceChildren(
    el("p", {}, el("strong", { text: unconnected ? "Preview mode. " : "Setup check. " }),
      unconnected ? "The Google Form isn’t connected yet, so answers are not being saved. " : "",
      items.length ? "" : "All set. Remove ?setup from the address when you’re done."),
    items.length ? el("details", { class: "test-banner__details" },
      el("summary", { text: `${items.length} thing${items.length === 1 ? "" : "s"} still to do before you share this (tap to see)` }),
      el("ul", { class: "test-banner__list" }, items.map((t) => el("li", { text: t })))) : null);
  if (items.length) console.info("[Questionnaire] Still to do:\n - " + items.join("\n - "));
}

dom.start.addEventListener("click", () => {
  state.answers = {}; state.opened = []; state.expanded = {}; state.compareShown = {}; state.industryView = null;
  state.completed = false; state.maxScreen = 0; state.lastTicked = []; dom.honeypot.value = "";
  if (compareEnabled()) ensureCompareData();           
  showScreen(getPath()[0].id);
});
dom.form.addEventListener("submit", (e) => { e.preventDefault(); if (!state.sending) goNext(); });
dom.back.addEventListener("click", goBack);
dom.restart.addEventListener("click", () => {
  state.answers = {}; state.opened = []; state.expanded = {}; state.compareShown = {}; state.industryView = null;
  state.completed = false; state.maxScreen = 0; state.lastTicked = []; showScreen("intro");
});

window.addEventListener("beforeunload", (event) => {
  if (!state.completed && state.current !== "intro" && Object.keys(state.answers).length > 0) { event.preventDefault(); event.returnValue = ""; }
});

(function init() {
  try { history.replaceState({ id: "intro", index: 0 }, "", location.pathname + location.search); } catch (e) { /* ignore */ }
  $("chip-time").textContent = TIME_ESTIMATE;
  buildStoryNav();
  fillResultsNotes();
  showSetupBanner();
  if (dom.logo) {                                        // show the logo only if the file exists
    const show = () => { if (dom.logo.naturalWidth > 0) dom.logo.hidden = false; };
    dom.logo.addEventListener("load", show); if (dom.logo.complete) show();
  }
})();
