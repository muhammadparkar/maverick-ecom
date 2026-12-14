export type Category = "coffee" | "machines" | "spices";
export type Roast = "Light" | "Medium" | "Dark";

export type Variant = { id: string; label: string; mult: number };

export type Stock = "in" | "low" | "order";

export type Sub = "espresso" | "single-origin" | "machines" | "grinders" | "spice";

export type Product = {
  slug: string;
  sku: string;
  sub: Sub;
  stock: Stock;
  leadTime: string; // dispatch promise shown on cards and product pages
  name: string;
  category: Category;
  origin: string;
  price?: number; // GBP for the base unit; undefined = quote only
  unit: string; // "kg", "250g", "unit"
  image: string;
  imageAlt: string;
  blurb: string;
  // coffee
  roast?: Roast;
  notes?: string[];
  process?: string;
  sizes?: string[]; // which of the coffee pack sizes are offered
  // spice
  use?: string;
  blend?: string[];
  // machines
  specs?: [string, string][];
  tag?: string;
};

export const CATEGORIES: Record<Category, { name: string; short: string; image: string; line: string }> = {
  coffee: { name: "Coffee beans", short: "Coffee", image: "/img/site/bag-1.jpg", line: "Single origins and signature blends, roasted to spec in small batches in London." },
  machines: { name: "Machines", short: "Machines", image: "/img/site/machine-1.jpg", line: "Espresso machines and grinders built, calibrated and serviced in-house." },
  spices: { name: "Turkish spice", short: "Spice", image: "/img/site/spice-1.jpg", line: "Anatolian and Ottoman blends from the bazaars of Marmara to Eastern Anatolia." },
};

export const SUBS: Record<Sub, { name: string; image: string; blurb: string }> = {
  espresso: { name: "Espresso blends", image: "/img/beans-espresso-roast.jpg", blurb: "House, dark and value blends built for milk" },
  "single-origin": { name: "Single origin", image: "/img/beans-medium.jpg", blurb: "Ethiopia, Guatemala and rotating lots" },
  machines: { name: "Espresso machines", image: "/img/site/machine-1.jpg", blurb: "Two- and three-group, installed and serviced" },
  grinders: { name: "Grinders", image: "/img/beans-dark-01.jpg", blurb: "On-demand flat-burr grinding" },
  spice: { name: "Turkish spice", image: "/img/site/spice-1.jpg", blurb: "Anatolian and Ottoman blends" },
};

export const STOCK: Record<Stock, { label: string; tone: string }> = {
  in: { label: "In stock", tone: "bg-emerald-600" },
  low: { label: "Low stock", tone: "bg-amber-500" },
  order: { label: "Made to order", tone: "bg-sky-600" },
};

/** Trade price breaks. `min` is measured in the unit the product is priced in (kg, 250 g pack, machine). */
export type Tier = { min: number; off: number; label: string };
export const tiersFor = (p: Product): Tier[] =>
  p.category === "coffee"
    ? [
        { min: 0, off: 0, label: "Up to 24 kg" },
        { min: 25, off: 0.08, label: "25–99 kg" },
        { min: 100, off: 0.15, label: "100 kg and over" },
      ]
    : p.category === "spices"
      ? [
          { min: 0, off: 0, label: "1–11 packs" },
          { min: 12, off: 0.06, label: "12–47 packs" },
          { min: 48, off: 0.12, label: "48 packs and over" },
        ]
      : [
          { min: 0, off: 0, label: "1 machine" },
          { min: 2, off: 0.05, label: "2–4 machines" },
          { min: 5, off: 0.1, label: "5 and over" },
        ];

export const tierOff = (p: Product, units: number) =>
  tiersFor(p).reduce((off, t) => (units >= t.min ? t.off : off), 0);

export const COFFEE_SIZES: Variant[] = [
  { id: "1kg", label: "1 kg", mult: 1 },
  { id: "5kg", label: "5 kg", mult: 5 },
  { id: "25kg", label: "25 kg", mult: 25 },
];
export const SPICE_SIZES: Variant[] = [
  { id: "250g", label: "250 g", mult: 1 },
  { id: "case12", label: "Case of 12", mult: 12 },
];

export const variantsFor = (p: Product): Variant[] =>
  p.category === "coffee"
    ? COFFEE_SIZES.filter((s) => !p.sizes || p.sizes.includes(s.id))
    : p.category === "spices"
      ? SPICE_SIZES
      : [{ id: "unit", label: "Machine", mult: 1 }];

export const GRINDS = ["Whole bean", "Espresso", "Filter", "Cafetière", "Turkish (extra fine)"] as const;

