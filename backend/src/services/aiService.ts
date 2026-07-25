// AI Service - Smart deterministic lead scoring & content generation
// Can be replaced with real AI API (OpenAI/Gemini) in production

export interface AIAnalysis {
  leadScore: number;
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  category: string;
  summary: string;
  suggestedEmail: string;
  recommendation: string;
}

interface LeadData {
  name: string;
  email: string;
  phone?: string | null;
  company?: string | null;
  budget: string;
  projectType: string;
  message: string;
}

const BUDGET_SCORES: Record<string, number> = {
  '<£1,000': 10,
  '£1,000–£5,000': 35,
  '£5,000–£10,000': 65,
  '£10,000+': 90,
};

const PROJECT_CATEGORIES: Record<string, string> = {
  'Website': 'Website',
  'Shopify': 'Shopify',
  'SEO': 'SEO',
  'Marketing': 'Marketing',
  'Custom Software': 'Custom Software',
  'E-commerce': 'Shopify',
  'App': 'Custom Software',
  'Branding': 'Marketing',
};

const URGENCY_KEYWORDS = [
  'urgent', 'asap', 'immediately', 'quickly', 'soon', 'launch', 'deadline',
  'important', 'critical', 'need', 'looking for', 'require',
];

const QUALITY_KEYWORDS = [
  'premium', 'luxury', 'enterprise', 'scale', 'growth', 'revenue', 'roi',
  'investment', 'professional', 'high quality', 'best', 'top',
];

export function analyzeLeadWithAI(lead: LeadData): AIAnalysis {
  let score = 0;

  // Budget score (0-35 points)
  const budgetScore = BUDGET_SCORES[lead.budget] || 20;
  score += budgetScore * 0.35;

  // Message quality (0-25 points)
  const messageLength = lead.message.length;
  if (messageLength > 300) score += 25;
  else if (messageLength > 150) score += 18;
  else if (messageLength > 75) score += 10;
  else score += 5;

  // Has company (0-15 points)
  if (lead.company && lead.company.trim().length > 0) score += 15;

  // Has phone (0-10 points)
  if (lead.phone && lead.phone.trim().length > 0) score += 10;

  // Urgency keywords (0-10 points)
  const msgLower = lead.message.toLowerCase();
  const urgencyCount = URGENCY_KEYWORDS.filter((kw) => msgLower.includes(kw)).length;
  score += Math.min(urgencyCount * 3, 10);

  // Quality keywords (0-5 points)
  const qualityCount = QUALITY_KEYWORDS.filter((kw) => msgLower.includes(kw)).length;
  score += Math.min(qualityCount * 2, 5);

  const leadScore = Math.min(Math.round(score), 100);

  // Priority
  let priority: 'LOW' | 'MEDIUM' | 'HIGH';
  if (leadScore >= 70) priority = 'HIGH';
  else if (leadScore >= 40) priority = 'MEDIUM';
  else priority = 'LOW';

  // Category
  const category = PROJECT_CATEGORIES[lead.projectType] || lead.projectType;

  // Summary
  const summary = generateSummary(lead, leadScore, priority);

  // Suggested email reply
  const suggestedEmail = generateEmail(lead, category);

  // Recommendation
  const recommendation = generateRecommendation(lead, leadScore, priority, category);

  return { leadScore, priority, category, summary, suggestedEmail, recommendation };
}

function generateSummary(lead: LeadData, score: number, priority: string): string {
  const budgetLabel = lead.budget;
  const companyStr = lead.company ? ` from ${lead.company}` : '';
  const priorityLabel = priority === 'HIGH' ? 'high-priority' : priority === 'MEDIUM' ? 'medium-priority' : 'standard';

  return `${lead.name}${companyStr} submitted a ${priorityLabel} ${lead.projectType} enquiry with a budget of ${budgetLabel}. Lead score: ${score}/100. ${
    score >= 70
      ? 'Strong indicators of project readiness and budget alignment.'
      : score >= 40
      ? 'Good potential — follow up to qualify further.'
      : 'Early-stage enquiry — nurture with relevant content.'
  }`;
}

function generateEmail(lead: LeadData, category: string): string {
  const firstName = lead.name.split(' ')[0];

  const categoryLines: Record<string, string> = {
    'Shopify': `We specialise in building high-converting Shopify stores, and based on your enquiry, I believe we can create something that truly elevates your brand and drives sales.`,
    'Website': `We create stunning, fast, and conversion-focused websites, and I think we can build something that perfectly represents your brand and achieves your goals.`,
    'SEO': `Our SEO strategies have helped businesses like yours recover rankings and drive consistent organic growth. I'd love to explore how we can help.`,
    'Marketing': `Our digital marketing team creates data-driven campaigns that deliver measurable ROI. I think we can help you achieve the results you're looking for.`,
    'Custom Software': `We build scalable, robust custom software solutions, and your project sounds like an exciting challenge our team would excel at.`,
  };

  const categoryLine =
    categoryLines[category] ||
    `We've delivered exceptional results for businesses in your sector, and I believe we can create something outstanding for you.`;

  return `Subject: Re: Your ${category} Enquiry — Let's Talk

Hi ${firstName},

Thank you for reaching out to us! I've reviewed your enquiry and I'm excited about the opportunity to work with you${lead.company ? ` and the team at ${lead.company}` : ''}.

${categoryLine}

I'd love to schedule a quick 30-minute discovery call to better understand your vision, timeline, and specific requirements. This will allow us to put together a tailored proposal that aligns with your goals and budget.

Would you be available for a call this week? You can also book directly using the link below:

[Book a Discovery Call] → https://calendly.com/leaddesk-ai

In the meantime, feel free to reply with any questions or additional details about your project.

Looking forward to speaking with you soon!

Best regards,
The LeadDesk AI Team
hello@leaddesk.ai | +44 (0) 20 1234 5678`;
}

function generateRecommendation(
  lead: LeadData,
  score: number,
  priority: string,
  category: string
): string {
  const budgetLabel = lead.budget;

  if (priority === 'HIGH') {
    return `🔥 High-priority ${category} lead with a ${budgetLabel} budget. Lead score: ${score}/100. Reach out within 24 hours with a personalised proposal. Schedule a discovery call to close quickly.`;
  } else if (priority === 'MEDIUM') {
    return `📊 Solid ${category} opportunity at ${budgetLabel}. Lead score: ${score}/100. Follow up within 48 hours. Send relevant case studies and a clear next step to qualify their timeline.`;
  } else {
    return `📋 Early-stage ${category} enquiry at ${budgetLabel}. Lead score: ${score}/100. Add to nurture sequence. Follow up within 5 business days with educational content and a starter package.`;
  }
}
