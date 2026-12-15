/* News & Insights content index.
   HOW TO PUBLISH: add the article file to /en/, then add one entry below.
   - published: ISO date-time with offset, e.g. "2026-12-20T09:30:00+05:30". The listing sorts by this,
     newest first, and the newest entry becomes "Latest article". A future time stays hidden until it is reached.
   - rank: optional. Set 1, 2, 3... on the articles that are most read this month (from your analytics) and
     update featuredMonth. Remove rank from the others. No view counts are shown or stored here. */
window.FCT_NEWS = {
  featuredMonth: "2026-12",
  posts: [
    { slug: "what-a-board-needs-from-a-cyber-risk-report", category: "Board reporting", published: "2026-12-10T10:00:00+05:30", read: 5, rank: 1,
      title: "What a board needs from a cyber risk report",
      summary: "Directors rarely need more technical detail. They need exposure, options and a decision they can defend." },
    { slug: "cyber-risk-in-rupees-not-colours", category: "Cyber risk quantification", published: "2026-12-03T09:30:00+05:30", read: 5, rank: 2,
      title: "Cyber risk in rupees, not colours",
      summary: "Why heat maps stall budget conversations, and how a range of financial exposure changes them." },
    { slug: "preparing-for-an-enterprise-security-review", category: "Enterprise trust", published: "2026-11-24T11:00:00+05:30", read: 6, rank: 3,
      title: "Preparing for an enterprise security review",
      summary: "What buyers usually ask, where answers fall apart, and how to get evidence ready before the questionnaire arrives." },
    { slug: "questions-to-ask-before-hiring-a-vciso", category: "Advisory", published: "2026-11-12T10:00:00+05:30", read: 4,
      title: "Questions to ask before hiring a vCISO",
      summary: "Scope, accountability and independence: a short list to test any virtual CISO arrangement." },
    { slug: "evidence-that-survives-due-diligence", category: "Enterprise trust", published: "2026-11-03T10:00:00+05:30", read: 5,
      title: "Evidence that survives due diligence",
      summary: "Policies are not proof. How to build an evidence trail an investor or buyer can follow without a call." }
  ]
};
