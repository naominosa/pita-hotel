export type Extra = { id: string; name: string; price: number };
export type Dish = { id: string; name: string; desc: string; price: number; ingredients: string[] };
export type Category = { name: string; extras: Extra[]; dishes: Dish[] };

// TODO: replace with the hotel's real menu (later this comes from the database)
export const categories: Category[] = [
  {
    name: "Breakfast",
    extras: [
      { id: "egg", name: "Extra egg", price: 1000 },
      { id: "sausage", name: "Sausage", price: 1500 },
      { id: "fruit", name: "Fresh fruit", price: 2000 },
      { id: "honey", name: "Honey", price: 500 },
    ],
    dishes: [
      { id: "b1", name: "Continental Breakfast", desc: "Pastries, fresh fruit, eggs and coffee or tea.", price: 8500, ingredients: ["Butter croissant", "Fresh fruit", "Scrambled eggs", "Fresh juice", "Coffee or tea"] },
      { id: "b2", name: "Full English", desc: "Eggs, sausage, bacon, beans, toast and grilled tomato.", price: 12000, ingredients: ["Fried eggs", "Sausage", "Bacon", "Baked beans", "Toast", "Grilled tomato"] },
      { id: "b3", name: "Akara & Pap", desc: "Crispy bean fritters with smooth, warm pap.", price: 5000, ingredients: ["Bean fritters", "Pap", "Pepper sauce"] },
      { id: "b4", name: "Pancake Stack", desc: "Fluffy pancakes with honey and fresh fruit.", price: 7000, ingredients: ["Pancakes", "Honey", "Fresh fruit", "Butter"] },
    ],
  },
  {
    name: "Mains",
    extras: [
      { id: "chicken", name: "Extra chicken", price: 3000 },
      { id: "plantain", name: "Fried plantain", price: 1500 },
      { id: "sauce", name: "Extra pepper sauce", price: 1000 },
      { id: "salad", name: "Side salad", price: 1500 },
    ],
    dishes: [
      { id: "m1", name: "Jollof Rice & Chicken", desc: "Smoky party jollof with seasoned grilled chicken.", price: 9500, ingredients: ["Smoky jollof rice", "Grilled chicken", "Fried plantain", "Coleslaw"] },
      { id: "m2", name: "Egusi & Pounded Yam", desc: "Rich melon-seed soup with assorted meat and fish.", price: 11000, ingredients: ["Egusi soup", "Pounded yam", "Assorted meat", "Fish", "Fresh vegetables"] },
      { id: "m3", name: "Grilled Fish & Plantain", desc: "Whole grilled fish, fried plantain and pepper sauce.", price: 14000, ingredients: ["Grilled fish", "Fried plantain", "Pepper sauce", "Fresh salad"] },
      { id: "m4", name: "Beef Steak & Fries", desc: "Pan-seared steak with peppercorn sauce and fries.", price: 18000, ingredients: ["Beef steak", "Peppercorn sauce", "French fries", "Grilled vegetables"] },
    ],
  },
  {
    name: "Drinks",
    extras: [
      { id: "shot", name: "Extra shot", price: 1000 },
      { id: "mint", name: "Fresh mint", price: 500 },
      { id: "ginger", name: "Ginger", price: 500 },
    ],
    dishes: [
      { id: "d1", name: "Fresh Juice", desc: "Pineapple, orange or watermelon, squeezed to order.", price: 3500, ingredients: ["Fresh fruit", "Ice", "Mint"] },
      { id: "d2", name: "Zobo", desc: "Chilled hibiscus drink with ginger and cloves.", price: 2500, ingredients: ["Hibiscus", "Ginger", "Cloves", "Pineapple"] },
      { id: "d3", name: "Cappuccino", desc: "Double espresso with silky steamed milk.", price: 3000, ingredients: ["Double espresso", "Steamed milk", "Milk foam"] },
      { id: "d4", name: "House Mocktail", desc: "A refreshing blend of fruit, mint and lime.", price: 4500, ingredients: ["Fruit juice", "Fresh mint", "Lime", "Soda"] },
    ],
  },
  {
    name: "Desserts",
    extras: [
      { id: "icecream", name: "Ice cream", price: 1500 },
      { id: "choc", name: "Chocolate sauce", price: 800 },
      { id: "berries", name: "Berries", price: 1500 },
    ],
    dishes: [
      { id: "s1", name: "New York Cheesecake", desc: "Creamy cheesecake with berry compote.", price: 5500, ingredients: ["Cream cheese", "Biscuit base", "Berry compote"] },
      { id: "s2", name: "Chocolate Fondant", desc: "Warm molten centre with vanilla ice cream.", price: 6000, ingredients: ["Dark chocolate", "Vanilla ice cream", "Berries"] },
      { id: "s3", name: "Fruit Platter", desc: "Seasonal fruits, beautifully sliced.", price: 4500, ingredients: ["Watermelon", "Pineapple", "Pawpaw", "Grapes", "Orange"] },
    ],
  },
];