export const products: Product[] = [
  // Coffee
  {
    slug: "maverick-house-blend",
    sku: "MT-CB-101",
    sub: "espresso",
    stock: "in",
    leadTime: "Roasted to order, dispatched in 48 h",
    name: "Maverick House Blend",
    category: "coffee",
    origin: "Brazil · Colombia",
    roast: "Medium",
    notes: ["Milk chocolate", "Hazelnut", "Brown sugar"],
    process: "Pulped natural",
    price: 100,
    unit: "kg",
    image: "/img/site/farm-2.jpg",
    imageAlt: "Medium-roasted coffee beans",
    blurb: "Our bestseller. A round, sweet espresso that carries milk well and tastes the same in the last shot of the day as the first. Minimum order 5 kg; trade pricing from 25 kg.",
    tag: "Bestseller",
  },
  {
    slug: "yirgacheffe",
    sku: "MT-CB-201",
    sub: "single-origin",
    stock: "in",
    leadTime: "Roasted to order, dispatched in 48 h",
    name: "Single Origin Yirgacheffe",
    category: "coffee",
    origin: "Ethiopia",
    roast: "Light",
    notes: ["Jasmine", "Bergamot", "Stone fruit"],
    process: "Washed",
    price: 120,
    unit: "kg",
    image: "/img/beans-medium.jpg",
    imageAlt: "Lightly roasted coffee beans, close up",
    blurb: "Grown at 1,800 to 2,200 m in Gedeo. Floral and tea-like, for filter menus and a bright guest espresso.",
  },
  {
    slug: "twilight-blend",
    sku: "MT-CB-102",
    sub: "espresso",
    stock: "in",
    leadTime: "Roasted to order, dispatched in 48 h",
    name: "Twilight Blend",
    category: "coffee",
    origin: "Sumatra · Guatemala",
    roast: "Dark",
    notes: ["Dark cocoa", "Molasses", "Cedar"],
    process: "Wet-hulled",
    price: 105,
    unit: "kg",
    image: "/img/beans-dark-01.jpg",
    imageAlt: "Dark-roasted coffee beans on a black surface",
    blurb: "Heavy and low in acidity, with the earthy depth of wet-hulled Sumatra. Built for long blacks and big milk drinks.",
  },
  {
    slug: "antigua-reserve",
    sku: "MT-CB-202",
    sub: "single-origin",
    stock: "low",
    leadTime: "Roasted to order, dispatched in 48 h",
    name: "Antigua Reserve",
    category: "coffee",
    origin: "Guatemala",
    roast: "Medium",
    notes: ["Red apple", "Caramel", "Toffee"],
    process: "Washed",
    sizes: ["1kg", "5kg"],
    price: 115,
    unit: "kg",
    image: "/img/beans-tin.jpg",
    imageAlt: "Roasted coffee beans spilling from a brass tin",
    blurb: "Volcanic-soil coffee from 1,500 to 1,700 m. Sweet and clean, equally good as espresso or filter.",
  },
  {
    slug: "sidamo-heirloom",
    sku: "MT-CB-203",
    sub: "single-origin",
    stock: "in",
    leadTime: "Roasted to order, dispatched in 48 h",
    name: "Sidamo Heirloom",
    category: "coffee",
    origin: "Ethiopia",
    roast: "Light",
    notes: ["Blueberry", "Floral", "Honey"],
    process: "Natural",
    sizes: ["1kg", "5kg"],
    price: 125,
    unit: "kg",
    image: "/img/site/bag-1.jpg",
    imageAlt: "Roasted coffee beans in an open burlap sack",
    blurb: "Heirloom varieties dried in the whole cherry. Jammy blueberry and honey; a showpiece for pour-over.",
  },
  {
    slug: "espresso-forte",
    sku: "MT-CB-103",
    sub: "espresso",
    stock: "in",
    leadTime: "Roasted to order, dispatched in 48 h",
    name: "Espresso Forte",
    category: "coffee",
    origin: "India · Brazil",
    roast: "Dark",
    notes: ["Bittersweet", "Walnut", "Treacle"],
    process: "Blend",
    price: 90,
    unit: "kg",
    image: "/img/beans-espresso-roast.jpg",
    imageAlt: "Glossy espresso-roasted coffee beans",
    blurb: "A traditional Italian-style espresso with Indian Robusta for crema and punch. Our best value for high-volume bars.",
  },
  // Machines
  {
    slug: "m-3-tower",
    sku: "MT-EM-300",
    sub: "machines",
    stock: "in",
    leadTime: "Delivered and installed in 5–10 working days",
    name: "Maverick M-3 Tower",
    category: "machines",
    origin: "Built and calibrated in London",
    price: 29450,
    unit: "unit",
    image: "/img/site/machine-1.jpg",
    imageAlt: "Espresso pouring from a portafilter",
    blurb: "Three-group, dual-boiler machine for high-volume bars. PID-controlled at 9 bar, with installation and first service by our engineers.",
    specs: [["Groups", "3 group"], ["Boiler", "Dual · 14 L + 5 L"], ["Pressure", "9 bar PID"], ["Power", "6.4 kW · 3-phase"]],
    tag: "Flagship",
  },
  {
    slug: "m-2-bar",
    sku: "MT-EM-200",
    sub: "machines",
    stock: "order",
    leadTime: "Built to order, about 4 weeks",
    name: "Maverick M-2 Bar",
    category: "machines",
    origin: "Built and calibrated in London",
    unit: "unit",
    image: "/img/espresso-faema.jpg",
    imageAlt: "Two-group espresso machine pulling a shot",
    blurb: "The two-group standard for busy cafés, with pre-infusion control and brushed steel and copper trim.",
    specs: [["Groups", "2 group"], ["Pre-infusion", "Programmable"], ["Finish", "Brushed steel, copper trim"]],
  },
  {
    slug: "mill-g1",
    sku: "MT-GR-100",
    sub: "grinders",
    stock: "low",
    leadTime: "Delivered in 3–5 working days",
    name: "Maverick Mill G1",
    category: "machines",
    origin: "Built and calibrated in London",
    unit: "unit",
    image: "/img/beans-dark-01.jpg",
    imageAlt: "Dark-roasted coffee beans",
    blurb: "On-demand flat-burr grinder with 75 mm steel burrs and a near-silent motor.",
    specs: [["Burrs", "75 mm flat, steel"], ["Dosing", "On demand"], ["Motor", "Near-silent"]],
  },
  // Spice
  {
    slug: "anatolian-sumac-blend",
    sku: "MT-SP-401",
    sub: "spice",
    stock: "in",
    leadTime: "Dispatched in 48 h",
    name: "Anatolian Sumac Blend",
    category: "spices",
    origin: "Eastern Anatolia",
    use: "Grills, salads, kebabs",
    blend: ["Sumac", "Sea salt", "Thyme", "Onion"],
    price: 44,
    unit: "250g",
    image: "/img/site/spice-1.jpg",
    imageAlt: "Bowls of ground spices seen from above",
    blurb: "Tart, lemony sumac with thyme and onion. The finishing sprinkle of Anatolian grill houses.",
  },
  {
    slug: "ottoman-spice-mix",
    sku: "MT-SP-402",
    sub: "spice",
    stock: "in",
    leadTime: "Dispatched in 48 h",
    name: "Ottoman Spice Mix",
    category: "spices",
    origin: "Marmara",
    use: "Rice, stews, lamb",
    blend: ["Cumin", "Allspice", "Cinnamon", "Black pepper", "Clove"],
    price: 37,
    unit: "250g",
    image: "/img/site/spice-2.jpg",
    imageAlt: "Tubs of whole and ground spices at a market",
    blurb: "Warm and aromatic, for pilaf, slow-cooked lamb and Ottoman-style stews.",
  },
  {
    slug: "urfa-chilli-flake",
    sku: "MT-SP-403",
    sub: "spice",
    stock: "in",
    leadTime: "Dispatched in 48 h",
    name: "Urfa Chilli Flake",
    category: "spices",
    origin: "Şanlıurfa",
    use: "Finishing, marinades",
    blend: ["Urfa biber", "Sea salt", "Olive oil"],
    price: 50,
    unit: "250g",
    image: "/img/site/spice-3.jpg",
    imageAlt: "Trays of red and orange spices with chalkboard labels",
    blurb: "Sun-cured until almost black: smoky, raisin-sweet and slow to heat.",
  },
  {
    slug: "baharat-seven-spice",
    sku: "MT-SP-404",
    sub: "spice",
    stock: "low",
    leadTime: "Dispatched in 48 h",
    name: "Baharat Seven-Spice",
    category: "spices",
    origin: "Levant",
    use: "Köfte, soups, roasts",
    blend: ["Coriander", "Cumin", "Cardamom", "Nutmeg", "Paprika"],
    price: 39,
    unit: "250g",
    image: "/img/site/spice-4.jpg",
    imageAlt: "Sacks of spices piled high at a bazaar",
    blurb: "The all-purpose seasoning of the eastern Mediterranean, for köfte, soups and roast vegetables.",
  },
];

export const getProduct = (slug: string) => products.find((p) => p.slug === slug);

// Prices are in Qatari riyal (QAR). Whole riyals show without decimals.
export const money = (n: number) => "QAR " + n.toLocaleString("en-GB", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });

export const priceFor = (p: Product, variantId: string) => {
  const v = variantsFor(p).find((x) => x.id === variantId) ?? variantsFor(p)[0];
  return Math.round((p.price ?? 0) * v.mult * 100) / 100;
};

export const defaultVariant = (p: Product) => variantsFor(p)[0].id;

export const unitLabel = (p: Product) => (p.unit === "250g" ? "250 g" : p.unit);

export const FREE_DELIVERY = 1150; // QAR

export const COMPANY = {
  address: "Unit 7, Anatolia Wharf, London E1 9SX",
  phone: "+44 20 7946 0820",
  phoneHref: "tel:+442079460820",
  email: "trade@maverick-trading.com",
  hours: "Trade desk Mon–Fri, 08:00–18:00 GMT",
};
