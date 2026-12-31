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
      k: ['about fct', 'about us', 'about the firm', 'who are you', 'what do you do', 'what does fct do', 'what is fct', 'fridrick', 'company', 'firm', 'specialise', 'specialize', 'overview', 'tell me about fct', 'tell me about the company', 'tell me about your company'],
      a: ['FRIDRICK CYBER TECH is a Cyber Risk & Trust Advisory firm for founders, executives and leadership teams when cyber risk turns into business pressure.',
          'We specialise in enterprise trust acceleration, executive cybersecurity advisory, procurement readiness, cyber risk quantification and strategic trust intelligence for growth-stage and technology-driven organisations.'],
      l: [L.about, L.why], n: ['services', 'people', 'story'] },

    { id: 'diff', q: 'What makes FCT different?',
      k: ['different', 'differentiate', 'unique', 'why fct', 'why choose', 'big four', 'consultant', 'traditional', 'compliance consultant'],
      a: ['We connect cybersecurity work to enterprise trust, procurement readiness, revenue momentum and executive decision-making. The goal is not simply to produce more security activity. It is to make your posture easier for buyers, boards and leadership teams to understand and trust.',
          'Large audit or certification firms may be the right fit for large audit, certification or transformation programmes. FCT is designed for leaders who need senior-level clarity, focused execution and a direct connection between security maturity and a near-term business decision.'],
      l: [L.why], n: ['services', 'notfit', 'call'] },

    { id: 'services', q: 'What services do you offer?',
      k: ['services', 'service', 'what do you offer', 'engagements', 'engagement', 'solutions', 'what can you help', 'packages', 'products', 'product'],
      a: ['There are three advisory engagements and one platform:',
          '• Revenue Trust Sprint: unblock enterprise security reviews and buyer due diligence with focused readiness work.',
          '• Decision Defense Advisory: ongoing executive risk governance, reporting and prioritisation.',
          '• CRQ & Trust Intelligence: scenario-based financial loss ranges with stated assumptions.',
          '• CAOS Platform: the Cyber Risk Advisory Operating System for context, scenarios and decisions.',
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
          'A full-time CISO is the right choice when the organisation needs and can support a permanent security executive. Decision Defense Advisory fits teams that need senior strategic judgement now but do not yet need a full-time role, or want focused support alongside an existing leader.',
          'How it differs from a traditional vCISO: a traditional vCISO centres on programme management (policies, controls and governance, plus compliance, audits and roadmap tracking), so leadership sees activity and status. Decision Defense centres on security and business-risk decisions (from attack path to business impact, with financial ranges and owners), so leadership sees decisions, owners and progress.'],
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
          'After a focused discovery call you receive a written proposal with the scope, deliverables, timeline and price before work begins. The price depends on which engagement you need, the scope and complexity, your timeline, and how much evidence and documentation already exists.',
          'We are flexible with timelines and will speed the work up if your deadline is urgent.'],
      l: [L.pricing, L.book, L.contact], n: ['call', 'timeline', 'start'] },

    { id: 'timeline', q: 'How long do engagements take?',
      k: ['how long', 'duration', 'timeline', 'weeks', 'how fast', 'turnaround', 'time frame', 'timeframe', 'how quickly', 'urgent', 'deadline'],
      a: ['Focused readiness engagements often run for several weeks. Strategic advisory and cyber risk quantification work may be phased over a longer period, depending on scope, organisational complexity, evidence availability and executive priorities.',
          'The Revenue Trust Sprint page describes a typical 1–2 weeks. Timing is agreed in writing before work starts.',
          'We are flexible on timing. If a buyer review, funding round or board date is urgent, tell us when you need it: we understand the urgency and will speed the work up accordingly.'],
      l: [L.rts, L.pricing], n: ['pricing', 'call'] },

    { id: 'call', q: 'What happens on the discovery call?',
      k: ['discovery', 'call', 'book', 'meeting', 'consultation', 'schedule', 'appointment', 'obligation', 'bring', 'prepare for the call', 'first call'],
      a: ['We clarify the business decision, current pressure, stakeholders and desired outcome. If there is a strong fit, the next step is a focused proposal. If another provider or approach would serve you better, we will say so plainly. The call carries no obligation.',
          'Nothing is required beforehand, but it helps to bring the request you received (such as a security questionnaire or an investor question), the date it is due, and any policies, reports or earlier answers you already have.'],
      l: [L.book, L.pricing], n: ['pricing', 'contact'] },

    { id: 'soc2', q: 'Do you support SOC 2 and ISO 27001?',
      k: ['soc 2', 'soc2', 'iso 27001', 'iso', 'certification', 'certifications', 'certified', 'certificate', 'certificates', 'audit', 'hipaa', 'compliance', 'do not have soc', 'dont have soc', 'without soc', 'no soc'],
      a: ['Yes, we support readiness: governance maturity, readiness planning, evidence strategy, security documentation and enterprise buyer preparation. We do not issue certifications or replace an independent auditor.',
          'If you do not have SOC 2 or ISO 27001 yet, many buyers still expect a clear account of how your security works today. We help you gather the evidence you do have, identify the gaps and describe your current maturity accurately, without overpromising. Whether that satisfies a particular buyer is the buyer\'s decision.'],
      l: [L.rts, L.deal], n: ['questionnaire', 'notfit'] },

    { id: 'questionnaire', q: 'Can you help with security questionnaires and buyer reviews?',
      k: ['questionnaire', 'questionnaires', 'security review', 'procurement', 'vendor due diligence', 'buyer', 'enterprise deal', 'deal delayed', 'delays', 'stuck', 'stalled', 'enterprise buyer', 'vendor review'],
      a: ['Yes. We help teams prepare buyer-facing trust evidence, identify readiness gaps, answer questionnaire concerns and communicate current maturity in terms procurement and risk stakeholders can use. We clarify available evidence, identify gaps and help shape accurate responses that do not overpromise. The aim is a reusable response capability, not a one-off scramble for every buyer.',
          'Deals often slow when evidence is incomplete, ownership is unclear or the security story does not match buyer expectations.'],
      l: [L.deal, L.rts, { t: 'Who owns the security questionnaire?', h: 'en/security-questionnaire-founder-responsibility.html' }, { t: 'Why startups fail security reviews', h: 'en/why-startups-fail-security-reviews.html' }, L.book], n: ['rts', 'soc2', 'pricing'] },

    { id: 'board', q: 'Can you support board and investor reporting?',
      k: ['board', 'board report', 'board reporting', 'directors', 'investor', 'investors', 'fundraising', 'due diligence', 'diligence', 'funding round', 'vc'],
      a: ['Yes. We help translate security posture, operational maturity and material cyber risk into clear executive and board-level narratives that support informed oversight and investment decisions. Investor cyber diligence examines the exposure relevant to a transaction or leadership decision, giving directors and investors a scoped account of outstanding issues, financial assumptions and accountable owners, with disclosure reviewed by the appropriate advisers.'],
      l: [L.board, L.dd], n: ['crq', 'call'] },

    { id: 'fit', q: 'Who do you work with?',
      k: ['who should', 'who do you work', 'ideal', 'right for', 'our size', 'do you work with', 'clients', 'target'],
      a: ['We work best with SaaS, AI, fintech, healthcare, cloud-native and other technology-driven organisations preparing for enterprise buyers, executive reporting, compliance readiness or measurable cyber risk decisions.'],
      l: [{ t: 'Industries: SaaS', h: 'industries/saas.html' }, { t: 'Startups & scale-ups', h: 'startups.html' }], n: ['industries', 'notfit'] },

    { id: 'notfit', q: 'When is FCT not the right fit?',
      k: ['not the right fit', 'not a good fit', 'good fit', 'not suitable', 'who should not', 'not right fit', 'not a fit', 'cannot help', 'do not do', 'soc operations'],
      a: ['We are not the right fit if you need an independent audit or certification, day-to-day security operations, or a permanent in-house security executive. If another provider or approach would serve you better, we will say so plainly on the discovery call.'],
      l: [L.book, L.faq], n: ['services', 'call'] },

    { id: 'industries', q: 'Which industries do you cover?',
      k: ['industry', 'industries', 'saas', 'fintech', 'healthcare', 'manufacturing', 'sector', 'sectors', 'which industries', 'verticals'],
      a: ['The site has a page for each of these industries:', '• B2B SaaS & Technology: win enterprise procurement and vendor due diligence reviews.', '• Fintech & Payments: partner bank assurance and financial-grade trust readiness.', '• Healthcare & Healthtech: sensitive patient data, privacy and service continuity.', '• AI & Data Platforms: LLM, RAG and data-privacy diligence from enterprise buyers.', '• Manufacturing & Industrial: operational continuity, IP protection and supply-chain trust.', 'There are also pages for Startups & scale-ups and for SMBs.'],
      l: [{ t: 'SaaS', h: 'industries/saas.html' }, { t: 'Fintech', h: 'industries/fintech.html' }, { t: 'Healthcare', h: 'industries/healthcare.html' }, { t: 'AI & Data', h: 'industries/ai.html' }, { t: 'Manufacturing', h: 'industries/manufacturing.html' }, { t: 'Startups', h: 'startups.html' }, { t: 'SMBs', h: 'smb.html' }],
      n: ['startups', 'smb', 'fit'] },

    { id: 'method', q: 'How does FCT work (the approach)?',
      k: ['methodology', 'approach', 'fct approach', 'how do you work', 'process', 'steps', 'discover', 'validate', 'prioritise', 'trust methodology', 't.r.u.s.t', 'values'],
      a: ['The FCT approach has five steps: discover, validate, quantify, prioritise and prepare. It is how exposure becomes decisions leadership can defend. The T.R.U.S.T. Methodology describes the five values that shape how we scope, evidence and report.'],
      l: [{ t: 'FCT Approach', h: 'index.html#method' }, { t: 'T.R.U.S.T. Methodology', h: 'about.html#trust' }], n: ['services', 'proof'] },

    { id: 'resources', q: 'Do you have free resources?',
      k: ['free', 'checklist', 'resources', 'learn', 'templates', 'worksheets', 'free tools'],
      a: ['Yes. There are Ebooks (ten short guides for founders, boards and first-time CISOs), Podcasts (executive conversations where cyber risk meets business decisions), News & Insights, and free tools such as the Cyber Exposure Calculator. The service, industry and audience pages also offer free guides and checklists, for example the Enterprise Security Review Checklist and Buyer Questionnaire Readiness Pack (Revenue Trust Sprint), the CRQ Executive Primer and Insurer and Investor Evidence Checklist (CRQ), the Ten Questions on Cyber Risk guide (Decision Defense), board and investor diligence templates, and a checklist for each industry page (SaaS, fintech, healthcare, manufacturing and AI). Some are shared after a short request form.'],
      l: [{ t: 'Ebooks', h: 'executive-briefings.html' }, { t: 'Podcasts', h: 'podcast.html' }, { t: 'News & Insights', h: 'news-insights.html' }, { t: 'Webinars', h: 'webinars.html' }, L.calc], n: ['ebooks', 'podcast', 'news'] },

    { id: 'proof', q: 'Can I see proof or case studies?',
      k: ['proof', 'case study', 'case studies', 'client results', 'testimonial', 'testimonials', 'references', 'customers', 'results', 'evidence standard'],
      a: ['The Proof page explains how a claim becomes traceable (claim, evidence, owner, limit) and shows client-reported outcomes in clients\' own words. The Case studies page contains modelled scenarios: it states that every example there is fictional and not a client result. The Proof page presents three clients across three sectors, in their own words.'],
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
      a: ['FCT is a small, senior team that hires deliberately, with a blend of full-time, fractional and internship roles. The Careers page currently lists four open roles: Junior Sales Development Representative (SDR), Social Media Manager (fractional), Founder\u2019s Office Intern (content and ops) and Cybersecurity Risk Intern (six-month, full-time). Each role has an Apply button that opens an application form.',
          'If you do not see a role that fits, you can send your resume to career@fridrickcybertech.com.'],
      l: [{ t: 'Careers', h: 'careers.html' }, { t: 'Email careers', h: 'mailto:career@fridrickcybertech.com', x: 1 }], n: ['about'] },

    { id: 'contact', q: 'How can I contact FCT?',
      k: ['contact', 'email', 'phone', 'reach', 'call you', 'talk to', 'speak', 'human', 'person', 'advisor', 'adviser', 'whatsapp', 'number', 'get in touch', 'support', 'sales'],
      a: ['You can book a free 30-minute call, send your details through the contact page, email contact@fridrickcybertech.com or phone +91 77952 23172. The contact page says to expect a response within 1 business day.'],
      l: [L.book, L.contact, { t: 'Email us', h: 'mailto:contact@fridrickcybertech.com', x: 1 }, { t: 'Call +91 77952 23172', h: 'tel:+917795223172', x: 1 }], n: ['pricing', 'call'] },

    { id: 'legal', q: 'Where are the privacy policy and terms?',
      k: ['privacy', 'terms', 'cookie', 'cookies', 'cookie settings', 'data protection', 'gdpr', 'dpdp', 'grievance', 'grievance officer', 'legal', 'policy', 'privacy policy', 'terms and conditions'],
      a: ['The Privacy Policy and the Website Terms and Conditions are linked in the site footer, together with Cookie settings, where you can review your analytics and marketing choices. The Privacy Policy lists the tools and providers the site uses.',
          'The Privacy Policy covers what personal data is collected, why, how long it is kept, who it is shared with, international transfers, and your rights under India\u2019s DPDP Act, GDPR, UK GDPR and US state laws. Privacy requests go to privacy@fridrickcybertech.com; the Grievance Officer in India can be reached at contact@fridrickcybertech.com. Legal queries go to legal@fridrickcybertech.com.',
          'The Terms cover acceptable use, that diagnostics, calculators and content are indicative and not professional advice, intellectual property, liability and governing law. Paid engagements run under a separate signed agreement.'],
      l: [{ t: 'Privacy Policy', h: 'legal/privacy-policy.html' }, { t: 'Terms', h: 'legal/terms.html' }, L.contact], n: ['contact', 'confidential'] },

    { id: 'people', q: 'Who leads FCT?',
      k: ['founder', 'ceo', 'who is the founder', 'who founded', 'leadership team', 'leadership page', 'who leads', 'who are your leaders', 'your leaders', 'your leadership', 'management team', 'your team', 'meet the team', 'who runs', 'management', 'head of finance', 'strategic advisor', 'fridrick charles', 'christina', 'sathishkumar', 'iruthayaraj', 'who is behind', 'owner of fct'],
      a: ['FCT is a founder-led firm with senior advisors and a dedicated CAOS team.',
          '• Founder & CEO: Fridrick Charles leads strategic direction across leadership risk, enterprise trust, cyber governance and executive decision advisory.',
          '• Head of Finance: Christina Marianto leads financial governance, operational risk visibility, strategic planning and investment readiness.',
          '• Strategic Advisors: Sathishkumar Venugopal leads business development and is a public face of the firm; Iruthayaraj M represents FCT in the market and opens partner and sector relationships.',
          'The advisory team (senior professionals who run engagements) and the CAOS team (which builds and runs the CAOS platform) sit alongside them.'],
      l: [{ t: 'Leadership & Team', h: 'leadership.html' }, { t: 'Delivery & CAOS team', h: 'delivery-team.html' }], n: ['delivery', 'story', 'careers'] },

    { id: 'delivery', q: 'Who will actually do the work?',
      k: ['who will do the work', 'who delivers', 'delivery team', 'engagement lead', 'risk analyst', 'evidence reviewer', 'handover', 'advisors', 'advisory team', 'caos team', 'who works on', 'staffed', 'staffing', 'certified'],
      a: ['Engagements are delivered by a structured team. An Engagement Lead, a senior advisor on every engagement, owns scope, quality, client communication and the executive readout. A Risk Analyst structures buyer requirements, reviews available evidence and prepares the prioritised gap register. An Evidence Reviewer checks that evidence is current, owned and relevant.',
          'A separate CAOS team (Product Lead, Engineering, and Data & Risk Modelling) builds and maintains the CAOS platform. The site states that advisors are senior professionals who hold recognised industry certifications.'],
      l: [{ t: 'Delivery & CAOS team', h: 'delivery-team.html' }, { t: 'Leadership & Team', h: 'leadership.html' }], n: ['people', 'call'] },

    { id: 'story', q: 'Why was FCT started?',
      k: ['why was fct started', 'why fridrick cyber tech started', 'origin', 'story', 'history', 'journey', 'founded', 'when was', 'when did', 'vision', 'mission', 'background', 'how did fct start', 'since when'],
      a: ['FCT started from one principle: connect cyber risk to business impact, financial impact and deal blockers. In every industry the pattern is the same: security teams produce detailed technical reports, while leaders, boards, buyers and investors need to know what a risk means for the business, what it could cost and whether it could block a deal. The problem is rarely a lack of controls; it is the gap between the technical report and the business decision.',
          'Vision: signal over noise, clarity over confusion. Mission: from checkbox to revenue lever.',
          'The site\'s journey section runs: 2022–2023 the problem recognised; 2024 Trust Intelligence developed; 2025 Revenue Trust Framework; 2026 Decision Defense expanded into AI/LLM risk governance, probabilistic cyber risk quantification and board and M&A readiness. It does not state a formal founding date.'],
      l: [L.about, { t: 'Leadership', h: 'leadership.html' }], n: ['values', 'people', 'services'] },

    { id: 'values', q: 'What are the T.R.U.S.T. values and the FCT culture?',
      k: ['values', 'trust values', 't.r.u.s.t', 'culture', 'principles', 'transparency', 'rigor', 'urgency', 'stewardship', 'transformation', 'how do you operate'],
      a: ['FCT is built on T.R.U.S.T.: Transparency, Rigor, Urgency, Stewardship and Transformation. Transparency means saying what is supported, what is uncertain and who can resolve it.',
          'The culture is described as boutique precision, zero fluff and relentless accountability: candour (plain-language truth), depth (practitioner rigour), velocity (guidance built for momentum) and discretion (trusted, confidential counsel).'],
      l: [{ t: 'T.R.U.S.T. Methodology', h: 'about.html#trust' }, L.about], n: ['method', 'story'] },

    { id: 'awards', q: 'Has FCT won any awards?',
      k: ['award', 'awards', 'recognition', 'recognised', 'recognized', 'startup clarity', 'honour', 'honor', 'accolade', 'winner'],
      a: ['The Awards page lists the Startup Clarity Challenge Award 2026, recognised at the Startup Clarity Challenge Awards 2025-26, organised by MRC Consultancy (MRCC) at ASCI, Hyderabad, in association with the Hyderabad Management Association (HMA). It honours founders who show structured execution, problem clarity and a disciplined go-to-market method.'],
      l: [{ t: 'Awards and recognition', h: 'awards.html' }], n: ['proof', 'story'] },

    { id: 'startups', q: 'We are a startup facing our first enterprise buyer. What do you offer?',
      k: ['startup', 'startups', 'scale-up', 'scale-ups', 'scaleup', 'first enterprise buyer', 'first review', 'work with startups', 'for startups', 'startups and scale-ups', 'founder-led', 'early stage', 'seed', 'series a'],
      a: ['The Startups & scale-ups page is for teams facing a first enterprise security review or investor diligence: one owner, one evidence set, answers you can stand behind. It describes how a first review usually stalls (a long questionnaire, no clear owner, scattered evidence, procurement asking again) and offers a short route: Scope, Check, Assign.',
          'It includes a five-question self-check and a free checklist, and you can book a 30-minute call.'],
      l: [{ t: 'Startups & scale-ups', h: 'startups.html' }, L.book], n: ['questionnaire', 'pricing', 'calc'] },

    { id: 'smb', q: 'Do you work with small and mid-sized businesses?',
      k: ['smb', 'smbs', 'small business', 'small businesses', 'small company', 'mid-sized', 'mid sized', 'sme', 'no security team'],
      a: ['Yes. The SMBs page offers practical trust readiness without enterprise overhead: a right-sized view of financial exposure, what to do now, what can wait and who owns it. It is aimed at businesses with no security team, answering customers, insurers, lenders or partners who ask for security answers.',
          'It lists what to do now (answer the request in front of you, name one owner per answer, gather evidence for the few systems that hold key data) and what can wait (programmes built for much larger organisations, certifications nobody has asked for).'],
      l: [{ t: 'SMBs', h: 'smb.html' }, L.book], n: ['pricing', 'call'] },

    { id: 'deal', q: 'What is enterprise deal readiness?',
      k: ['enterprise deal readiness', 'deal readiness', 'review file', 'buyer review file', 'security questionnaire file', 'procurement exceptions'],
      a: ['Enterprise deal readiness is the ability to answer a buyer\'s security requirements accurately for a defined product and contract. It brings procurement questions, supporting records and approvals into one working file, so sales can communicate the verified position and escalate open decisions before an answer becomes a contractual commitment.',
          'The objective is not to make your security posture look better than it is. It is to understand it, explain it accurately and act on the gaps that matter. Revenue Trust Sprint is the engagement that supports it.'],
      l: [L.deal, L.rts], n: ['rts', 'questionnaire', 'call'] },

    { id: 'compare', q: 'How does FCT compare with other providers?',
      k: ['compare', 'comparison', 'competitor', 'competitors', 'alternative', 'alternatives', 'safe security', 'cybercube', 'cybersaint', 'vanta', 'drata', 'sprinto', 'grc tool', 'grc platform', 'versus', 'vs', 'better than'],
      a: ['The Why FCT page sets FCT next to SAFE Security, CyberCube, CyberSaint, Big Four and large consultancies, and Vanta, Drata and Sprinto. It is based on each provider\'s public description and is not a ranking.',
          'The common theme: platforms and tools produce models and reports, while FCT starts from the decision in front of leadership, sets the scope and owner, and produces a defensible answer in business language. The page also suggests using them together, for example feeding platform output into an FCT decision brief.'],
      l: [L.why], n: ['diff', 'caos', 'call'] },

    { id: 'ai', q: 'Do you cover AI and LLM risk?',
      k: ['ai governance', 'llm', 'rag', 'ai risk', 'artificial intelligence', 'generative ai', 'genai', 'chatgpt', 'ai tools', 'ai data', 'data privacy diligence'],
      a: ['The AI & Data Platforms page addresses LLM, RAG and data-privacy diligence from enterprise buyers. The About page notes that in 2026 Decision Defense expanded into AI/LLM risk governance, and one of the free ebooks is "AI Governance Before Your Customers Ask".'],
      l: [{ t: 'AI & Data Platforms', h: 'industries/ai.html' }, { t: 'Ebooks', h: 'executive-briefings.html' }], n: ['industries', 'ebooks'] },

    { id: 'crq-inputs', q: 'What information is needed to quantify a risk scenario?',
      k: ['what information', 'what data', 'inputs', 'data needed', 'information needed', 'what do you need from us', 'assumptions needed', 'quantify a risk'],
      a: ['A real result depends on inputs validated with your team, for example which services depend on a system, how disruption affects revenue and operations, likely recovery effort, applicable regulation and how well current controls work. What is needed is agreed when the work is scoped.'],
      l: [L.crq, L.book], n: ['crq', 'pricing'] },

    { id: 'ebooks', q: 'What free ebooks do you have?',
      k: ['ebook', 'ebooks', 'e-book', 'e-books', 'pdf', 'guides', 'library', 'worksheet', 'executive briefings', 'download'],
      a: ['There are ten short ebooks (PDF, 2027 edition) for founders, CTOs, CFOs, boards and first-time CISOs. Each answers a single question and ends with a worksheet. They are free to download with your work email.',
          '1) Top 5 Cybersecurity Mistakes Startups and Growing SMBs Make; 2) Cyber Risk in Dollars; 3) Why Enterprise Deals Stall at Security Review; 4) SOC 2 or ISO 27001 First?; 5) The One-Page Board Cyber Report; 6) What to Fix First; 7) AI Governance Before Your Customers Ask; 8) The Vendor Risk Shortlist; 9) The First-Time CISO\'s First 90 Days; 10) The First 72 Hours.'],
      l: [{ t: 'Browse the ebooks', h: 'executive-briefings.html' }], n: ['podcast', 'news', 'calc'] },

    { id: 'podcast', q: 'Do you have a podcast?',
      k: ['podcast', 'podcasts', 'episode', 'episodes', 'cyber risk series', 'host', 'video', 'youtube', 'listen'],
      a: ['Yes. The FRIDRICK Cyber Risk Series features executive conversations about cyber risk, revenue exposure, financial impact, trust and the decisions leaders need to make. It is hosted by Fridrick Charles. Episode 01, "Cybersecurity Is a Business Risk", features guest Ram Teja Chalamalalapalli and is available to watch. Three more episodes are announced as coming soon: Episode 02 "Why Security Reviews Kill Deals", Episode 03 "From Vulnerability to Financial Loss" and Episode 04 "The CEO\u2019s Cyber Risk Decision". Guests for those are to be announced.'],
      l: [{ t: 'Podcast', h: 'podcast.html' }], n: ['news', 'ebooks'] },

    { id: 'news', q: 'Where can I read your articles?',
      k: ['news', 'article', 'articles', 'blog', 'insights', 'news and insights', 'posts', 'publication', 'publications', 'vciso cost', 'soc 2 for startups'],
      a: ['News & Insights has perspectives from FRIDRICK CYBER TECH on board reporting, cyber risk quantification and enterprise trust readiness. Recent titles include "SOC 2 Readiness Is an Operating Discipline, Not a Documentation Sprint", "Your Enterprise Customer Sent You 300 Security Questions. Who Is Responsible for Answering Them?", "How Much Does a vCISO Cost? A Budget Framework for Growing Companies", "Can a Security Gap Reduce Your Startup Valuation?" and "Cybersecurity Due Diligence vs Technical Due Diligence". The newest article appears first.'],
      l: [{ t: 'News & Insights', h: 'news-insights.html' }], n: ['ebooks', 'podcast'] },

    { id: 'webinars', q: 'Do you run webinars?',
      k: ['webinar', 'webinars', 'live session', 'live sessions', 'workshop', 'workshops', 'event', 'events', 'training'],
      a: ['Webinars are coming soon. The page is a placeholder: live and on-demand sessions for teams preparing for enterprise trust reviews are being planned, but no sessions are scheduled yet. Planned topics include buyer security reviews, investor and board diligence, cyber financial exposure, and an open Q&A. You can ask to be notified.'],
      l: [{ t: 'Webinars', h: 'webinars.html' }, L.contact], n: ['ebooks', 'podcast'] },

    { id: 'confidential', q: 'Is my conversation confidential?',
      k: ['confidential', 'confidentiality', 'nda', 'private', 'secret', 'sensitive information', 'is it safe to share'],
      a: ['The contact page describes the first conversation as confidential, with no obligation, and asks you not to include passwords, credentials or personal data in your message. The site does not mention NDAs, so please raise that on the discovery call if you need one.'],
      l: [L.contact, L.book], n: ['contact', 'trust'] },

    { id: 'location', q: 'Where is FCT located?',
      k: ['where are you', 'where is fct', 'location', 'office', 'address', 'headquarter', 'headquarters', 'country', 'city', 'time zone', 'office hours', 'working hours'],
      a: ['I could not find an office address or opening hours on this website. The best way to reach us is to book a 30-minute call, send your details through the contact page, email contact@fridrickcybertech.com or phone +91 77952 23172. The contact page says to expect a response within 1 business day.'],
      l: [L.book, L.contact, { t: 'Call +91 77952 23172', h: 'tel:+917795223172', x: 1 }], n: ['contact', 'call'] },

    { id: 'help', q: 'What can I ask you?',
      k: ['help me', 'i need help', 'can you help', 'what can you do', 'what can i ask', 'options', 'topics', 'menu', 'support me', 'assist'],
      a: ['You can ask me about: our services (Revenue Trust Sprint, Decision Defense, CRQ and the CAOS platform), how engagements work, pricing and timelines, SOC 2 and ISO readiness, security questionnaires, board and investor diligence, industries, the leadership team, free ebooks, the podcast and articles, partnerships, careers, and how to contact us.'],
      l: [L.faq], n: ['services', 'start', 'pricing', 'people'] },

    { id: 'ind-saas', q: 'What do you do for B2B SaaS companies?',
      k: ['saas companies', 'b2b saas', 'saas industry', 'saas page', 'tenant isolation', 'saas security review', 'saas enterprise deals', 'software company', 'technology companies'],
      a: ['B2B SaaS and technology is our primary industry focus. The aim is to understand your cyber exposure before it stalls enterprise deals, weakens customer trust or affects revenue, by connecting product, cloud, identity, data and third-party risk to the questions enterprise buyers ask.',
          'The page covers typical attack scenarios (tenant-isolation flaws, a compromised build pipeline, leaked credentials or API keys, cloud misconfiguration), the dependencies that carry risk (cloud and identity provider, CI/CD and open-source dependencies, support tooling, subprocessors) and the questions buyers, reviewers, customer success and boards tend to ask.'],
      l: [{ t: 'B2B SaaS page', h: 'industries/saas.html' }, L.rts, L.book], n: ['rts', 'questionnaire', 'industries'] },

    { id: 'ind-fintech', q: 'What do you do for fintech and payments?',
      k: ['fintech', 'payments company', 'payment company', 'partner bank', 'payment risk', 'fintech page', 'settlement integrity', 'financial services', 'payments and fintech'],
      a: ['For fintech and payments, the work puts a financial range on payment and partner risk, links regulatory obligations to evidence, and shows how third-party dependencies are managed.',
          'Typical exposure covered: account takeover and fraud, a compromised API or integration exposing payment data, misused privileged access, and outages or ransomware interrupting payment processing. Stakeholders addressed include partner banks, regulators or auditors, enterprise customers and the board.'],
      l: [{ t: 'Fintech page', h: 'industries/fintech.html' }, L.crq, L.book], n: ['crq', 'industries', 'call'] },

    { id: 'ind-health', q: 'What do you do for healthcare and healthtech?',
      k: ['work with healthcare', 'for healthcare', 'healthcare', 'healthtech', 'health tech', 'patient data', 'hospital', 'clinical', 'healthcare page', 'health data', 'medical'],
      a: ['For healthcare and healthtech, the work helps show how patient data is protected, how services keep running and how privacy obligations are met, in a form partners and boards can review.',
          'Typical exposure covered: ransomware halting scheduling, records or clinical systems, over-broad or shared accounts exposing patient information, compromised lab, imaging or telehealth integrations, and unreconciled referrals after an outage.'],
      l: [{ t: 'Healthcare page', h: 'industries/healthcare.html' }, L.book], n: ['industries', 'crq', 'call'] },

    { id: 'ind-ai', q: 'What do you do for AI and data platforms?',
      k: ['ai platforms', 'data platforms', 'ai companies', 'ai and data', 'ai industry', 'llm risk', 'prompt injection', 'model risk', 'rag', 'data lineage', 'ai security', 'ai governance'],
      a: ['For AI and data platforms, the work prepares evidence on AI security and data governance that enterprise buyers can review, and builds the trust they need to share their data with you.',
          'Typical exposure covered: sensitive training or customer data exposed through pipelines, logs or prompts; prompt injection or misuse of model-connected tools; compromise of a model, pipeline or third-party model dependency; and unauthorised access to datasets, embeddings or model artefacts.',
          'Decision Defense also extends into AI/LLM risk governance.'],
      l: [{ t: 'AI & data page', h: 'industries/ai.html' }, L.dd], n: ['ai', 'industries', 'call'] },

    { id: 'ind-mfg', q: 'What do you do for manufacturing and industrial companies?',
      k: ['manufacturing', 'industrial', 'ot risk', 'plant', 'production continuity', 'supplier assurance', 'oem', 'supply chain security', 'factory', 'manufacturing page'],
      a: ['For manufacturing and industrial companies, the work maps supply-chain exposure and operational technology (OT) risk to production continuity, so leaders and customers can see what is protected and what is not.',
          'Typical exposure covered: ransomware stopping production lines, ERP or MES systems; compromised remote or vendor-maintenance access into plant networks; supplier or logistics failures; and theft or tampering of designs and other intellectual property.'],
      l: [{ t: 'Manufacturing page', h: 'industries/manufacturing.html' }, L.book], n: ['industries', 'crq', 'call'] },

    { id: 'faq', q: 'Where are the FAQs?',
      k: ['faq', 'faqs', 'frequently asked', 'common questions', 'advisory faq', 'questions page', 'all questions'],
      a: ['The Advisory FAQ page has 30 questions grouped by theme: About the company, Services, Security reviews, Cyber risk, and Pricing and timelines. You can search or browse by the decision you are making.'],
      l: [L.faq], n: ['services', 'pricing', 'crq'] },

    { id: 'trust-items', q: 'What can I ask FCT to confirm for a security review?',
      k: ['trust center', 'request information', 'subprocessor', 'subprocessors', 'data processing terms', 'incident response summary', 'business continuity', 'security policy', 'privacy summary', 'confidentiality terms', 'mutual confidentiality', 'nda', 'what can i ask you for'],
      a: ['The Trust Center lists items you can request, each shared as the current, approved version through an agreed method: a security questionnaire response, data processing terms, subprocessor information, and a business continuity and incident response summary. You can also ask for the information security policy, a privacy and data handling summary, assurance evidence for your review, and mutual confidentiality terms.',
          'The page does not assert specific controls, certifications or audit status, and asks that you do not send confidential questionnaires or personal data through the public enquiry.'],
      l: [{ t: 'Trust Center', h: 'trust-center.html' }, L.contact], n: ['trust', 'confidential', 'contact'] },

    { id: 'vciso', q: 'Do startups need a virtual CISO (vCISO)?',
      k: ['vciso', 'virtual ciso', 'fractional ciso', 'fractional vciso', 'full time ciso', 'full-time ciso', 'vciso cost', 'how much does a vciso cost', 'internal ciso', 'need a ciso', 'ciso for startups'],
      a: ['Our articles cover this in depth. They explain what a vCISO does, what it typically costs and what shapes the price, what each budget tier should include, when a growing company needs a full-time CISO, and how a vCISO supports SOC 2 and investor reviews.',
          'One article compares a vCISO platform, an internal CISO and an advisory model by cost, company stage and leadership needs. FCT itself is not a full-time security executive; Decision Defense Advisory gives senior strategic judgement without one.'],
      l: [{ t: 'Do startups need a vCISO?', h: 'en/virtual-ciso-guide-startups-2026.html' }, { t: 'vCISO cost and budget', h: 'en/vciso-cost-budget-framework-startups.html' }, { t: 'vCISO vs internal CISO vs advisory', h: 'en/vciso-platform-vs-internal-ciso-vs-advisory-model.html' }, { t: 'Fractional vCISO: what to expect', h: 'en/startups-fractional-vciso.html' }, L.dd], n: ['dd', 'news', 'notfit'] },

    { id: 'breach-cost', q: 'What does a data breach cost?',
      k: ['cost of a data breach', 'data breach cost', 'breach cost', 'cost of breach', 'shadow ai', 'real cost of a fine', 'financial impact of a breach'],
      a: ['The article "Cost of a Data Breach 2026: SaaS Leader Guide" looks at where AI governance gaps, shadow AI and multi-cloud sprawl raise exposure, with a decision framework and FAQ. A related article on cyber risk quantification looks at the real cost of a fine.',
          'For your own situation, the free Cyber Exposure Calculator gives an indicative estimate, and CRQ builds scenario-based ranges with stated assumptions. Figures are estimates, not predictions.'],
      l: [{ t: 'Cost of a data breach', h: 'en/cost-of-a-data-breach-2025-saas-leaders.html' }, { t: 'Real cost of a fine (CRQ)', h: 'en/cyber-risk-quantification-hidden-cost-data-breach.html' }, L.calc, L.crq], n: ['calc', 'crq', 'news'] },

    { id: 'pentest', q: 'What do investors want to see in a pentest report?',
      k: ['pentest report', 'pentest reports', 'penetration test report', 'penetration testing report', 'investor ready pentest', 'pentest for funding', 'pentest investors'],
      a: ['Our articles on this explain what venture and private-equity investors look for in a penetration testing report before funding: the scope, proof that findings were remediated, business impact and accountability. They are guidance on presenting results to investors and buyers.'],
      l: [{ t: 'Pentest reports investors want', h: 'en/investor-ready-penetration-testing-reports.html' }, { t: 'Pentest reports for funding rounds', h: 'en/pentest-reports-funding-rounds.html' }, L.board], n: ['board', 'news', 'deal'] },

    { id: 'threat', q: 'What threats should SMBs and startups watch?',
      k: ['threat intelligence', 'threat landscape', 'cyber threats', 'supply chain risk', 'software supply chain', 'openai breach', 'openai supply chain', 'top threats', 'threats facing smbs'],
      a: ['Two articles cover this. "State of Threat Intelligence 2025" describes the threats facing SMBs, startups and growing firms in an AI-driven landscape, with the top five to act on. "Software Supply Chain Risk: The OpenAI Breach" looks at supply chain risk beyond vulnerability counts and how to quantify the financial impact with a CRQ framework.'],
      l: [{ t: 'State of threat intelligence', h: 'en/state-of-threat-intelligence-2025.html' }, { t: 'Software supply chain risk', h: 'en/openai-supply-chain-risk.html' }, L.crq], n: ['crq', 'news', 'smb'] },

    { id: 'network', q: 'What does SMB network security look like?',
      k: ['network security', 'network architecture', 'segmentation', 'firewall', 'edr', 'defence in depth', 'defense in depth', 'smb network', 'secure code', 'secure coding'],
      a: ['The article "SMB Network Security Architecture" covers defence in depth on a realistic budget: segmentation, next-generation firewalls, EDR and a six-week rollout plan. A related article, "AI SaaS Security: Early Warning Beats Response", covers secure-code practice for AI SaaS teams.',
          'FCT is an advisory firm; it is not a provider of day-to-day security operations.'],
      l: [{ t: 'SMB network security', h: 'en/network-security-architecture-for-smbs.html' }, { t: 'AI SaaS security', h: 'en/secure-code-practice.html' }, { t: 'Cybersecurity services for SMBs', h: 'en/modern-smb-businesses.html' }, { t: 'SMB page', h: 'smb.html' }], n: ['smb', 'news', 'notfit'] },

    { id: 'risk-register', q: 'Why do risk registers and assessments fall short?',
      k: ['risk register', 'risk register mirage', '3 box method', 'three box method', 'heat map', 'risk assessment noise', 'compliance passed breach', 'who owns risk', 'risk ownership', 'hidden risks'],
      a: ['The article "The Risk Register Mirage" explains why cyber assessments create noise, and how a 3-box method links technical findings to decisions in SaaS, fintech and health. Related articles ask who owns risk when compliance passes but a breach still happens, and which hidden risks SOC 2 and GRC tools miss.'],
      l: [{ t: 'The risk register mirage', h: 'en/risk-register-mirage-cybersecurity-decisions.html' }, { t: 'Compliance passed, breach happened', h: 'en/compliance-passed-breach-happened-risk-ownership.html' }, { t: 'Risks compliance will not catch', h: 'en/hidden-cybersecurity-risks-compliance-wont-catch.html' }, { t: 'AI security compliance and risk', h: 'en/compliance-and-risk-management.html' }], n: ['dd', 'crq', 'news'] },

    { id: 'valuation', q: 'Can a security gap affect startup valuation or funding?',
      k: ['startup valuation', 'valuation', 'security gap', 'fundraising', 'late stage', 'technical due diligence', 'funding round', 'raise funding', 'investor confidence'],
      a: ['Our articles cover this: "Can a Security Gap Reduce Startup Valuation?" (what investors examine, which gaps matter most and how founders protect confidence), "Late-Stage Diligence: Financial and Security Proof", "Beyond SOC 2: What Investors Check in Security" and "Cybersecurity vs Technical Due Diligence".',
          'For work with FCT, see Investor & board diligence.'],
      l: [{ t: 'Security gap and valuation', h: 'en/security-gap-startup-valuation.html' }, { t: 'Beyond SOC 2', h: 'en/beyond-soc-2-investor-cybersecurity-2026.html' }, { t: 'Investor due diligence checklist', h: 'en/investor-due-diligence.html' }, { t: 'Late-stage diligence', h: 'en/late-stage-fundraising-diligence-financials-security.html' }, { t: 'Cyber vs technical due diligence', h: 'en/cybersecurity-vs-technical-due-diligence-startups.html' }, L.board], n: ['board', 'deal', 'news'] },

    { id: 'soc2-roadmap', q: 'What do your SOC 2 articles cover?',
      k: ['soc 2 roadmap', 'soc 2 90 day roadmap', 'soc 2 90 day', '90 day', '90-day', 'compliance roadmap', 'soc 2 cost', 'soc 2 timeline', 'soc 2 checklist', 'continuous assurance', 'diy soc 2', 'soc 2 certified but breached', 'soc 2 articles'],
      a: ['Several articles cover SOC 2 for startups: costs, India-specific timelines and an audit checklist; DIY versus expert-led compliance; a 90-day compliance roadmap for funded startups; continuous assurance; SOC 2 as an operating discipline rather than a sprint; and why a certified company can still be breached.',
          'FCT supports readiness and evidence strategy but does not issue certifications or replace an independent auditor.'],
      l: [{ t: 'SOC 2 for startups: costs and checklist', h: 'en/soc-2-for-startups.html' }, { t: '90-day compliance roadmap', h: 'en/90-day-compliance-roadmap.html' }, { t: 'Continuous assurance', h: 'en/soc2-continuous-assurance-startups-2026.html' }, { t: 'SOC 2 in 2026: close deals faster', h: 'en/soc-2-for-startups-in-2026.html' }, { t: 'DIY vs expert-led SOC 2', h: 'en/soc2-for-startups.html' }, { t: 'SOC 2 certified but breached', h: 'en/soc2-compliance-failure-post-certification.html' }, { t: 'SOC 2 as an operating discipline', h: 'en/soc2-readiness-operating-discipline.html' }], n: ['soc2', 'news', 'call'] },

    { id: 'sales-friction', q: 'How does cyber risk advisory help with sales friction?',
      k: ['sales friction', 'slow deals', 'deals stall', 'security review friction', 'sales cycle', 'close deals faster', 'deal friction', 'sales enablement', 'why startups need cybersecurity', 'cybersecurity from day one', 'cyber crq for startups'],
      a: ['Several articles look at cyber risk advisory as sales-friction relief for SaaS companies: how unclear evidence and unowned answers slow enterprise reviews, and how a prepared, accurate response speeds them up. Related guides explain why every startup needs cybersecurity from day one and give a founder guide to cyber risk quantification for startups and for founders and CFOs.'],
      l: [{ t: 'Cut SaaS sales friction', h: 'en/cyber-risk-advisory-for-saas-companies.html' }, { t: 'Advisory that removes sales friction', h: 'en/cyber-risk-advisory-removes-security-review-friction.html' }, { t: 'Cybersecurity from day one', h: 'en/why-every-startup-needs-cybersecurity-from-day-one.html' }, { t: 'CRQ for startups', h: 'en/cyber-risk-quantification-for-startups.html' }, { t: 'CRQ for founders and CFOs', h: 'en/cyber-risk-quantification-for-founders-and-cfo.html' }], n: ['questionnaire', 'rts', 'news'] },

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
        if (p.indexOf(' ') < 0 && pt.length === 1 && qTok.indexOf(pt[0]) > -1) s += 1.5;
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
    '.fc-uav{flex:none;width:28px;height:28px;border-radius:50%;background:#0b1118;border:1px solid rgba(0,217,41,.55);display:grid;place-items:center;color:#00D929}.fc-uav svg{width:16px;height:16px}' +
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
  var NAME = 'CyberFridn', AVATAR = url('assets/cyberfridn.svg');
  var ICON = {
    user: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7z"/></svg>',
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
      if (m.r === 'u') { var r = el('div', 'fc-r fc-ru'), u = el('div', 'fc-m fc-u'); u.textContent = m.t; r.appendChild(u); r.appendChild(el('span','fc-uav',ICON.user)); log.appendChild(r); }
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
