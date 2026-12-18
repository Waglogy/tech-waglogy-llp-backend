/**
 * Fill in thin project case studies and fix spelling in existing ones.
 *
 * Facts come from each client's live website and the screenshots already stored
 * on the project. Nothing here is an estimated business result.
 *
 * Uses updateOne (not save) so slugs, and therefore public URLs, never change.
 * Backs up every project to ../db-backups before writing.
 *
 * Usage:
 *   node src/scripts/seedProjectDetails.js --dry
 *   node src/scripts/seedProjectDetails.js
 */
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const mongoose = require('mongoose');
const connectDB = require('../config/database');
const Project = require('../models/Project');

const DRY_RUN = process.argv.includes('--dry');

const UPDATES = {
  'mud-beaverssikkim': {
    title: 'Mud Beaver Sikkim',
    tag: 'Sustainable Construction',
    description:
      'A website for Mud Beaver Sikkim, an earth-based construction enterprise on the Jorthang-Namchi road. It explains their building methods and collects detailed project enquiries online.',
    client: 'Mud Beaver Sikkim',
    year: '2026',
    services: ['Website Design', 'Website Development', 'UI/UX Design'],
    liveUrl: 'https://mudbeaversikkim.in/',
    overview:
      'Mud Beaver Sikkim is a socio-sustainable construction enterprise that researches, develops and promotes earth-based building technologies. Their work covers sustainability consulting, traditional and vernacular design, permaculture and sustainable interiors.\n\nWaglogy designed and developed their website. It introduces the enterprise and its team, explains each service, and gives people planning a home, homestay, farmhouse or resort a clear way to start the conversation.',
    challenge:
      'Earth building is unfamiliar to many people planning a home. The website had to explain rammed earth, cob and traditional Sikkimese construction in plain terms.\n\nA useful estimate also needs more than a name and phone number. The team needs to know about the land, the built-up area, the budget and the type of building.',
    solution:
      'We built the site around real examples of earthen, Bhutia and Lepcha traditional houses, with separate pages for services, the team, internships and the blog. A friendly beaver character guides visitors through it.\n\nThe main feature is a four-step "Plan your project" form. It asks for site details, category, built-up area, budget and services required, and lets people attach drawings, site photos and reference images. A shorter appointment form is there for quick questions.',
    results: [
      { metric: '4', label: 'Step project planning form' },
      { metric: '4', label: 'Services explained' },
      { metric: '3', label: 'Types of files clients can attach' }
    ],
    techStack: ['Next.js', 'React', 'Bootstrap']
  },

  'jewel-himalayan-heights': {
    tag: 'Hotel Website',
    description:
      'A hotel website for Jewel Himalayan Heights in Gangtok, with room pages, tour itineraries, an availability enquiry and an admin panel the hotel uses to update its own content.',
    services: ['Website Design', 'Full-Stack Development', 'Admin Panel', 'Database Integration', 'AWS Deployment'],
    overview:
      'Jewel Himalayan Heights is a boutique hotel in Gangtok, about 700 metres from MG Marg. Its rooms face the mountains and open onto private balconies overlooking Paljor Stadium.\n\nWaglogy designed and developed the hotel\'s website, covering rooms, amenities, the Asiatic Restaurant & Bar, nearby attractions and tour packages, along with an admin panel for managing the content.',
    challenge:
      'Guests choosing a hotel in Gangtok want to know what the room and view are like, how far MG Marg is, and what they can do from there. The site had to answer those questions quickly and lead to an enquiry.\n\nRoom details, photos, menus and packages also change through the year, so the hotel needed to update them without a developer.',
    solution:
      'We gave each room type its own page and put a check-in, check-out and guests enquiry at the top of the homepage. A nearby attractions section lists approximate distances from the hotel, and nine tour itineraries cover Gangtok, Lachung, Pelling, North Sikkim and Darjeeling.\n\nBehind the site is an admin panel where the hotel can edit its homepage, rooms, pricing, amenities, restaurant, attractions, tour packages and contact details.',
    results: [
      { metric: '9', label: 'Tour itineraries published' },
      { metric: '2', label: 'Room types with their own page' },
      { metric: '1', label: 'Admin panel to manage the content' }
    ]
  },

  'jewel-kongchen': {
    tag: 'Hotel Website',
    description:
      'A website for Jewel Kongchen Retreat & Spa in Lachung, North Sikkim, with room pages, spa and dining sections, a local travel guide and WhatsApp enquiries.',
    client: 'Jewel Kongchen Retreat & Spa',
    timeline: '2 Weeks',
    overview:
      'Jewel Kongchen Retreat & Spa is a boutique hotel in Singring, Lachung, in North Sikkim. It offers centrally heated rooms, an on-site spa and the Asiatic Grill restaurant.\n\nWaglogy designed and developed the hotel\'s website to present the property and help guests plan a stay in a remote mountain village.',
    challenge:
      'A trip to Lachung takes more planning than a city break. Guests ask about permits, the road journey, the cold, hot water and phone network before they ask about the room.\n\nThe website had to answer those practical questions while still showing the comfort of the hotel.',
    solution:
      'We built separate pages for the three room types, dining, the spa, amenities and guest reviews. The explore page lists 13 nearby places with their distance from the hotel, including Yumthang Valley and Zero Point.\n\nA questions section covers heating, permits, how to reach the property, the best season and check-in times. Guests can check availability by date or message the hotel on WhatsApp. The site runs on Next.js with a Node.js backend and PostgreSQL, deployed on AWS.',
    results: [
      { metric: '3', label: 'Room types with their own page' },
      { metric: '13', label: 'Nearby places listed with distances' },
      { metric: '10', label: 'Guest questions answered' }
    ]
  },

  // Spelling and formatting, plus counts taken from the live site
  'bespoke-sikkim': {
    results: [
      { metric: '4', label: 'Regions of Sikkim with their own page' },
      { metric: '4', label: 'Signature experiences published' },
      { metric: '8', label: 'Guest reviews with their own page' }
    ],
    client: 'Mr. Sunil Gurung',
    services: ['Web Development', 'CMS', 'UI/UX Design', 'Backend Development'],
    techStack: ['Next.js', 'PostgreSQL', 'Node.js']
  },
  // Spelling and formatting only
  'himato-ai-powered-travel-planner-for-sikkim': {
    services: ['Web Development', 'UI/UX Design', 'AI Integration', 'Monitoring'],
    techStack: ['Next.js', 'Tailwind CSS', 'Google API', 'Node.js', 'MongoDB'],
    'testimonial.author': 'Tashi Thendup Lepcha'
  },
  alphabytes: {
    tag: 'Training Institute',
    services: ['Web Development', 'UI/UX Design'],
    description: (p) => p.description.replace('jourey', 'journey'),
    'testimonial.quote': (p) => p.testimonial.quote.replace(/^"|"$/g, '')
  },
  'dh-enterprise': { 'testimonial.role': 'MD, DH Enterprise' },
  'maple-leaf-tours-travels': { 'testimonial.role': 'Owner, Maple Leaf Tours & Travels' }
};

