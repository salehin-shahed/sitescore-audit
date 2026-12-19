/* SiteScore — audit data. All sample businesses are fictional. */
const CATEGORIES = [
  { id: "seo",        name: "SEO & Discovery",      icon: "🔎", colour: "#38bdf8", blurb: "Can customers find the business on Google?" },
  { id: "speed",      name: "Speed & Mobile",       icon: "⚡", colour: "#f59e0b", blurb: "Does the site load fast and work on a phone?" },
  { id: "trust",      name: "Trust & Credibility",  icon: "🛡️", colour: "#34d399", blurb: "Would a stranger feel safe enough to enquire?" },
  { id: "conversion", name: "Conversion",           icon: "🎯", colour: "#f472b6", blurb: "Does the site turn visitors into enquiries?" },
  { id: "content",    name: "Content & Offer",      icon: "✍️", colour: "#a78bfa", blurb: "Is the offer clear, priced and easy to choose?" }
];

/* weight = points when fully in place. "Partly" earns half. "N/A" is excluded. */
const CHECKS = [
  // SEO & Discovery — 20 points
  { id: "seo-title",    cat: "seo", weight: 5, effort: "Quick win", title: "Page titles & meta descriptions written for customers",
    help: "Every key page has a unique, benefit-led title and description in search results.",
    fix: "Rewrite titles and meta descriptions around the service + area customers actually search for." },
  { id: "seo-local",    cat: "seo", weight: 4, effort: "Quick win", title: "Local keywords (service + town/city) on key pages",
    help: "Headings and copy mention the services and the areas served.",
    fix: "Add service + location wording to headings, intro copy and image alt text." },
  { id: "seo-google",   cat: "seo", weight: 4, effort: "Quick win", title: "Google Business Profile complete and linked",
    help: "Profile has photos, hours, services, reviews and a link to the website.",
    fix: "Complete the Google Business Profile and link it both ways with the website." },
  { id: "seo-headings", cat: "seo", weight: 3, effort: "Quick win", title: "One clear H1 and logical heading structure",
    help: "Each page has a single main heading that says what the page offers.",
    fix: "Set one descriptive H1 per page and order H2/H3 headings like an outline." },
  { id: "seo-index",    cat: "seo", weight: 4, effort: "Half day", title: "Site indexed, sitemap submitted, no broken pages",
    help: "Google can crawl every important page; no 404s in menus or buttons.",
    fix: "Submit the sitemap in Search Console and fix or redirect every broken link." },

  // Speed & Mobile — 20 points
  { id: "spd-load",     cat: "speed", weight: 5, effort: "Half day", title: "Homepage loads in under 2.5 seconds on mobile",
    help: "Measured on a mid-range phone over 4G, not office Wi-Fi.",
    fix: "Compress hero media, remove unused scripts and lazy-load below-the-fold images." },
  { id: "spd-mobile",   cat: "speed", weight: 5, effort: "Project", title: "Fully responsive — no sideways scrolling or tiny text",
    help: "Layout, menus and forms are designed for phones first.",
    fix: "Rebuild key templates mobile-first and test at 375px before anything else." },
  { id: "spd-tap",      cat: "speed", weight: 3, effort: "Quick win", title: "Buttons and phone numbers easy to tap",
    help: "Tap targets are large, spaced out and never hidden behind pop-ups.",
    fix: "Increase button size and spacing; make the phone number a tap-to-call link." },
  { id: "spd-images",   cat: "speed", weight: 4, effort: "Quick win", title: "Images compressed and correctly sized",
    help: "No multi-megabyte photos; modern formats with sensible dimensions.",
    fix: "Resize and compress every image to the size it is actually displayed at." },
  { id: "spd-https",    cat: "speed", weight: 3, effort: "Quick win", title: "HTTPS everywhere, no browser warnings or errors",
    help: "Padlock on every page; forms and checkout feel safe.",
    fix: "Force HTTPS site-wide and clear mixed-content and console errors." },

  // Trust & Credibility — 20 points
  { id: "tru-reviews",  cat: "trust", weight: 5, effort: "Quick win", title: "Real reviews/testimonials shown with names",
    help: "Recent, specific reviews near the top of key pages — not buried.",
    fix: "Feature the best named reviews beside each service and call to action." },
  { id: "tru-photos",   cat: "trust", weight: 4, effort: "Half day", title: "Real photos of the team, work or premises",
    help: "Customers can see real people and real results, not only stock photos.",
    fix: "Shoot or select real team/work photos and replace generic stock imagery." },
  { id: "tru-contact",  cat: "trust", weight: 4, effort: "Quick win", title: "Phone, email and address easy to find",
    help: "Contact details in the header/footer of every page.",
    fix: "Put phone, email and service area in the header and footer site-wide." },
  { id: "tru-proof",    cat: "trust", weight: 4, effort: "Quick win", title: "Guarantee, credentials or results displayed",
    help: "Licences, insurance, years in business, guarantees or case results.",
    fix: "Add a trust strip: guarantee, credentials, years trading and jobs completed." },
  { id: "tru-legal",    cat: "trust", weight: 3, effort: "Quick win", title: "Privacy policy and terms in place",
    help: "Basic legal pages linked from the footer and forms.",
    fix: "Publish a plain-English privacy policy and terms, linked from every form." },

  // Conversion — 25 points
  { id: "con-cta",      cat: "conversion", weight: 6, effort: "Quick win", title: "One clear call to action above the fold",
    help: "A visitor knows within 5 seconds what to do next.",
    fix: "Lead with one promise and one button — book, call or get a quote." },
  { id: "con-call",     cat: "conversion", weight: 5, effort: "Quick win", title: "Click-to-call / WhatsApp button on mobile",
    help: "One tap starts a call or chat from any page.",
    fix: "Add a sticky mobile call/WhatsApp button with a pre-filled message." },
  { id: "con-form",     cat: "conversion", weight: 5, effort: "Half day", title: "Short booking / quote / enquiry form",
    help: "Few fields, instant confirmation, no account needed.",
    fix: "Replace long forms with a short quote/booking form and instant confirmation." },
  { id: "con-offer",    cat: "conversion", weight: 5, effort: "Half day", title: "Headline states the offer and who it is for",
    help: "The hero says what, for whom, and why choose this business.",
    fix: "Rewrite the hero: outcome + audience + proof, in one screen." },
  { id: "con-followup", cat: "conversion", weight: 4, effort: "Project", title: "Follow-up system for people not ready to buy",
    help: "Lead magnet, reminder emails or a simple CRM so enquiries never go cold.",
    fix: "Add a lead magnet plus automated follow-up so no enquiry is forgotten." },

  // Content & Offer — 15 points
  { id: "cnt-services", cat: "content", weight: 4, effort: "Half day", title: "Each service has its own clear page/section",
    help: "Services are explained individually, not one vague paragraph.",
    fix: "Give every money-making service its own page with benefits and proof." },
  { id: "cnt-pricing",  cat: "content", weight: 4, effort: "Quick win", title: "Prices or packages shown (or a clear guide price)",
    help: "Visitors can self-qualify instead of leaving to compare elsewhere.",
    fix: "Publish packages or honest guide prices with what is included." },
  { id: "cnt-faq",      cat: "content", weight: 3, effort: "Quick win", title: "FAQ answering real customer questions",
    help: "Price, timing, area, guarantee and process questions answered.",
    fix: "Add an FAQ built from the questions customers actually ask before buying." },
  { id: "cnt-about",    cat: "content", weight: 2, effort: "Quick win", title: "About section with a human story",
    help: "Who runs the business, why, and who they help.",
    fix: "Write a short founder story with a real photo and service area." },
  { id: "cnt-fresh",    cat: "content", weight: 2, effort: "Ongoing", title: "Fresh content in the last 90 days",
    help: "New projects, posts, offers or reviews show the business is active.",
    fix: "Publish one useful update a month — recent work, tips or offers." }
];

