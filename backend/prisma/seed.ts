import { PrismaClient, LeadStatus, LeadPriority, UserRole } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  // Create admin user
  const hashedPassword = await bcrypt.hash('Admin@123', 12);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@leaddesk.ai' },
    update: {},
    create: {
      name: 'Admin User',
      email: 'admin@leaddesk.ai',
      password: hashedPassword,
      role: UserRole.ADMIN,
    },
  });

  console.log(`✅ Admin user created: ${admin.email}`);

  // Sample leads for demo
  const sampleLeads = [
    {
      name: 'Sarah Johnson',
      email: 'sarah.johnson@example.com',
      phone: '+44 7700 900123',
      company: 'Bloom Boutique',
      budget: '£5,000–£10,000',
      projectType: 'Shopify',
      message: 'We need a complete Shopify store redesign with custom product pages, improved checkout flow, and integration with our existing inventory management system. We sell premium skincare products and want a luxury feel.',
      status: LeadStatus.CONTACTED,
      leadScore: 88,
      priority: LeadPriority.HIGH,
      category: 'Shopify',
      summary: 'High-value Shopify redesign project for a premium skincare boutique. Client has clear requirements and a healthy budget.',
      recommendation: 'High-priority Shopify enquiry with strong budget. Reach out within 24 hours with a portfolio of luxury e-commerce work.',
    },
    {
      name: 'Marcus Chen',
      email: 'marcus@techstartup.io',
      phone: '+44 7700 900456',
      company: 'TechStartup.io',
      budget: '£10,000+',
      projectType: 'Custom Software',
      message: 'Looking to build a SaaS platform for project management tailored to creative agencies. Need full-stack development, user authentication, real-time collaboration, and mobile-responsive design.',
      status: LeadStatus.QUALIFIED,
      leadScore: 95,
      priority: LeadPriority.HIGH,
      category: 'Custom Software',
      summary: 'Enterprise-level SaaS development request from a funded tech startup. High complexity, high budget — premium opportunity.',
      recommendation: 'Top-tier lead. Schedule discovery call immediately. Prepare technical scoping document and case studies.',
    },
    {
      name: 'Emma Wilson',
      email: 'emma.w@localcafe.co.uk',
      phone: '+44 7700 900789',
      company: 'The Corner Café',
      budget: '£1,000–£5,000',
      projectType: 'Website',
      message: 'Need a simple but modern website for our café. Should include menu, online booking for events, and a gallery. We want something that looks great on mobile.',
      status: LeadStatus.NEW,
      leadScore: 62,
      priority: LeadPriority.MEDIUM,
      category: 'Website',
      summary: 'Local café seeking a clean, modern website with booking functionality. Straightforward scope with clear requirements.',
      recommendation: 'Good mid-tier lead. Respond within 48 hours with a starter package proposal including maintenance plan.',
    },
    {
      name: 'David Okafor',
      email: 'david@growthagency.com',
      phone: '+44 7700 900321',
      company: 'Growth Agency Co.',
      budget: '£5,000–£10,000',
      projectType: 'SEO',
      message: 'Our agency needs a complete SEO overhaul. We have poor rankings and our website traffic has dropped 40% in the last 6 months. We need technical SEO, content strategy, and link building.',
      status: LeadStatus.NEW,
      leadScore: 75,
      priority: LeadPriority.HIGH,
      category: 'SEO',
      summary: 'Urgent SEO recovery project for a marketing agency experiencing significant traffic decline. Strong budget and clear pain point.',
      recommendation: 'High urgency SEO project. Lead has immediate need — respond within 24 hours with a diagnostic audit proposal.',
    },
    {
      name: 'Priya Sharma',
      email: 'priya@fashionforward.in',
      phone: '+44 7700 900654',
      company: 'Fashion Forward',
      budget: '£1,000–£5,000',
      projectType: 'Marketing',
      message: 'We want to run Facebook and Instagram ad campaigns for our new clothing line launch. Looking for social media management, ad creative, and monthly reporting.',
      status: LeadStatus.CONTACTED,
      leadScore: 55,
      priority: LeadPriority.MEDIUM,
      category: 'Marketing',
      summary: 'Social media marketing project for a fashion brand launching a new clothing line.',
      recommendation: 'Mid-priority marketing lead. Send proposal with ad campaign packages and creative samples within 48 hours.',
    },
    {
      name: 'James O\'Brien',
      email: 'james@obrienlaw.ie',
      phone: '+44 7700 900987',
      company: 'O\'Brien Law Associates',
      budget: '<£1,000',
      projectType: 'Website',
      message: 'Need a professional website for our law firm. Just a simple 5-page site with contact form.',
      status: LeadStatus.CLOSED,
      leadScore: 30,
      priority: LeadPriority.LOW,
      category: 'Website',
      summary: 'Small law firm seeking a basic 5-page brochure website with contact form.',
      recommendation: 'Low-budget project. Consider offering a starter template package to maximise efficiency.',
    },
    {
      name: 'Aisha Patel',
      email: 'aisha@greentech.org',
      phone: '+44 7700 900111',
      company: 'GreenTech Solutions',
      budget: '£10,000+',
      projectType: 'Custom Software',
      message: 'We\'re building a carbon footprint tracking platform for businesses. Need a web app with dashboards, data visualisation, API integrations with IoT sensors, and automated reporting.',
      status: LeadStatus.QUALIFIED,
      leadScore: 92,
      priority: LeadPriority.HIGH,
      category: 'Custom Software',
      summary: 'Complex IoT and data visualization platform for a greentech company. High technical requirements and excellent budget.',
      recommendation: 'Premium lead with strong social mission. Arrange technical discovery call. Highlight data viz and IoT capabilities.',
    },
    {
      name: 'Tom Richards',
      email: 'tom.r@retailplus.com',
      budget: '£1,000–£5,000',
      projectType: 'Shopify',
      message: 'Need to add custom functionality to our existing Shopify store. Want subscription products, loyalty points, and a custom product configurator.',
      status: LeadStatus.NEW,
      leadScore: 68,
      priority: LeadPriority.MEDIUM,
      category: 'Shopify',
      summary: 'Shopify enhancement project requiring subscription, loyalty, and configurator features.',
      recommendation: 'Solid Shopify development lead. Prepare an itemised feature quote within 48 hours.',
    },
  ];

  for (const lead of sampleLeads) {
    await prisma.lead.create({ data: lead });
  }

  console.log(`✅ ${sampleLeads.length} sample leads created`);
  console.log('');
  console.log('🎉 Seed complete!');
  console.log('');
  console.log('Admin Credentials:');
  console.log('  Email:    admin@leaddesk.ai');
  console.log('  Password: Admin@123');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