const run = async () => {
  await connectDB();
  const before = await Project.collection.find({}).toArray();

  if (!DRY_RUN) {
    const dir = path.resolve(__dirname, '../../../db-backups');
    fs.mkdirSync(dir, { recursive: true });
    const file = path.join(dir, `projects-${new Date().toISOString().replace(/[:.]/g, '-')}.json`);
    fs.writeFileSync(file, mongoose.mongo.BSON.EJSON.stringify(before, null, 2));
    console.log(`Backup: ${file}`);
  }

  for (const [slug, fields] of Object.entries(UPDATES)) {
    const doc = before.find((p) => p.slug === slug);
    if (!doc) throw new Error(`Project not found: ${slug}`);

    const $set = Object.fromEntries(
      Object.entries(fields).map(([k, v]) => [k, typeof v === 'function' ? v(doc) : v])
    );
    // Stored alt text that still carries the old title
    if ($set.title && $set.title !== doc.title) {
      for (const key of ['imageAlt', 'heroImageAlt']) {
        if (doc[key]?.includes(doc.title)) $set[key] = doc[key].replaceAll(doc.title, $set.title);
      }
    }
    // Validate the whole set before touching the database
    const error = new Project({ ...doc, ...$set }).validateSync(Object.keys($set).filter((k) => !k.includes('.')));
    if (error) throw error;

    console.log(`${DRY_RUN ? '[dry] ' : ''}${slug}: ${Object.keys($set).join(', ')}`);
    if (!DRY_RUN) {
      const res = await Project.updateOne({ _id: doc._id, slug }, { $set }, { runValidators: true });
      if (res.matchedCount !== 1) throw new Error(`Update did not match: ${slug}`);
    }
  }
};

run()
  .catch((err) => {
    console.error(`Failed: ${err.message}`);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