const INDUSTRIES = ["Cleaning", "Plumbing & HVAC", "Salon & Beauty", "Dental & Clinic",
  "Real Estate", "Restaurant & Café", "Law & Accounting", "Fitness & Coaching",
  "Home Services", "E-commerce / Retail", "Other Small Business"];

const GOALS = [
  { id: "calls",    label: "More phone calls" },
  { id: "bookings", label: "More online bookings" },
  { id: "quotes",   label: "More quote requests" },
  { id: "sales",    label: "More online sales" },
  { id: "leads",    label: "More qualified leads" }
];

/* FlowCraft-style packages the recommendation engine chooses from. */
const PACKAGES = {
  landing:   { name: "Landing Page Sprint", price: 399,  monthly: 149,
               includes: "One high-converting landing page, click-to-call/WhatsApp, quote form, local SEO basics and review showcase." },
  business:  { name: "Business Website", price: 899, monthly: 149,
               includes: "Full multi-page website (home, services, about, FAQ, contact), booking/quote flow, local SEO setup, trust sections and analytics." },
  ecommerce: { name: "E-commerce Website", price: 1499, monthly: 399,
               includes: "Online store with product pages, secure checkout, offers, abandoned-cart follow-up and sales reporting." },
  care:      { name: "Care & Growth Plan", price: 0, monthly: 149,
               includes: "Monthly updates, speed and SEO checks, review requests, small content changes and a monthly improvement report." }
};

