export type MenuItem = {
  id: number;
  name: string;
  burmese: string;
  category: string;
  description: string;
  price: number;
  emoji: string;
  prep: string;
  spice: 0 | 1 | 2 | 3;
  popular?: boolean;
  available?: boolean;
};

export const categories = [
  "All",
  "Tea & Drinks",
  "Noodles",
  "Rice & Salads",
  "Paratha & Snacks",
  "Other Foods",
];

export const menuItems: MenuItem[] = [
  { id: 1, name: "Burmese Milk Tea", burmese: "လက်ဖက်ရည်", category: "Tea & Drinks", description: "Strong black tea, silky milk and gentle sweetness.", price: 45, emoji: "☕", prep: "5 min", spice: 0, popular: true, available: true },
  { id: 2, name: "Mohinga", burmese: "မုန့်ဟင်းခါး", category: "Noodles", description: "Rice noodles in fragrant fish broth with crisp toppings.", price: 85, emoji: "🍜", prep: "12 min", spice: 1, popular: true, available: true },
  { id: 3, name: "Coconut Noodles", burmese: "အုန်းနို့ခေါက်ဆွဲ", category: "Noodles", description: "Creamy coconut chicken broth with soft noodles.", price: 95, emoji: "🥥", prep: "14 min", spice: 0, popular: true, available: true },
  { id: 4, name: "Shwe Taung Noodles", burmese: "ရွှေတောင်ခေါက်ဆွဲ", category: "Noodles", description: "Rich regional noodle bowl with fragrant spices.", price: 95, emoji: "🍜", prep: "14 min", spice: 1, available: true },
  { id: 5, name: "Nan Gyi Thoke", burmese: "နန်းကြီးသုပ်", category: "Noodles", description: "Thick rice noodles, chicken curry and chickpea flour.", price: 90, emoji: "🥢", prep: "12 min", spice: 1, popular: true, available: true },
  { id: 6, name: "Mont Di Thoke", burmese: "မုန့်တီသုပ်", category: "Noodles", description: "Bright rice noodle salad with herbs and crunch.", price: 85, emoji: "🥢", prep: "10 min", spice: 1, available: true },
  { id: 7, name: "Noodle Salad", burmese: "ခေါက်ဆွဲသုပ်", category: "Noodles", description: "Springy noodles, vegetables and tangy dressing.", price: 80, emoji: "🥗", prep: "10 min", spice: 1, available: true },
  { id: 8, name: "Sichat Noodles", burmese: "ဆီချက်ခေါက်ဆွဲ", category: "Noodles", description: "Garlic oil noodles with a savory crisp finish.", price: 80, emoji: "🍜", prep: "10 min", spice: 0, available: true },
  { id: 9, name: "Shan Noodles", burmese: "ရှမ်းခေါက်ဆွဲ", category: "Noodles", description: "Shan-style rice noodles with tomato and aromatics.", price: 90, emoji: "🍜", prep: "13 min", spice: 1, popular: true, available: true },
  { id: 10, name: "Fried Noodles", burmese: "ခေါက်ဆွဲကြော်", category: "Noodles", description: "Wok-tossed noodles, vegetables and house seasoning.", price: 90, emoji: "🍝", prep: "15 min", spice: 0, available: true },
  { id: 11, name: "Rice Salad", burmese: "ထမင်းသုပ်", category: "Rice & Salads", description: "Seasoned rice, herbs, vegetables and crunchy toppings.", price: 75, emoji: "🍚", prep: "9 min", spice: 1, available: true },
  { id: 12, name: "Tea Leaf Rice", burmese: "လက်ဖက်ထမင်း", category: "Rice & Salads", description: "Fragrant rice with pickled tea leaves and garnishes.", price: 85, emoji: "🍚", prep: "10 min", spice: 0, available: true },
  { id: 13, name: "Tea Leaf Salad", burmese: "လက်ဖက်သုပ်", category: "Rice & Salads", description: "Pickled tea leaves, cabbage, tomato and roasted nuts.", price: 80, emoji: "🥗", prep: "8 min", spice: 1, popular: true, available: true },
  { id: 14, name: "Egg Salad", burmese: "ကြက်ဥသုပ်", category: "Rice & Salads", description: "Eggs, crisp vegetables and a bright house dressing.", price: 65, emoji: "🥚", prep: "7 min", spice: 0, available: true },
  { id: 15, name: "Tomato Salad", burmese: "ခရမ်းချဉ်သီးသုပ်", category: "Rice & Salads", description: "Juicy tomatoes, shallots, herbs and nutty dressing.", price: 70, emoji: "🍅", prep: "7 min", spice: 1, available: true },
  { id: 16, name: "Chicken Salad", burmese: "ကြက်သားသုပ်", category: "Rice & Salads", description: "Tender chicken, fresh herbs and vegetables.", price: 95, emoji: "🥗", prep: "10 min", spice: 1, available: true },
  { id: 17, name: "Paratha", burmese: "ပလာတာ", category: "Paratha & Snacks", description: "Flaky golden flatbread served hot from the griddle.", price: 35, emoji: "🫓", prep: "8 min", spice: 0, popular: true, available: true },
  { id: 18, name: "Bean Paratha", burmese: "ပဲပလာတာ", category: "Paratha & Snacks", description: "Crisp paratha with a warm savory bean filling.", price: 50, emoji: "🫘", prep: "9 min", spice: 0, available: true },
  { id: 19, name: "Egg Paratha", burmese: "ကြက်ဥပလာတာ", category: "Paratha & Snacks", description: "Griddle-crisp paratha folded around seasoned egg.", price: 55, emoji: "🍳", prep: "9 min", spice: 0, available: true },
  { id: 20, name: "Banana Paratha", burmese: "ငှက်ပျောပလာတာ", category: "Paratha & Snacks", description: "Sweet banana inside layers of crisp paratha.", price: 55, emoji: "🍌", prep: "9 min", spice: 0, available: true },
  { id: 21, name: "Puri", burmese: "ပူရီ", category: "Paratha & Snacks", description: "Light puffed bread fried until beautifully golden.", price: 40, emoji: "🫓", prep: "8 min", spice: 0, available: true },
  { id: 22, name: "Chapati", burmese: "ချာပါတီ", category: "Paratha & Snacks", description: "Soft warm flatbread for scooping up every bite.", price: 35, emoji: "🫓", prep: "8 min", spice: 0, available: true },
  { id: 23, name: "Mala Shan Kaw", burmese: "မာလာရှမ်းကော", category: "Other Foods", description: "Bold numbing-spicy stir-fry with mixed ingredients.", price: 159, emoji: "🌶️", prep: "18 min", spice: 3, available: true },
  { id: 24, name: "Mala Curry", burmese: "မာလာဟင်း", category: "Other Foods", description: "Warming mala curry with deep spice and aroma.", price: 149, emoji: "🥘", prep: "18 min", spice: 3, available: false },
];

export const formatBaht = (value: number) => `฿${value.toLocaleString("en-US")}`;
