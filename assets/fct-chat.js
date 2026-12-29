/* FCT site assistant: a self-contained, rule-based chat widget.
   - No backend, no network calls, no AI model. Every answer below is written from content that is
     already published on this website; anything it cannot match is declined and routed to a person.
   - The conversation lives only in this browser tab (sessionStorage) and is never transmitted.
   - To change an answer, edit the KB array. Keep wording consistent with the page it comes from. */
(function () {
  'use strict';
  if (window.__fctChat) return;
  window.__fctChat = true;

  /* ---------- paths (works from /, /industries/, /en/, /legal/) ---------- */
  var me = document.currentScript || document.querySelector('script[src*="fct-chat.js"]');
  var ROOT = me && me.src ? me.src.replace(/assets\/fct-chat\.js.*$/, '') : '';
  function url(p) { return /^(https?:|mailto:|tel:)/.test(p) ? p : ROOT + p; }

  var BOOK = 'https://tidycal.com/fridrick-cyber-tech/discovery-call';
  var DIAG = 'https://forms.cloud.microsoft/pages/responsepage.aspx?id=lDlLQ3jgmE2aryQaUCI8NwdXwYHrcrBIpqB3BPQJBWlUNTZPRkFCMkhHUFNGWDJVQlFSN1A3VzdNNy4u&route=shorturl';

  /* ---------- knowledge base (site content only) ---------- */
  var L = {
    book: { t: 'Book a 30-minute call', h: BOOK, x: 1 },
    contact: { t: 'Contact page', h: 'contact.html' },
    pricing: { t: 'Pricing page', h: 'pricing.html' },
    faq: { t: 'Advisory FAQs', h: 'advisory-faq.html' },
    rts: { t: 'Revenue Trust Sprint', h: 'revenue-trust-sprint.html' },
    dd: { t: 'Decision Defense', h: 'decision-defense.html' },
    crq: { t: 'CRQ & Trust Intelligence', h: 'crq.html' },
    caos: { t: 'CAOS Platform', h: 'caos.html' },
    calc: { t: 'Exposure Calculator', h: 'calculator.html' },
    about: { t: 'About the firm', h: 'about.html' },
    why: { t: 'Why FCT', h: 'comparison.html' },
    deal: { t: 'Enterprise deal readiness', h: 'enterprise-deal-readiness.html' },
    board: { t: 'Investor & board diligence', h: 'investor-board-diligence.html' }
  };

  var KB = [
    { id: 'about', q: 'What does FCT do?',
      k: ['about', 'who are you', 'what do you do', 'what does fct do', 'what is fct', 'fridrick', 'company', 'firm', 'specialise', 'specialize', 'overview', 'tell me about'],
      a: ['FRIDRICK CYBER TECH is a Cyber Risk & Trust Advisory firm for founders, executives and leadership teams when cyber risk turns into business pressure.',
          'We specialise in enterprise trust acceleration, executive cybersecurity advisory, procurement readiness, cyber risk quantification and strategic trust intelligence for growth-stage and technology-driven organisations.'],
      l: [L.about, L.why], n: ['services', 'diff', 'fit'] },

    { id: 'diff', q: 'What makes FCT different?',
      k: ['different', 'differentiate', 'unique', 'why fct', 'why choose', 'compare', 'big four', 'consultant', 'traditional', 'compliance consultant', 'versus', 'vs'],
      a: ['We connect cybersecurity work to enterprise trust, procurement readiness, revenue momentum and executive decision-making. The goal is not simply to produce more security activity. It is to make your posture easier for buyers, boards and leadership teams to understand and trust.',
          'Large audit or certification firms may be the right fit for large audit, certification or transformation programmes. FCT is designed for leaders who need senior-level clarity, focused execution and a direct connection between security maturity and a near-term business decision.'],
      l: [L.why], n: ['services', 'notfit', 'call'] },

    { id: 'services', q: 'What services do you offer?',
      k: ['services', 'service', 'what do you offer', 'engagements', 'engagement', 'solutions', 'what can you help', 'help with', 'packages', 'products', 'product'],
      a: ['There are three advisory engagements and one platform:',
          '• Revenue Trust Sprint™: unblock enterprise security reviews and buyer due diligence with focused readiness work.',
          '• Decision Defense Advisory™: ongoing executive risk governance, reporting and prioritisation.',
          '• CRQ & Trust Intelligence™: scenario-based financial loss ranges with stated assumptions.',
          '• CAOS™ Platform: the Cyber Risk Advisory Operating System for context, scenarios and decisions.',
          'There is also a free Cyber Exposure Calculator.'],
      l: [L.rts, L.dd, L.crq, L.caos, L.calc], n: ['start', 'pricing', 'call'] },

    { id: 'start', q: 'Which service should we start with?',
      k: ['which service', 'where to start', 'start with', 'which one', 'recommend', 'not sure', 'choose', 'first step', 'get started', 'begin'],
      a: ['It depends on the decision in front of you. If a buyer security review or procurement process is waiting, Revenue Trust Sprint is the usual starting point. If the question is about funding or financial exposure, CRQ and Trust Intelligence helps examine the assumptions. If leadership needs ongoing strategic guidance, Decision Defense Advisory keeps decisions and owners visible.',
          'On the discovery call we agree which fits your situation.'],
      l: [L.book, L.rts, L.crq, L.dd], n: ['call', 'pricing'] },

    { id: 'rts', q: 'What is the Revenue Trust Sprint?',
      k: ['revenue trust sprint', 'trust sprint', 'sprint', 'rts', 'unblock', 'buyer review', 'security review help'],
      a: ['Revenue Trust Sprint is a focused enterprise trust acceleration engagement. It helps organisations identify buyer-facing security gaps, improve trust evidence and prepare for procurement conversations that could otherwise slow a strategic deal.',
          'The page describes it as typically 1–2 weeks, in three phases (audit, prioritise, enable). Examples of what you leave with include a buyer-facing trust summary, a questionnaire response bank, mapped core control evidence and a prioritised list of revenue-blocking gaps. Scope and timing are agreed after review.'],
      l: [L.rts, L.book], n: ['questionnaire', 'pricing', 'soc2'] },

    { id: 'dd', q: 'What is Decision Defense Advisory?',
      k: ['decision defense', 'decision defence', 'vciso', 'virtual ciso', 'fractional ciso', 'full time ciso', 'full-time ciso', 'ciso', 'ongoing advisory', 'governance', 'executive advisory', 'hire a ciso'],
      a: ['Decision Defense Advisory gives leaders ongoing access to strategic cybersecurity guidance. It supports governance maturity, executive risk visibility and defensible security decisions. The Decision Defense Program connects security, business risk and financial exposure, so your team knows what to fix, what to fund and what to defend, on a monthly advisory rhythm.',
          'A full-time CISO is the right choice when the organisation needs and can support a permanent security executive. Decision Defense Advisory fits teams that need senior strategic judgement now but do not yet need a full-time role, or want focused support alongside an existing leader.'],
      l: [L.dd], n: ['board', 'crq', 'pricing'] },

    { id: 'crq', q: 'What is cyber risk quantification (CRQ)?',
      k: ['crq', 'cyber risk quantification', 'quantif', 'fair', 'financial exposure', 'loss', 'ranges', 'trust intelligence', 'insurance', 'heat map', 'prediction', 'predictions', 'assumptions'],
      a: ['CRQ helps organisations evaluate cyber exposure using financial and operational impact analysis rather than relying only on qualitative risk labels or heat maps. It gives leadership a measurable way to compare risk scenarios, understand probable loss exposure and prioritise investments. FAIR is the structured methodology used for analysing information risk in financial terms.',
          'The figures are not predictions. CRQ produces ranges based on stated assumptions and scenarios, showing how large an exposure could be and which assumptions drive it. It can also support cyber insurance discussions by clarifying exposure scenarios and the financial drivers behind material risk.',
          'The CRQ page shows 2–4 weeks as a typical timeframe; the FAQ notes the work may be phased over a longer period depending on scope.'],
      l: [L.crq, L.calc], n: ['calc', 'pricing', 'call'] },

    { id: 'caos', q: 'What is CAOS?',
      k: ['caos', 'operating system', 'platform', 'advisory operating system'],
      a: ['CAOS is FCT\'s Cyber Risk Advisory Operating System. It supports a structured view of business context, risk scenarios, prioritisation and decision outputs. It complements expert judgement and is not a replacement for security operations or enterprise control platforms.',
          'Ask on the discovery call whether it is relevant to your situation.'],
      l: [L.caos, L.book], n: ['services', 'call'] },

    { id: 'calc', q: 'Is there a free exposure calculator?',
      k: ['calculator', 'estimate', 'exposure calculator', 'how much could', 'cost of a breach', 'diagnostic', 'quick cyber', 'free tool', 'self check', 'self-check'],
      a: ['Yes. The Cyber Financial Exposure Calculator is free. You answer a few business questions and get an indicative annual loss range, the likely attack path, your priorities and an investment view, in minutes. It is an estimate for discussion, not an audit or a prediction.',
          'There is also a free Quick Cyber Risk Exposure Diagnostic, a self-check of where your cyber exposure sits.'],
      l: [L.calc, { t: 'Quick diagnostic', h: DIAG, x: 1 }], n: ['crq', 'resources'] },

    { id: 'pricing', q: 'How is pricing handled?',
      k: ['price', 'prices', 'pricing', 'cost', 'costs', 'how much', 'fee', 'fees', 'quote', 'budget', 'expensive', 'rates', 'charge', 'cheap', 'afford'],
      a: ['We do not publish a fixed price list because the work depends on what needs to be reviewed and how soon. Engagements are scoped around the decisions, readiness gaps and outcomes that matter most.',
          'After a focused discovery call you receive a written proposal with the scope, deliverables, timeline and price before work begins. The price depends on which engagement you need, the scope and complexity, your timeline, and how much evidence and documentation already exists.'],
      l: [L.pricing, L.book, L.contact], n: ['call', 'timeline', 'start'] },

    { id: 'timeline', q: 'How long do engagements take?',
      k: ['how long', 'duration', 'timeline', 'weeks', 'how fast', 'turnaround', 'time frame', 'timeframe', 'how quickly', 'urgent', 'deadline'],
      a: ['Focused readiness engagements often run for several weeks. Strategic advisory and cyber risk quantification work may be phased over a longer period, depending on scope, organisational complexity, evidence availability and executive priorities.',
          'The Revenue Trust Sprint page describes a typical 1–2 weeks. Timing is agreed in writing before work starts.'],
      l: [L.rts, L.pricing], n: ['pricing', 'call'] },

    { id: 'call', q: 'What happens on the discovery call?',
      k: ['discovery', 'call', 'book', 'meeting', 'consultation', 'schedule', 'appointment', 'obligation', 'bring', 'prepare for the call', 'first call'],
      a: ['We clarify the business decision, current pressure, stakeholders and desired outcome. If there is a strong fit, the next step is a focused proposal. If another provider or approach would serve you better, we will say so plainly. The call carries no obligation.',
          'Nothing is required beforehand, but it helps to bring the request you received (such as a security questionnaire or an investor question), the date it is due, and any policies, reports or earlier answers you already have.'],
      l: [L.book, L.pricing], n: ['pricing', 'contact'] },

    { id: 'soc2', q: 'Do you support SOC 2 and ISO 27001?',
      k: ['soc 2', 'soc2', 'iso 27001', 'iso', 'certification', 'certified', 'certificate', 'audit', 'hipaa', 'compliance', 'do not have soc', 'dont have soc', 'without soc', 'no soc'],
      a: ['Yes, we support readiness: governance maturity, readiness planning, evidence strategy, security documentation and enterprise buyer preparation. We do not issue certifications or replace an independent auditor.',
          'If you do not have SOC 2 or ISO 27001 yet, many buyers still expect a clear account of how your security works today. We help you gather the evidence you do have, identify the gaps and describe your current maturity accurately, without overpromising. Whether that satisfies a particular buyer is the buyer\'s decision.'],
      l: [L.rts, L.deal], n: ['questionnaire', 'notfit'] },

    { id: 'questionnaire', q: 'Can you help with security questionnaires and buyer reviews?',
      k: ['questionnaire', 'questionnaires', 'security review', 'procurement', 'vendor due diligence', 'buyer', 'enterprise deal', 'deal delayed', 'delays', 'stuck', 'stalled', 'enterprise buyer', 'vendor review'],
      a: ['Yes. We help teams prepare buyer-facing trust evidence, identify readiness gaps, answer questionnaire concerns and communicate current maturity in terms procurement and risk stakeholders can use. We clarify available evidence, identify gaps and help shape accurate responses that do not overpromise. The aim is a reusable response capability, not a one-off scramble for every buyer.',
          'Deals often slow when evidence is incomplete, ownership is unclear or the security story does not match buyer expectations.'],
      l: [L.deal, L.rts, L.book], n: ['rts', 'soc2', 'pricing'] },

    { id: 'board', q: 'Can you support board and investor reporting?',
      k: ['board', 'board report', 'board reporting', 'directors', 'investor', 'investors', 'fundraising', 'due diligence', 'diligence', 'funding round', 'vc'],
      a: ['Yes. We help translate security posture, operational maturity and material cyber risk into clear executive and board-level narratives that support informed oversight and investment decisions. The site also has a page on bringing clear cyber-risk context into fundraising and board decisions.'],
      l: [L.board, L.dd], n: ['crq', 'call'] },

    { id: 'fit', q: 'Who do you work with?',
      k: ['who should', 'who do you work', 'ideal', 'right for', 'our size', 'do you work with', 'clients', 'target'],
      a: ['We work best with SaaS, AI, fintech, healthcare, cloud-native and other technology-driven organisations preparing for enterprise buyers, executive reporting, compliance readiness or measurable cyber risk decisions.'],
      l: [{ t: 'Industries: SaaS', h: 'industries/saas.html' }, { t: 'Startups & scale-ups', h: 'startups.html' }], n: ['industries', 'notfit'] },

    { id: 'notfit', q: 'When is FCT not the right fit?',
      k: ['not the right fit', 'not right fit', 'not a fit', 'cannot help', 'do not do', 'soc operations'],
      a: ['We are not the right fit if you need an independent audit or certification, day-to-day security operations, or a permanent in-house security executive. If another provider or approach would serve you better, we will say so plainly on the discovery call.'],
      l: [L.book, L.faq], n: ['services', 'call'] },

    { id: 'industries', q: 'Which industries do you cover?',
      k: ['industry', 'industries', 'saas', 'fintech', 'healthcare', 'manufacturing', 'ai', 'startup', 'startups', 'smb', 'small business', 'sector', 'sectors', 'scale-up', 'scaleup'],
      a: ['The site has pages for B2B SaaS & Technology, Fintech & Payments, Healthcare & Healthtech, AI & Data Platforms, and Manufacturing & Industrial. There are also pages for Startups & scale-ups (first enterprise buyer, first formal review) and SMBs (practical trust readiness without enterprise overhead).'],
      l: [{ t: 'SaaS', h: 'industries/saas.html' }, { t: 'Fintech', h: 'industries/fintech.html' }, { t: 'Healthcare', h: 'industries/healthcare.html' }, { t: 'AI & Data', h: 'industries/ai.html' }, { t: 'Manufacturing', h: 'industries/manufacturing.html' }, { t: 'Startups', h: 'startups.html' }, { t: 'SMBs', h: 'smb.html' }],
      n: ['fit', 'services'] },

    { id: 'method', q: 'How does FCT work (the approach)?',
      k: ['methodology', 'approach', 'fct approach', 'how do you work', 'process', 'steps', 'discover', 'validate', 'prioritise', 'trust methodology', 't.r.u.s.t', 'values'],
      a: ['The FCT approach has five steps: discover, validate, quantify, prioritise and prepare. It is how exposure becomes decisions leadership can defend. The T.R.U.S.T. Methodology describes the five values that shape how we scope, evidence and report.'],
      l: [{ t: 'FCT Approach', h: 'index.html#method' }, { t: 'T.R.U.S.T. Methodology', h: 'about.html#trust' }], n: ['services', 'proof'] },

    { id: 'resources', q: 'Do you have free resources?',
      k: ['free', 'ebook', 'ebooks', 'guide', 'guides', 'download', 'checklist', 'resources', 'podcast', 'news', 'article', 'articles', 'blog', 'webinar', 'webinars', 'learn', 'insights'],
      a: ['Yes. There are Ebooks (ten short guides for founders, boards and first-time CISOs), Podcasts (executive conversations where cyber risk meets business decisions), News & Insights, and free tools such as the Cyber Exposure Calculator. The service pages also offer free checklists, for example a security review checklist and an executive primer.'],
      l: [{ t: 'Ebooks', h: 'executive-briefings.html' }, { t: 'Podcasts', h: 'podcast.html' }, { t: 'News & Insights', h: 'news-insights.html' }, { t: 'Webinars', h: 'webinars.html' }, L.calc], n: ['calc', 'services'] },

    { id: 'proof', q: 'Can I see proof or case studies?',
      k: ['proof', 'case study', 'case studies', 'client results', 'testimonial', 'testimonials', 'references', 'customers', 'results', 'evidence standard'],
      a: ['The Proof page explains how a claim becomes traceable (claim, evidence, owner, limit) and shows client-reported outcomes in clients\' own words. The Case studies page contains modelled scenarios: it states that every example there is fictional and not a client result.'],
      l: [{ t: 'Proof', h: 'proof.html' }, { t: 'Case studies', h: 'case-studies.html' }], n: ['trust', 'services'] },

    { id: 'trust', q: 'What does FCT say about its own security?',
      k: ['trust center', 'your own security', 'your certifications', 'are you certified', 'are you soc', 'do you hold', 'how do you protect', 'your security', 'data handling', 'how do you handle'],
      a: ['The Trust Center outlines the areas we consider for our own systems, information and operations, and how to request current, approved information. It does not assert specific controls, certifications or audit status. Please do not send confidential questionnaires, personal data or security evidence through a public enquiry.'],
      l: [{ t: 'Trust Center', h: 'trust-center.html' }, L.contact], n: ['contact', 'legal'] },

    { id: 'partners', q: 'Do you have a partner programme?',
      k: ['partner', 'partners', 'partnership', 'reseller', 'msp', 'mssp', 'channel', 'referral', 'broker', 'brokers', 'resell'],
      a: ['Yes. FCT is opening its partner programme to channel partners, MSSPs and MSPs, IT service providers, cyber insurance brokers and VC/PE platform teams. Exact commercial and delivery terms are agreed with each partner individually.'],
      l: [{ t: 'Partner programme', h: 'partners.html' }], n: ['contact'] },

    { id: 'careers', q: 'Are you hiring?',
      k: ['career', 'careers', 'job', 'jobs', 'hiring', 'vacancy', 'vacancies', 'intern', 'internship', 'apply', 'work for you', 'open roles', 'recruit'],
      a: ['FCT is a small, senior team that hires deliberately, with a blend of full-time, fractional and internship roles. The Careers page lists the current openings. You can also write to career@fridrickcybertech.com.'],
      l: [{ t: 'Careers', h: 'careers.html' }, { t: 'Email careers', h: 'mailto:career@fridrickcybertech.com', x: 1 }], n: ['about'] },

    { id: 'contact', q: 'How can I contact FCT?',
      k: ['contact', 'email', 'phone', 'reach', 'call you', 'talk to', 'speak', 'human', 'person', 'advisor', 'adviser', 'whatsapp', 'number', 'get in touch', 'support', 'sales'],
      a: ['You can book a free 30-minute call, send your details through the contact page, email contact@fridrickcybertech.com or phone +91 77952 23172. For a security review enquiry, the site says we reply within one business day.'],
      l: [L.book, L.contact, { t: 'Email us', h: 'mailto:contact@fridrickcybertech.com', x: 1 }, { t: 'Call +91 77952 23172', h: 'tel:+917795223172', x: 1 }], n: ['pricing', 'call'] },

    { id: 'legal', q: 'Where are the privacy policy and terms?',
      k: ['privacy', 'terms', 'cookie', 'cookies', 'data protection', 'gdpr', 'legal', 'policy'],
      a: ['The Privacy Policy and Terms pages are linked in the site footer. For a specific question about how your information is handled, please contact us.'],
      l: [{ t: 'Privacy Policy', h: 'legal/privacy-policy.html' }, { t: 'Terms', h: 'legal/terms.html' }, L.contact], n: ['contact'] },

    { id: 'bot', q: 'Who am I talking to?',
      k: ['cyberfridn', 'cyber fridn', 'your name', 'what is your name', 'are you ai', 'are you a bot', 'are you human', 'are you real', 'chatbot', 'bot', 'who am i talking', 'this chat', 'who are you really'],
      a: ['I am CyberFridn, an automated assistant built into this website. I answer only from information published here, and this conversation stays in your browser: nothing you type is sent anywhere. Please do not share confidential or personal information in this chat.'],
      l: [L.contact], n: ['services', 'contact'] }
  ];

  var SMALL = [
    { re: /^(hi|hello|hey|hii|good (morning|afternoon|evening)|namaste)\b/, a: 'Hello! Ask me about our services, how engagements work, pricing or how to get started.', n: ['services', 'start', 'pricing'] },
    { re: /^(thanks|thank you|thx|ok thanks|great|cool)\b/, a: 'You are welcome. If it helps, you can book a 30-minute call to talk it through.', n: ['call', 'contact'], l: [L.book] },
    { re: /^(bye|goodbye|see you)\b/, a: 'Thank you for visiting. The chat stays here if you need it again.', n: [] }
  ];

  var STARTERS = ['services', 'start', 'pricing', 'soc2', 'call'];
  var STOP = ' a an the is are do does did can could would should i we you your our us to of for and or in on at with be it this that what how when where which who why my me please about tell ';

  /* ---------- matching ---------- */
  function norm(s) { return ' ' + String(s).toLowerCase().replace(/[^a-z0-9.\s-]/g, ' ').replace(/\s+/g, ' ').trim() + ' '; }
  function stem(w) { return w.length > 4 ? w.replace(/(ing|ed|es|s)$/, '') : w; }
  function tokens(s) { return norm(s).trim().split(' ').filter(function (w) { return w && STOP.indexOf(' ' + w + ' ') < 0; }).map(stem); }

  function score(q, qTok, e) {
    var s = 0;
    e.k.forEach(function (p) {
      var pn = norm(p);
      if (q.indexOf(pn) > -1) s += p.indexOf(' ') > -1 ? 4 : 2.5;
      else {
        var pt = tokens(p);
        if (pt.length === 1 && qTok.indexOf(pt[0]) > -1) s += 1.5;
      }
    });
    tokens(e.q).forEach(function (t) { if (qTok.indexOf(t) > -1) s += .6; });
    return s;
  }

  function answer(text) {
    var q = norm(text), qt = tokens(text), t = q.trim();
    for (var i = 0; i < SMALL.length; i++) if (SMALL[i].re.test(t)) return { small: SMALL[i], si: i };
    var ranked = KB.map(function (e) { return { e: e, s: score(q, qt, e) }; }).sort(function (a, b) { return b.s - a.s; });
    if (!ranked[0] || ranked[0].s < 2.4) return { none: true };
    var also = ranked.slice(1, 3).filter(function (r) { return r.s >= ranked[0].s * .7 && r.s >= 2.4; }).map(function (r) { return r.e.id; });
    return { entry: ranked[0].e, also: also };
  }

  /* ---------- hardening ----------
     This widget has no server, no network calls and no way to run user text as code: user input is only ever
     shown with textContent, answers come from a frozen allow-list, and links are restricted to known schemes.
     The controls below make casual abuse and scripted spam harder; they cannot replace server-side protection,
     which is not needed because nothing is sent anywhere. */
  var MAXLEN = 240, MAXLOG = 40, MAX_PER_MIN = 10, MIN_GAP = 700, SESSION_CAP = 120, LOCK_MS = 30000;
  KB.forEach(function (e) { Object.freeze(e.k); Object.freeze(e.a); Object.freeze(e); });
  Object.freeze(KB); Object.freeze(SMALL); Object.freeze(L);

  /* Normalise and strip anything that is not plain text: control and invisible characters, bidi overrides,
     markup brackets and backticks, then collapse whitespace and cap the length. */
  function clean(s) {
    s = String(s == null ? '' : s).slice(0, MAXLEN * 4);
    try { s = s.normalize('NFKC'); } catch (e) { }
    return s.replace(/[\u0000-\u001F\u007F-\u009F\u00AD\u200B-\u200F\u202A-\u202E\u2060-\u2064\u2066-\u206F\uFEFF]/g, ' ')
      .replace(/[<>`]/g, '').replace(/\s+/g, ' ').trim().slice(0, MAXLEN);
  }
  /* Only relative paths, https, mailto and tel links are ever rendered. */
  function safeHref(h) { return typeof h === 'string' && /^(https:\/\/[^\s"'<>]+|mailto:[a-z0-9._%+@-]+|tel:\+?[0-9]+|[a-z0-9\/_.-]+(#[a-z0-9_-]+)?)$/i.test(h); }

  /* ---------- state (validated on load: session data is treated as untrusted) ---------- */
  var KEY = 'fct-chat-v1', state = { open: false, log: [], n: 0 };
  function byId(id) { for (var i = 0; i < KB.length; i++) if (KB[i].id === id) return KB[i]; }
  (function load() {
    try {
      var sv = JSON.parse(sessionStorage.getItem(KEY) || 'null');
      if (!sv || typeof sv !== 'object' || !Array.isArray(sv.log)) return;
      var out = [];
      sv.log.slice(-MAXLOG).forEach(function (m) {
        if (!m || typeof m !== 'object') return;
        if (m.r === 'u' && typeof m.t === 'string') { var t = clean(m.t); if (t) out.push({ r: 'u', t: t }); }
        else if (m.r === 'b') {
          if (m.g === 1) out.push({ r: 'b', g: 1 });
          else if (m.none === 1) out.push({ r: 'b', none: 1 });
          else if (typeof m.si === 'number' && m.si >= 0 && m.si < SMALL.length) out.push({ r: 'b', si: m.si | 0 });
          else if (typeof m.id === 'string' && byId(m.id)) out.push({ r: 'b', id: m.id, also: (Array.isArray(m.also) ? m.also : []).filter(function (x) { return typeof x === 'string' && byId(x); }).slice(0, 2) });
        }
      });
      state = { open: sv.open === true, log: out, n: Math.min(Math.max(+sv.n || 0, 0), 9999) | 0 };
      try { sessionStorage.setItem(KEY, JSON.stringify(state)); } catch (e2) { }
    } catch (e) { }
  })();
  function save() { try { sessionStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { } }

  /* ---------- abuse limiter (in memory, per page load; the session counter persists in the tab) ---------- */
  var stamps = [], lockUntil = 0, openedAt = 0;
  function gate() {
    var now = Date.now();
    if (now < lockUntil) return 'Please wait a few seconds before sending another message.';
    stamps = stamps.filter(function (t) { return now - t < 60000; });
    if (stamps.length >= MAX_PER_MIN) { lockUntil = now + LOCK_MS; return 'You are sending messages very quickly. Please wait a few seconds and try again.'; }
    if (stamps.length && now - stamps[stamps.length - 1] < MIN_GAP) return 'Please wait a moment before sending another message.';
    if (state.n >= SESSION_CAP) return 'This conversation has reached its limit. Please contact us directly using the links in the answers.';
    stamps.push(now); state.n++;
    return '';
  }

  /* ---------- styles ---------- */
  var css = '' +
    '.fc{position:fixed;z-index:890;right:max(18px,env(safe-area-inset-right));bottom:max(18px,env(safe-area-inset-bottom));font-family:var(--fx-b,system-ui,-apple-system,Segoe UI,sans-serif);color:#101820}' +
    '.fc *{box-sizing:border-box}' +
    '.fc-btn{position:relative;display:block;width:68px;height:68px;padding:0;border:0;border-radius:50%;cursor:pointer;background:#fff;box-shadow:0 0 0 3px #00D929,0 16px 32px -10px rgba(0,0,0,.55),0 0 0 8px rgba(0,217,41,.16);transition:transform .25s,box-shadow .25s}' +
    '.fc-btn:hover{transform:translateY(-3px) scale(1.04);box-shadow:0 0 0 3px #00D929,0 20px 36px -10px rgba(0,0,0,.6),0 0 0 10px rgba(0,217,41,.22)}' +
    '.fc-btn img{display:block;width:100%;height:100%;border-radius:50%;object-fit:cover}' +
    '.fc-btn::after{content:"";position:absolute;right:2px;bottom:3px;width:15px;height:15px;border-radius:50%;background:#19d35a;border:3px solid #fff}' +
    '.fc-btn:focus-visible,.fc-chip:focus-visible,.fc-send:focus-visible,.fc-ib:focus-visible,.fc-in:focus-visible,.fc-lk:focus-visible{outline:3px solid rgba(0,168,44,.75);outline-offset:3px}' +
    '.fc.is-open .fc-btn{display:none}' +
    '.fc-panel{display:none;flex-direction:column;width:min(396px,calc(100vw - 28px));height:min(640px,calc(100vh - 36px));height:min(640px,calc(100dvh - 36px));border-radius:24px;overflow:hidden;background:#fff;border:1px solid rgba(16,24,32,.1);box-shadow:0 36px 80px -22px rgba(4,14,10,.6),0 10px 24px -10px rgba(4,14,10,.3)}' +
    '.fc.is-open .fc-panel{display:flex;animation:fcIn .3s cubic-bezier(.2,.8,.2,1)}' +
    '@keyframes fcIn{from{opacity:0;transform:translateY(16px) scale(.97)}to{opacity:1;transform:none}}' +
    '.fc-head{display:flex;align-items:center;gap:12px;padding:14px 14px 14px 16px;background:linear-gradient(135deg,#dff6e6,#f3fbf6 70%);border-bottom:1px solid #d3e8da;border-radius:0 0 22px 22px;box-shadow:0 10px 24px -16px rgba(10,60,30,.35);position:relative;z-index:1}' +
    '.fc-hav{position:relative;flex:none;width:46px;height:46px;border-radius:50%;box-shadow:0 0 0 2px #fff,0 6px 14px -6px rgba(10,60,30,.5)}' +
    '.fc-hav img{display:block;width:100%;height:100%;border-radius:50%}' +
    '.fc-hav::after{content:"";position:absolute;right:-1px;bottom:0;width:12px;height:12px;border-radius:50%;background:#19d35a;border:2px solid #fff}' +
    '.fc-ht{flex:1;min-width:0}.fc-ht b{display:block;font-size:16px;line-height:1.2;color:#0b2418;letter-spacing:-.01em}.fc-ht span{display:block;margin-top:2px;font-size:12px;line-height:1.3;color:#41594b}' +
    '.fc-hb{display:flex;gap:2px;flex:none}' +
    '.fc-ib{display:grid;place-items:center;width:34px;height:34px;border:0;border-radius:10px;background:transparent;color:#1d3a2b;cursor:pointer;transition:background .2s}.fc-ib:hover{background:rgba(10,127,46,.12)}.fc-ib svg{width:18px;height:18px}' +
    '.fc-log{scrollbar-width:thin;scrollbar-color:#b9dcc5 transparent;flex:1;overflow-y:auto;padding:18px 14px 8px;background:radial-gradient(420px 220px at 100% 0,rgba(0,217,41,.07),transparent 70%),#fbfdfc;display:flex;flex-direction:column;gap:12px;scroll-behavior:smooth;overscroll-behavior:contain}' +
    '.fc-r{display:flex;align-items:flex-end;gap:8px}.fc-ru{justify-content:flex-end}' +
    '.fc-bav{flex:none;width:28px;height:28px;border-radius:50%;box-shadow:0 0 0 1px #d3e8da}' +
    '.fc-m{max-width:calc(100% - 40px);padding:11px 14px;font-size:14px;line-height:1.55;overflow-wrap:anywhere}' +
    '.fc-m p{margin:0}.fc-m p+p{margin-top:8px}' +
    '.fc-b{background:#e9f6ed;color:#0f2319;border-radius:16px 16px 16px 5px}' +
    '.fc-u{max-width:86%;background:linear-gradient(135deg,#17262f,#0c141a);color:#fff;border-radius:16px 16px 5px 16px;box-shadow:0 8px 18px -10px rgba(0,0,0,.55)}' +
    '.fc-ls{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}' +
    '.fc-lk{display:inline-block;padding:6px 11px;border-radius:999px;border:1px solid #a9d6b9;background:#fff;color:#07651f;font-size:12.5px;font-weight:600;line-height:1.2;text-decoration:none;transition:background .2s,color .2s}.fc-lk:hover{background:#00D929;border-color:#00D929;color:#04140a}' +
    '.fc-ty{display:flex;align-items:center;gap:10px;padding:12px 14px;background:#e9f6ed;border-radius:16px 16px 16px 5px}' +
    '.fc-dots{display:flex;gap:4px}.fc-dots i{width:7px;height:7px;border-radius:50%;background:#2c9a52;animation:fcDot 1.1s ease-in-out infinite}.fc-dots i:nth-child(2){animation-delay:.15s}.fc-dots i:nth-child(3){animation-delay:.3s}' +
    '@keyframes fcDot{0%,60%,100%{transform:translateY(0);opacity:.45}30%{transform:translateY(-4px);opacity:1}}' +
    '.fc-ty small{font-size:11.5px;color:#41594b}' +
    '.fc-cs{display:flex;flex-wrap:wrap;gap:7px;padding:6px 14px 12px;background:#fbfdfc}' +
    '.fc-chip{display:inline-flex;align-items:center;gap:6px;padding:7px 12px 7px 9px;border-radius:999px;border:1px solid #b9dcc5;background:#fff;color:#0f2319;font:600 12.5px/1.2 inherit;cursor:pointer;text-align:left;transition:background .2s,border-color .2s,transform .2s}.fc-chip:hover{border-color:#00A82C;background:#eefbf1;transform:translateY(-1px)}' +
    '.fc-chip svg{flex:none;width:14px;height:14px;color:#0A7F2E}' +
    '.fc-note{margin:0;padding:6px 16px 8px;background:#fbfdfc;font-size:11px;line-height:1.4;color:#5b6a73;text-align:center}' +
    '.fc-form{display:flex;gap:8px;align-items:center;padding:10px 12px 14px;background:#fbfdfc}' +
    '.fc-in{flex:1;min-width:0;height:46px;padding:0 16px;border:1px solid #d3e3da;border-radius:999px;font:inherit;font-size:14px;color:#101820;background:#eef5f1}.fc-in::placeholder{color:#6b7c74}.fc-in:focus{background:#fff;border-color:#00A82C}' +
    '.fc-send{flex:none;display:grid;place-items:center;width:46px;height:46px;border:0;border-radius:50%;background:linear-gradient(135deg,#19e04f,#00b82f);color:#04140a;cursor:pointer;box-shadow:0 10px 20px -8px rgba(0,160,40,.7);transition:transform .2s}.fc-send:hover{transform:scale(1.06)}.fc-send svg{width:20px;height:20px}' +
    '.fc-hp{position:absolute!important;left:-9999px!important;width:1px!important;height:1px!important;opacity:0!important;pointer-events:none!important}' +
    '.fc-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}' +
    'html body .fc .fc-m p{color:inherit;font-size:14px;line-height:1.55;margin:0;max-width:none}html body .fc .fc-m p+p{margin-top:8px}html body .fc .fc-note{color:#5b6a73;margin:0}html body .fc .fc-ht b{color:#0b2418}html body .fc .fc-ht span{color:#41594b}html body .fc .fc-ty small{color:#41594b}html body .fc .fc-lk{color:#07651f}html body .fc .fc-lk:hover{color:#04140a}' +
    '@media (max-width:900px){.fc{bottom:max(84px,calc(env(safe-area-inset-bottom) + 78px))}.fc.is-open{inset:0;bottom:0;right:0;z-index:1000}.fc.is-open .fc-panel{width:100%;height:100%;border-radius:0;border:0}.fc-in{font-size:16px}.fc-head{border-radius:0 0 22px 22px}}' +
    '@media (prefers-reduced-motion:reduce){.fc *{animation:none!important;transition:none!important;scroll-behavior:auto!important}}' +
    '@media print{.fc{display:none}}';

  /* ---------- DOM ---------- */
  var NAME = 'CyberFridn', AVATAR = url('assets/cyberfridn.png');
  var ICON = {
    x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.8v.1"/></svg>',
    reset: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.6-5.9"/><path d="M4 4v4.5h4.5"/></svg>',
    spark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 16v4M17 18h4"/></svg>',
    send: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'
  };
  function el(tag, cls, html) { var n = document.createElement(tag); if (cls) n.className = cls; if (html) n.innerHTML = html; return n; }
  function img(cls) { var i = el('img', cls); i.src = AVATAR; i.alt = ''; i.width = 96; i.height = 96; i.decoding = 'async'; i.setAttribute('aria-hidden', 'true'); return i; }

  var root, btn, panel, log, chips, input, lastFocus, pending = false;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function build() {
    var st = el('style'); st.textContent = css; document.head.appendChild(st);
    root = el('div', 'fc');
    btn = el('button', 'fc-btn'); btn.appendChild(img());
    btn.type = 'button'; btn.setAttribute('aria-label', 'Open ' + NAME + ' chat assistant'); btn.setAttribute('aria-expanded', 'false');
    panel = el('section', 'fc-panel');
    panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', NAME + ', website assistant');
    var head = el('div', 'fc-head');
    var hav = el('span', 'fc-hav'); hav.appendChild(img()); head.appendChild(hav);
    head.appendChild(el('div', 'fc-ht', '<b>' + NAME + '</b><span>Online</span>'));
    var hb = el('div', 'fc-hb');
    var infoB = el('button', 'fc-ib', ICON.info); infoB.type = 'button'; infoB.setAttribute('aria-label', 'About this assistant');
    var resetB = el('button', 'fc-ib', ICON.reset); resetB.type = 'button'; resetB.setAttribute('aria-label', 'Start a new chat');
    var close = el('button', 'fc-ib', ICON.x); close.type = 'button'; close.setAttribute('aria-label', 'Close chat');
    hb.appendChild(infoB); hb.appendChild(resetB); hb.appendChild(close); head.appendChild(hb);
    log = el('div', 'fc-log'); log.setAttribute('role', 'log'); log.setAttribute('aria-live', 'polite'); log.setAttribute('aria-label', 'Conversation');
    chips = el('div', 'fc-cs');
    var note = el('p', 'fc-note'); note.textContent = 'Automated assistant. Please do not share confidential or personal information here.'; note.setAttribute('role', 'status');
    var form = el('form', 'fc-form'); form.setAttribute('autocomplete', 'off');
    var lab = el('label', 'fc-sr'); lab.textContent = 'Type your question'; lab.setAttribute('for', 'fcIn');
    input = el('input', 'fc-in'); input.id = 'fcIn'; input.type = 'text'; input.maxLength = MAXLEN; input.placeholder = 'Ask anything about FCT…'; input.setAttribute('enterkeyhint', 'send');
    var send = el('button', 'fc-send', ICON.send); send.type = 'submit'; send.setAttribute('aria-label', 'Send');
    var hp = el('input', 'fc-hp'); hp.type = 'text'; hp.name = 'website'; hp.tabIndex = -1; hp.setAttribute('autocomplete', 'off'); hp.setAttribute('aria-hidden', 'true');
    form.appendChild(lab); form.appendChild(input); form.appendChild(hp); form.appendChild(send);
    noteEl = note;
    [head, log, chips, note, form].forEach(function (n) { panel.appendChild(n); });
    root.appendChild(btn); root.appendChild(panel); document.body.appendChild(root);

    btn.addEventListener('click', function () { setOpen(true); });
    close.addEventListener('click', function () { setOpen(false); });
    infoB.addEventListener('click', function (e) { if (!e.isTrusted) return; ask('Who am I talking to?', 'bot', true); });
    resetB.addEventListener('click', function (e) { if (!e.isTrusted || pending) return; state.log = []; greet(); render(); input.focus({ preventScroll: true }); });
    root.addEventListener('keydown', function (e) { if (e.key === 'Escape' && state.open) setOpen(false); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      /* scripted or synthetic submissions, filled honeypots and instant post-open submissions are ignored */
      if (!e.isTrusted || pending) return;
      if (hp.value) { lockUntil = Date.now() + 60000; hp.value = ''; input.value = ''; return; }
      if (Date.now() - openedAt < 500) return;
      var v = clean(input.value); if (!v) { input.value = ''; return; }
      ask(v, null, true);
      if (!lastBlocked) input.value = '';
    });
  }

  function setOpen(o) {
    state.open = o; save();
    if (o) openedAt = Date.now();
    root.classList.toggle('is-open', o);
    btn.setAttribute('aria-expanded', String(o));
    if (o) {
      lastFocus = document.activeElement;
      if (!state.log.length) greet();
      render();
      setTimeout(function () { input.focus({ preventScroll: true }); }, 60);
    } else { try { btn.focus({ preventScroll: true }); } catch (e) { } }
  }

  function greet() { state.log.push({ r: 'b', g: 1 }); save(); }

  function mk(link) {
    var a = el('a', 'fc-lk'); a.textContent = link.t;
    if (!safeHref(link.h)) return a;
    a.href = url(link.h);
    if (link.x) { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
    return a;
  }

  function botBubble(m) {
    var row = el('div', 'fc-r'), b = el('div', 'fc-m fc-b'), paras, links, nxt;
    if (m.g) {
      paras = ['Hi, I am ' + NAME + ', the assistant for FRIDRICK CYBER TECH. I can answer questions using the information published on this website: our services, how engagements work, pricing and how to get started. How can I help?']; links = []; nxt = STARTERS;
    } else if (m.si != null) {
      var sm = SMALL[m.si]; paras = [sm.a]; links = sm.l || []; nxt = sm.n || [];
    } else if (m.none) {
      paras = ['I could not find that on this website, and I only answer from what is published here. You can try one of these topics, or talk to an advisor directly.']; links = [L.book, L.contact]; nxt = STARTERS;
    } else {
      var e = byId(m.id); paras = e.a; links = e.l || []; nxt = (m.also && m.also.length ? m.also.concat(e.n || []) : e.n) || [];
    }
    paras.forEach(function (p) { var pe = el('p'); pe.textContent = p; b.appendChild(pe); });
    if (links.length) { var ls = el('div', 'fc-ls'); links.forEach(function (l) { ls.appendChild(mk(l)); }); b.appendChild(ls); }
    row.appendChild(img('fc-bav')); row.appendChild(b);
    return { node: row, next: nxt };
  }

  function render() {
    log.textContent = ''; chips.textContent = '';
    var next = [], items = state.log;
    if (pending) items = items.slice(0, -1);
    items.forEach(function (m) {
      if (m.r === 'u') { var r = el('div', 'fc-r fc-ru'), u = el('div', 'fc-m fc-u'); u.textContent = m.t; r.appendChild(u); log.appendChild(r); }
      else { var x = botBubble(m); log.appendChild(x.node); next = x.next; }
    });
    if (pending) {
      var tr = el('div', 'fc-r'); tr.setAttribute('aria-hidden', 'true'); tr.appendChild(img('fc-bav'));
      tr.appendChild(el('div', 'fc-ty', '<span class="fc-dots"><i></i><i></i><i></i></span><small>' + NAME + ' is typing…</small>'));
      log.appendChild(tr); next = [];
    }
    var seen = {};
    next.filter(function (id) { if (seen[id] || !byId(id)) return false; seen[id] = 1; return true; }).slice(0, 4).forEach(function (id) {
      var c = el('button', 'fc-chip', ICON.spark); c.type = 'button'; c.appendChild(document.createTextNode(byId(id).q));
      c.addEventListener('click', function (e) { if (e.isTrusted && !pending) ask(byId(id).q, id, true); });
      chips.appendChild(c);
    });
    log.scrollTop = log.scrollHeight;
  }

  var noteEl, noteTimer, lastBlocked = false, NOTE = 'Automated assistant. Please do not share confidential or personal information here.';
  function flash(msg) {
    if (!noteEl) return;
    noteEl.textContent = msg; noteEl.style.color = '#a3361c'; clearTimeout(noteTimer);
    noteTimer = setTimeout(function () { noteEl.textContent = NOTE; noteEl.style.color = ''; }, 3500);
  }

  function ask(text, forcedId, limited) {
    lastBlocked = false;
    if (pending) return;
    text = clean(text); if (!text) return;
    if (limited) { var why = gate(); if (why) { lastBlocked = true; flash(why); return; } }
    state.log.push({ r: 'u', t: text });
    var res = forcedId && byId(forcedId) ? { entry: byId(forcedId), also: [] } : answer(text);
    if (res.small) state.log.push({ r: 'b', si: res.si });
    else if (res.none) state.log.push({ r: 'b', none: 1 });
    else state.log.push({ r: 'b', id: res.entry.id, also: res.also });
    if (state.log.length > MAXLOG) state.log = state.log.slice(-MAXLOG);
    save();
    if (reduce) { render(); return; }
    pending = true; render();
    setTimeout(function () { pending = false; render(); }, 650);
  }

  function init() {
    build();
    if (state.open) { root.classList.add('is-open'); btn.setAttribute('aria-expanded', 'true'); render(); }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