/* Fictional demo audits so the tool opens with a realistic result. */
const SAMPLES = [
  {
    label: "BrightClean Co. — cleaning, weak site",
    profile: { name: "BrightClean Co.", website: "brightclean.example.com", industry: "Cleaning",
               goal: "bookings", visitors: 850, avgSale: 140, conversion: 1.2 },
    answers: {
      "seo-title": "partly", "seo-local": "no", "seo-google": "partly", "seo-headings": "no", "seo-index": "partly",
      "spd-load": "no", "spd-mobile": "partly", "spd-tap": "no", "spd-images": "no", "spd-https": "yes",
      "tru-reviews": "partly", "tru-photos": "no", "tru-contact": "yes", "tru-proof": "no", "tru-legal": "no",
      "con-cta": "no", "con-call": "no", "con-form": "partly", "con-offer": "partly", "con-followup": "no",
      "cnt-services": "partly", "cnt-pricing": "no", "cnt-faq": "no", "cnt-about": "partly", "cnt-fresh": "no"
    }
  },
  {
    label: "SmileCare Dental — decent site, leaking leads",
    profile: { name: "SmileCare Dental", website: "smilecare.example.com", industry: "Dental & Clinic",
               goal: "bookings", visitors: 2400, avgSale: 220, conversion: 2.1 },
    answers: {
      "seo-title": "yes", "seo-local": "partly", "seo-google": "yes", "seo-headings": "yes", "seo-index": "partly",
      "spd-load": "partly", "spd-mobile": "yes", "spd-tap": "yes", "spd-images": "partly", "spd-https": "yes",
      "tru-reviews": "yes", "tru-photos": "partly", "tru-contact": "yes", "tru-proof": "partly", "tru-legal": "yes",
      "con-cta": "partly", "con-call": "yes", "con-form": "no", "con-offer": "partly", "con-followup": "no",
      "cnt-services": "yes", "cnt-pricing": "no", "cnt-faq": "partly", "cnt-about": "yes", "cnt-fresh": "no"
    }
  },
  {
    label: "UrbanNest Realty — strong site, fine-tuning",
    profile: { name: "UrbanNest Realty", website: "urbannest.example.com", industry: "Real Estate",
               goal: "leads", visitors: 5200, avgSale: 950, conversion: 3.4 },
    answers: {
      "seo-title": "yes", "seo-local": "yes", "seo-google": "yes", "seo-headings": "yes", "seo-index": "yes",
      "spd-load": "partly", "spd-mobile": "yes", "spd-tap": "yes", "spd-images": "yes", "spd-https": "yes",
      "tru-reviews": "yes", "tru-photos": "yes", "tru-contact": "yes", "tru-proof": "yes", "tru-legal": "yes",
      "con-cta": "yes", "con-call": "yes", "con-form": "yes", "con-offer": "yes", "con-followup": "partly",
      "cnt-services": "yes", "cnt-pricing": "partly", "cnt-faq": "yes", "cnt-about": "yes", "cnt-fresh": "partly"
    }
  }
];
