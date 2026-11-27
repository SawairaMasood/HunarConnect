import { prisma } from '../server/src/config/prisma.js';

/**
 * Seeds ONLY authentic platform taxonomy (the 12 core skill universes and starter skill terms).
 * Never creates fabricated worker profiles, fake organizations, fake jobs, fake trainings, or fake reviews.
 */
export async function seedDatabaseIfEmpty() {
  const targetCategories = [
    {
      slug: 'handicrafts',
      nameEn: 'Handicrafts',
      nameUr: 'دستکاری اور روایتی ہنر',
      description: 'Traditional Phulkari, mirror work, rilli quilting, pottery, basketry, and regional crafts.',
      iconName: 'Sparkles',
      sortOrder: 1,
    },
    {
      slug: 'tailoring-embroidery',
      nameEn: 'Tailoring & Embroidery',
      nameUr: 'درزی اور سلائی کڑھائی',
      description: 'Bespoke garment stitching, pattern cutting, school uniforms, bridal wear, and threadwork.',
      iconName: 'Scissors',
      sortOrder: 2,
    },
    {
      slug: 'agriculture',
      nameEn: 'Agriculture',
      nameUr: 'زراعت اور دیہی پیداوار',
      description: 'Drip irrigation, nursery grafting, solar tubewell support, livestock care, and soil planning.',
      iconName: 'Sprout',
      sortOrder: 3,
    },
    {
      slug: 'home-services',
      nameEn: 'Home Services',
      nameUr: 'گھریلو خدمات',
      description: 'Residential electrical setup, plumbing, solar maintenance, carpentry, and home upkeep.',
      iconName: 'Home',
      sortOrder: 4,
    },
    {
      slug: 'beauty-personal-care',
      nameEn: 'Beauty & Personal Care',
      nameUr: 'بیوٹی اور ذاتی نگہداشت',
      description: 'Mehndi artistry, bridal styling, skincare care, salon services, and home-based care.',
      iconName: 'Heart',
      sortOrder: 5,
    },
    {
      slug: 'education',
      nameEn: 'Education',
      nameUr: 'تعلیم اور تدریس',
      description: 'Primary to matriculation tutoring, Urdu/English literacy, vocational mentoring, and exam prep.',
      iconName: 'BookOpen',
      sortOrder: 6,
    },
    {
      slug: 'technology',
      nameEn: 'Technology',
      nameUr: 'ٹیکنالوجی اور سافٹ ویئر',
      description: 'Web development, IT support, mobile catalog setup, digital literacy, and technical systems.',
      iconName: 'Code2',
      sortOrder: 7,
    },
    {
      slug: 'digital-freelancing',
      nameEn: 'Digital Freelancing',
      nameUr: 'ڈیجیٹل فری لانسنگ',
      description: 'Graphic design, Urdu/English data entry, e-commerce listings, content support, and remote work.',
      iconName: 'Laptop',
      sortOrder: 8,
    },
    {
      slug: 'repair-maintenance',
      nameEn: 'Repair & Maintenance',
      nameUr: 'مرمت اور دیکھ بھال',
      description: 'Appliance servicing, sewing machine repair, solar inverters, motorcycles, and water pumps.',
      iconName: 'Wrench',
      sortOrder: 9,
    },
    {
      slug: 'food-catering',
      nameEn: 'Food & Catering',
      nameUr: 'کھانا پکانا اور کیٹرنگ',
      description: 'Home-cooked tiffin meals, community event catering, organic preserves, and artisan baking.',
      iconName: 'Utensils',
      sortOrder: 10,
    },
    {
      slug: 'construction-trades',
      nameEn: 'Construction & Trades',
      nameUr: 'تعمیرات اور کاریگری',
      description: 'Carpentry, woodwork joinery, masonry, welding, painting, and sustainable building trades.',
      iconName: 'Hammer',
      sortOrder: 11,
    },
    {
      slug: 'small-businesses',
      nameEn: 'Small Businesses',
      nameUr: 'چھوٹے اور گھریلو کاروبار',
      description: 'Home micro-enterprises, handmade goods packaging, local retail, and craft cooperatives.',
      iconName: 'Store',
      sortOrder: 12,
    },
  ];

  const existingCount = await prisma.category.count();
  if (existingCount > 0) {
    // Ensure all 12 core slugs exist cleanly without overwriting admin-added categories
    for (const cat of targetCategories) {
      await prisma.category.upsert({
        where: { slug: cat.slug },
        create: cat,
        update: {
          nameEn: cat.nameEn,
          nameUr: cat.nameUr,
          description: cat.description,
          iconName: cat.iconName,
          sortOrder: cat.sortOrder,
          isActive: true,
        },
      });
    }
    return;
  }

  console.log('[Seed] Initializing clean HunarConnect taxonomy (12 skill universes, zero fabricated records)...');

  const categoryMap: Record<string, string> = {};
  for (const cat of targetCategories) {
    const created = await prisma.category.create({ data: cat });
    categoryMap[cat.slug] = created.id;
  }

  const taxonomySkills = [
    { name: 'Phulkari & Traditional Embroidery', categorySlug: 'handicrafts' },
    { name: 'Pottery & Ceramic Craft', categorySlug: 'handicrafts' },
    { name: 'Basketry & Handloom Weaving', categorySlug: 'handicrafts' },
    { name: 'Bespoke Garment Tailoring', categorySlug: 'tailoring-embroidery' },
    { name: 'Bridal & Boutique Stitching', categorySlug: 'tailoring-embroidery' },
    { name: 'Drip Irrigation & Orchard Care', categorySlug: 'agriculture' },
    { name: 'Livestock & Dairy Support', categorySlug: 'agriculture' },
    { name: 'Residential Wiring & Solar Setup', categorySlug: 'home-services' },
    { name: 'Sanitary & Water Pump Plumbing', categorySlug: 'home-services' },
    { name: 'Bridal Mehndi & Parlor Care', categorySlug: 'beauty-personal-care' },
    { name: 'Primary & Secondary Tutoring', categorySlug: 'education' },
    { name: 'Web & Small Business Portals', categorySlug: 'technology' },
    { name: 'Graphic Design & Packaging', categorySlug: 'digital-freelancing' },
    { name: 'Urdu & English Data Entry', categorySlug: 'digital-freelancing' },
    { name: 'Appliance & Sewing Machine Repair', categorySlug: 'repair-maintenance' },
    { name: 'Home Tiffin & Community Catering', categorySlug: 'food-catering' },
    { name: 'Sheesham Wood Joinery & Masonry', categorySlug: 'construction-trades' },
    { name: 'Micro-Enterprise & Cooperative Sales', categorySlug: 'small-businesses' },
  ];

  for (const s of taxonomySkills) {
    await prisma.skill.upsert({
      where: { name: s.name },
      create: {
        name: s.name,
        categoryId: categoryMap[s.categorySlug],
      },
      update: {},
    });
  }

  console.log('[Seed] Taxonomy ready.');
}
