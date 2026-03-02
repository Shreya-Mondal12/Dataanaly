/**
 * src/data/hierarchyData.js
 * Static hierarchy data + jitter helper for simulated live updates.
 */

export const RAW_DATA = {
  name: "All Products",
  children: [
    {
      name: "Electronics",
      children: [
        {
          name: "Smartphones", value: 420000,
          children: [
            { name: "Budget",    value: 120000 },
            { name: "Mid-range", value: 180000 },
            { name: "Flagship",  value: 120000 },
          ],
        },
        {
          name: "Laptops", value: 380000,
          children: [
            { name: "Gaming",    value: 140000 },
            { name: "Business",  value: 130000 },
            { name: "Ultrabook", value: 110000 },
          ],
        },
        {
          name: "Accessories", value: 190000,
          children: [
            { name: "Headphones", value: 75000 },
            { name: "Chargers",   value: 55000 },
            { name: "Cases",      value: 60000 },
          ],
        },
      ],
    },
    {
      name: "Clothing",
      children: [
        {
          name: "Men's Wear", value: 310000,
          children: [
            { name: "Formal",     value: 120000 },
            { name: "Casual",     value: 110000 },
            { name: "Sportswear", value: 80000  },
          ],
        },
        {
          name: "Women's Wear", value: 360000,
          children: [
            { name: "Dresses",    value: 140000 },
            { name: "Tops",       value: 120000 },
            { name: "Activewear", value: 100000 },
          ],
        },
        {
          name: "Kids", value: 180000,
          children: [
            { name: "Infant",  value: 70000  },
            { name: "Toddler", value: 110000 },
          ],
        },
      ],
    },
    {
      name: "Home & Garden",
      children: [
        {
          name: "Furniture", value: 290000,
          children: [
            { name: "Living Room", value: 110000 },
            { name: "Bedroom",     value: 100000 },
            { name: "Office",      value: 80000  },
          ],
        },
        {
          name: "Kitchen", value: 240000,
          children: [
            { name: "Cookware",   value: 90000  },
            { name: "Appliances", value: 100000 },
            { name: "Utensils",   value: 50000  },
          ],
        },
        {
          name: "Garden", value: 160000,
          children: [
            { name: "Tools",  value: 70000 },
            { name: "Plants", value: 90000 },
          ],
        },
      ],
    },
    {
      name: "Sports",
      children: [
        {
          name: "Fitness", value: 270000,
          children: [
            { name: "Weights", value: 100000 },
            { name: "Cardio",  value: 110000 },
            { name: "Yoga",    value: 60000  },
          ],
        },
        {
          name: "Outdoor", value: 220000,
          children: [
            { name: "Hiking",  value: 90000  },
            { name: "Cycling", value: 130000 },
          ],
        },
      ],
    },
  ],
}

/**
 * Deep-clone + randomise leaf values by ±20%.
 * Simulates a live data refresh.
 */
export function jitterData(node) {
  const clone = { name: node.name }
  if (node.children?.length) {
    clone.children = node.children.map(jitterData)
  } else {
    const base  = node.value ?? 0
    const delta = base * 0.2
    clone.value = Math.round(base - delta + Math.random() * delta * 2)
  }
  return clone
}