// ═══════════════════════════════════════════════════════════════════
//  AGENT CONFIG — Edit this file only. Everything else is automatic.
//  One file per client deployment.
// ═══════════════════════════════════════════════════════════════════

const AGENT = {

  // ── IDENTITY ──────────────────────────────────────────────────
  name:            'Agent Name',
  firstName:       'Agent',
  photo:           'agent.jpg',
  logo:            '',
  favicon:         '',
  bio:             'Licensed REALTOR® specializing in new construction homes.',
  tagline:         'Your Homeownership Partner.',
  licenseNumber:   '',
  yearsExperience: '',
  homesSold:       '',
  languages:       ['English'],

  // ── CONTACT ───────────────────────────────────────────────────
  phone:           '0000000000',
  whatsapp:        '0000000000',
  email:           '',
  officeAddress:   '',

  // ── BOOKING ───────────────────────────────────────────────────
  calendly:        'https://calendly.com/your-link',
  bookingLabel:    'Book a Free Consultation',

  // ── SOCIAL MEDIA ──────────────────────────────────────────────
  social: {
    instagram:     '',
    facebook:      '',
    tiktok:        '',
    youtube:       '',
    linkedin:      '',
  },

  // ── BRANDING ──────────────────────────────────────────────────
  colors: {
    primary:       '#C9A84C',
    primaryLight:  '#E8C97A',
    primaryPale:   '#F5EDD6',
    dark:          '#0E0E0E',
    charcoal:      '#1A1A1A',
  },

  // ── COVERAGE ──────────────────────────────────────────────────
  markets:         ['City 1', 'City 2'],
  states:          ['Texas'],
  specializations: [
    'New Construction',
    'First-Time Buyers',
    'Low Down Payment Programs',
  ],

  // ── FEATURES TOGGLE ───────────────────────────────────────────
  features: {
    leadPopup:          true,
    mortgageCalculator: false,
    videoListings:      true,
    whatsappButton:     false,
    rentals:            false,
    googleMapsEmbed:    true,
    shareButton:        true,
    backToTop:          true,
    soldBadge:          true,
    newBadge:           true,
  },

  // ── PLATFORM ──────────────────────────────────────────────────
  github: {
    user:   'your-github-username',
    repo:   'your-repo-name',
  },
  cloudinary: {
    cloud:  'your-cloud-name',
    preset: 'your-upload-preset',
  },
  vercelUrl: 'https://your-project.vercel.app',

  // ── ADMIN ─────────────────────────────────────────────────────
  adminPin: '1234',

  // ── SEO ───────────────────────────────────────────────────────
  seo: {
    siteTitle:   'Agent Name | Real Estate',
    description: 'Find your dream home with Agent Name, Licensed REALTOR®.',
    keywords:    'realtor, homes, real estate, new construction',
    siteUrl:     'https://your-site-url.com',
    ogImage:     'agent.jpg',
  },

  // ── LEGAL ─────────────────────────────────────────────────────
  legal: {
    brokerage:      '',
    mlsDisclaimer:  '',
    equalHousing:   true,
    licenseDisplay: '',
  },

  // ── LEAD POPUP ────────────────────────────────────────────────
  leadPopup: {
    delaySeconds: 8,
    title:        'Be First to See New Listings',
    subtitle:     'Get notified the moment a new home drops. No spam — just homes you\'ll love.',
    buttonText:   'Notify Me of New Listings',
  },

};

if (typeof module !== 'undefined') module.exports = AGENT;
