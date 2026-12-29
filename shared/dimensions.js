/**
 * The 12 requirement dimensions Clarity AI scans for.
 * Every pattern is deliberately conservative: a match must be supported by
 * the client's own words (an evidence sentence), never invented.
 */

export const DIMENSIONS = [
  {
    id: 'deliverable',
    label: 'Deliverable',
    priority: 'high',
    whyItMatters: 'Defines what is actually being built and what "done" means.',
    question: 'What exactly should be delivered at the end of this project?',
    patterns: [
      /\b(?:build|create|develop|design|launch|need|want|looking for)\s+(?:a|an|the|us\s+a)?\s*([^.;\n]{3,80})/i,
      /\b(?:website|web\s*app|mobile\s*app|app|dashboard|platform|portal|landing\s*page|store|api|tool|system|bot|chrome\s*extension)\b/i
    ],
    defaultValue: 'A single scoped deliverable agreed in writing before work starts',
    defaultRationale: 'Placeholder default — confirm the exact deliverable with the client.'
  },
  {
    id: 'platform',
    label: 'Platform',
    priority: 'high',
    whyItMatters: 'Determines architecture, tooling, testing and hosting cost.',
    question: 'Which platforms must it run on (web, iOS, Android, desktop, integrations)?',
    patterns: [
      /\b(?:web|website|browser|mobile|ios|android|windows|macos|desktop|tablet|responsive|pwa|shopify|wordpress|react\s*native|flutter)\b/i
    ],
    defaultValue: 'Responsive web application',
    defaultRationale: 'Most requests start on the web; confirm before estimating.'
  },
  {
    id: 'features',
    label: 'Features & scope',
    priority: 'high',
    whyItMatters: 'The single biggest driver of price and timeline.',
    question: 'Which features are must-haves for the first release, and which can wait?',
    patterns: [
      /\b(?:features?|functionality|including|include|with|must\s+have|should\s+have|ability\s+to|users?\s+can|login|sign[\s-]?up|auth|payment|checkout|search|filter|upload|export|dashboard|chat|notifications?|admin|analytics|booking|cart)\b/i
    ],
    defaultValue: 'Core features only, listed in a signed-off MVP scope',
    defaultRationale: 'Caps scope until the client explicitly enumerates features.'
  },
  {
    id: 'audience',
    label: 'Target audience',
    priority: 'medium',
    whyItMatters: 'Shapes UX, accessibility, copy, performance and compliance needs.',
    question: 'Who will use this, roughly how many users, and in what context?',
    patterns: [
      /\b(?:for|users?|customers?|clients?|students?|teachers?|parents?|employees?|admins?|merchants?|creators?|b2b|b2c|internal\s+team|general\s+public|beginners?|kids?)\b/i
    ],
    defaultValue: 'Primary user group named and confirmed by the client',
    defaultRationale: 'Audience must come from the client, not from a guess.'
  },
  {
    id: 'timeline',
    label: 'Timeline & deadline',
    priority: 'high',
    whyItMatters: 'Determines staffing, milestones and whether a date is realistic.',
    question: 'What is the target launch date or deadline, and is it fixed?',
    patterns: [
      /\b(?:deadline|launch|by\s+(?:next|this|end|jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec|\d{1,2})|in\s+\d+\s*(?:days?|weeks?|months?)|within\s+\d+\s*(?:days?|weeks?|months?)|asap|urgent|quickly|this\s*week|next\s*week|next\s*month|\d+\s*(?:days?|weeks?|months?))\b/i
    ],
    defaultValue: 'Timeline agreed after scope is confirmed',
    defaultRationale: 'Never commit to a date before the scope is known.'
  },
  {
    id: 'budget',
    label: 'Budget',
    priority: 'high',
    whyItMatters: 'Sets the feasibility boundary and prevents underpricing.',
    question: 'What budget range is approved, and is it fixed or flexible?',
    patterns: [
      /(?:₹|\$|€|£|rs\.?|inr|usd|eur|gbp)\s*\d[\d,.]*\s*(?:k|lakh|crore|thousand)?/i,
      /\b(?:budget|cost|price|pricing|affordable|cheap|low[\s-]?cost|fixed[\s-]?price|hourly|rate|investment)\b/i
    ],
    defaultValue: 'Budget range confirmed before proposal',
    defaultRationale: 'Do not estimate price without an approved budget band.'
  },
  {
    id: 'design',
    label: 'Design & brand',
    priority: 'medium',
    whyItMatters: 'Avoids late visual rework and clarifies who supplies brand assets.',
    question: 'Are there brand guidelines, reference sites or visual direction to follow?',
    patterns: [
      /\b(?:design|style|brand|branding|logo|colou?r|theme|font|typography|modern|minimal|clean|sleek|luxury|ui|ux|mockup|figma|reference\s*site|look\s*(?:and|&)\s*feel)\b/i
    ],
    defaultValue: 'Clean, functional UI following client brand assets if provided',
    defaultRationale: 'Safe baseline until visual references are supplied.'
  },
  {
    id: 'content',
    label: 'Content ownership',
    priority: 'medium',
    whyItMatters: 'Missing copy, images or data stalls development more than code does.',
    question: 'Who supplies the text, images, product data and legal copy?',
    patterns: [
      /\b(?:content|copy|text|images?|photos?|videos?|products?|catalogue|catalog|data|articles?|blog|faq|terms|privacy\s*policy)\b/i
    ],
    defaultValue: 'Client supplies final content and assets before build begins',
    defaultRationale: 'Makes content responsibility explicit instead of implied.'
  },
  {
    id: 'integrations',
    label: 'Integrations & tools',
    priority: 'low',
    whyItMatters: 'External APIs and accounts introduce credentials, costs and failure modes.',
    question: 'Which external services, APIs or existing tools must this connect to?',
    patterns: [
      /\b(?:integrat\w*|api|payment\s*gateway|razorpay|stripe|paypal|upi|gmail|slack|whatsapp|notion|zapier|crm|erp|google\s*analytics|firebase|supabase|auth0|shopify|mailchimp|sendgrid|webhook|sms|database|postgres|mysql|mongo)\b/i
    ],
    defaultValue: 'No third-party integrations in the first release',
    defaultRationale: 'Keeps the initial estimate self-contained; add integrations explicitly.'
  },
  {
    id: 'successMetrics',
    label: 'Success criteria',
    priority: 'medium',
    whyItMatters: 'Defines how both sides agree the project succeeded.',
    question: 'How will we know this project succeeded after launch?',
    patterns: [
      /\b(?:success|kpi|metric|goal|objective|conversion|revenue|sales|traffic|sign[\s-]?ups?|retention|speed|performance|target|measur\w*|reduce|increase|improve)\b/i
    ],
    defaultValue: 'Success measured against the agreed feature checklist and acceptance tests',
    defaultRationale: 'Fallback definition until the client states an outcome.'
  },
  {
    id: 'existingAssets',
    label: 'Existing assets & code',
    priority: 'low',
    whyItMatters: 'Reusing or migrating existing work changes effort and ownership.',
    question: 'Do you already have a site, codebase, domain, accounts or design files?',
    patterns: [
      /\b(?:existing|already\s+have|current\s+site|old\s+site|legacy|domain|hosting|repository|repo|github|figma\s*file|brand\s*kit|accounts?)\b/i
    ],
    defaultValue: 'Greenfield build with no existing assets to migrate',
    defaultRationale: 'Avoids assuming a migration that was never mentioned.'
  },
  {
    id: 'maintenance',
    label: 'Maintenance & ownership',
    priority: 'low',
    whyItMatters: 'Clarifies who owns hosting, updates and support after handover.',
    question: 'Who will host, maintain and support this after launch?',
    patterns: [
      /\b(?:maintain|maintenance|support|hosting|deploy|deployment|handover|hand[\s-]?off|ownership|own\s+the|updates?|sla|warranty|monitoring)\b/i
    ],
    defaultValue: 'Handover with documentation; ongoing maintenance quoted separately',
    defaultRationale: 'Prevents unpaid indefinite support from being assumed.'
  }
];

export const DIMENSION_BY_ID = Object.fromEntries(DIMENSIONS.map(d => [d.id, d]));
