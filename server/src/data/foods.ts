import type { FoodItem } from '../types.js';

export const FOOD_DB_VERSION = 'RW-FCT-2026.2';
export const FOOD_DB_LAST_REVIEWED = '2026-11-15';

export const INITIAL_RWANDAN_FOODS: FoodItem[] = [
  // A. CEREALS & STAPLES
  {
    id: 'rice_boiled', nameEn: 'Boiled White Rice', nameRw: 'Umuceri utetse', scientific: 'Oryza sativa',
    category: 'staples', prep: 'Boiled', state: 'cooked', servingGrams: 150,
    householdEn: '1 heaped cup cooked rice', householdRw: "Igikombe 1 cy'umuceri utetse",
    kcal: 130, carbs: 28.2, protein: 2.7, fat: 0.3, satFat: 0.1, fibre: 0.4, sugars: 0.1,
    sodium: 2, potassium: 35, calcium: 10, iron: 0.2, zinc: 0.5, vitamins: 'B1, B3',
    costTier: 'low', priceRwfPerKg: 1400, allergens: [], tags: ['vegan', 'vegetarian', 'gluten_free', 'quick'],
    mealSlots: ['lunch', 'dinner'], gi: 'high', dashFriendly: true, source: 'FAO/INFOODS East Africa', verified: true
  },
  {
    id: 'brown_rice_boiled', nameEn: 'Boiled Brown Rice', nameRw: "Umuceri w'ikigina utetse", scientific: 'Oryza sativa',
    category: 'staples', prep: 'Boiled', state: 'cooked', servingGrams: 150,
    householdEn: '1 cup cooked brown rice', householdRw: "Igikombe 1 cy'umuceri w'ikigina",
    kcal: 123, carbs: 25.6, protein: 2.7, fat: 1.0, satFat: 0.2, fibre: 1.8, sugars: 0.2,
    sodium: 4, potassium: 86, calcium: 10, iron: 0.6, zinc: 0.7, vitamins: 'B1, B3, B6, Magnesium',
    costTier: 'moderate', priceRwfPerKg: 2200, allergens: [], tags: ['vegan', 'vegetarian', 'gluten_free', 'whole_grain', 'diabetes_friendly'],
    mealSlots: ['lunch', 'dinner'], gi: 'medium', dashFriendly: true, source: 'USDA / FAO', verified: true
  },
  {
    id: 'sweet_potato_boiled', nameEn: 'Boiled Sweet Potato (Orange/Yellow)', nameRw: 'Ibijumba bitetse', scientific: 'Ipomoea batatas',
    category: 'staples', prep: 'Boiled', state: 'cooked', servingGrams: 180,
    householdEn: '1 medium sweet potato', householdRw: 'Ikijumba 1 cyo hagati',
    kcal: 86, carbs: 20.1, protein: 1.6, fat: 0.1, satFat: 0, fibre: 3.0, sugars: 4.2,
    sodium: 27, potassium: 337, calcium: 30, iron: 0.7, zinc: 0.3, vitamins: 'Vitamin A, Vit C',
    costTier: 'very_limited', priceRwfPerKg: 550, allergens: [], tags: ['vegan', 'vegetarian', 'gluten_free', 'diabetes_friendly', 'maternal_friendly', 'rwandan_core'],
    mealSlots: ['breakfast', 'lunch', 'dinner'], gi: 'low', dashFriendly: true, source: 'FAO/INFOODS & Rwanda RAB', verified: true
  },
  {
    id: 'irish_potato_boiled', nameEn: 'Boiled Irish Potatoes', nameRw: 'Ibirayi bitetse', scientific: 'Solanum tuberosum',
    category: 'staples', prep: 'Boiled', state: 'cooked', servingGrams: 180,
    householdEn: '2 medium boiled potatoes', householdRw: 'Ibirayi 2 byo hagati bitetse',
    kcal: 87, carbs: 20.1, protein: 1.9, fat: 0.1, satFat: 0, fibre: 1.8, sugars: 0.9,
    sodium: 5, potassium: 379, calcium: 8, iron: 0.3, zinc: 0.3, vitamins: 'Vitamin C, B6',
    costTier: 'very_limited', priceRwfPerKg: 600, allergens: [], tags: ['vegan', 'vegetarian', 'gluten_free', 'rwandan_core'],
    mealSlots: ['lunch', 'dinner'], gi: 'medium', dashFriendly: true, source: 'FAO/INFOODS East Africa', verified: true
  },
  {
    id: 'cooking_banana_boiled', nameEn: 'Steamed Cooking Bananas (Matoke)', nameRw: 'Ibitoki bitetse', scientific: 'Musa acuminata',
    category: 'staples', prep: 'Steamed/Boiled', state: 'cooked', servingGrams: 180,
    householdEn: '1.5 medium ladles cooked matoke', householdRw: 'Ibitoki 2 byo hagati bitetse',
    kcal: 116, carbs: 31.1, protein: 0.8, fat: 0.2, satFat: 0.1, fibre: 2.3, sugars: 1.5,
    sodium: 5, potassium: 465, calcium: 4, iron: 0.6, zinc: 0.2, vitamins: 'B6, Vit C, Potassium',
    costTier: 'low', priceRwfPerKg: 700, allergens: [], tags: ['vegan', 'vegetarian', 'gluten_free', 'rwandan_core', 'diabetes_friendly'],
    mealSlots: ['lunch', 'dinner'], gi: 'low', dashFriendly: true, source: 'FAO/INFOODS East Africa', verified: true
  },
  {
    id: 'ubugari_maize', nameEn: 'Maize Ubugari (Stiff Cornmeal Porridge)', nameRw: "Ubugari bw'ikigori (Kawunga)", scientific: 'Zea mays',
    category: 'staples', prep: 'Cooked stiff porridge', state: 'cooked', servingGrams: 160,
    householdEn: '1 fist-sized portion of Ubugari', householdRw: "Ikibumbe 1 cy'ubugari bw'ikigori",
    kcal: 122, carbs: 26.8, protein: 2.5, fat: 0.5, satFat: 0.1, fibre: 2.0, sugars: 0.3,
    sodium: 3, potassium: 70, calcium: 5, iron: 1.1, zinc: 0.6, vitamins: 'B1, B3, Folate',
    costTier: 'very_limited', priceRwfPerKg: 950, allergens: [], tags: ['vegan', 'vegetarian', 'gluten_free', 'rwandan_core', 'quick'],
    mealSlots: ['lunch', 'dinner'], gi: 'medium', dashFriendly: true, source: 'Rwanda MOH / East Africa FCT', verified: true
  },
  {
    id: 'ubugari_cassava', nameEn: 'Cassava Ubugari', nameRw: "Ubugari bw'imyumbati", scientific: 'Manihot esculenta',
    category: 'staples', prep: 'Cooked stiff porridge', state: 'cooked', servingGrams: 150,
    householdEn: '1 medium piece of Cassava Ubugari', householdRw: "Ikibumbe 1 cy'ubugari bw'imyumbati",
    kcal: 145, carbs: 35.1, protein: 0.8, fat: 0.2, satFat: 0.1, fibre: 1.5, sugars: 0.9,
    sodium: 6, potassium: 190, calcium: 18, iron: 0.5, zinc: 0.3, vitamins: 'Vitamin C (trace)',
    costTier: 'very_limited', priceRwfPerKg: 900, allergens: [], tags: ['vegan', 'vegetarian', 'gluten_free', 'rwandan_core'],
    mealSlots: ['lunch', 'dinner'], gi: 'high', dashFriendly: true, source: 'FAO/INFOODS East Africa', verified: true
  },
  {
    id: 'sorghum_porridge', nameEn: 'Sorghum Porridge (Unsweetened Igikoma)', nameRw: "Igikoma cy'amasaka (kitagira isukari)", scientific: 'Sorghum bicolor',
    category: 'staples', prep: 'Boiled porridge', state: 'cooked', servingGrams: 300,
    householdEn: '1 large mug (300 ml) of Igikoma', householdRw: "Agakombe kanini 1 k'igikoma cy'amasaka",
    kcal: 68, carbs: 14.4, protein: 2.1, fat: 0.6, satFat: 0.1, fibre: 1.6, sugars: 0.4,
    sodium: 4, potassium: 75, calcium: 12, iron: 1.4, zinc: 0.5, vitamins: 'Iron, B1, B3',
    costTier: 'very_limited', priceRwfPerKg: 1100, allergens: [], tags: ['vegan', 'vegetarian', 'gluten_free', 'whole_grain', 'diabetes_friendly', 'rwandan_core', 'quick'],
    mealSlots: ['breakfast', 'morning_snack', 'afternoon_snack'], gi: 'low', dashFriendly: true, source: 'Rwanda MOH / FAO', verified: true
  },
  {
    id: 'millet_porridge', nameEn: 'Finger Millet Porridge (Uburo)', nameRw: "Igikoma cy'uburo", scientific: 'Eleusine coracana',
    category: 'staples', prep: 'Boiled porridge', state: 'cooked', servingGrams: 300,
    householdEn: '1 large mug (300 ml) millet porridge', householdRw: "Agakombe kanini 1 k'igikoma cy'uburo",
    kcal: 72, carbs: 14.8, protein: 1.9, fat: 0.4, satFat: 0.1, fibre: 2.1, sugars: 0.3,
    sodium: 4, potassium: 95, calcium: 68, iron: 1.6, zinc: 0.6, vitamins: 'Calcium, Iron, B-complex',
    costTier: 'low', priceRwfPerKg: 1500, allergens: [], tags: ['vegan', 'vegetarian', 'gluten_free', 'whole_grain', 'diabetes_friendly', 'maternal_friendly', 'rwandan_core'],
    mealSlots: ['breakfast', 'afternoon_snack'], gi: 'low', dashFriendly: true, source: 'FAO/INFOODS East Africa', verified: true
  },
  {
    id: 'boiled_maize_cob', nameEn: 'Boiled Green Maize', nameRw: 'Ibigori bitetse (Imisogoro)', scientific: 'Zea mays',
    category: 'staples', prep: 'Boiled', state: 'cooked', servingGrams: 150,
    householdEn: '1 medium boiled maize cob', householdRw: 'Ikigori 1 gitetse',
    kcal: 96, carbs: 21.0, protein: 3.4, fat: 1.5, satFat: 0.2, fibre: 2.4, sugars: 4.5,
    sodium: 1, potassium: 218, calcium: 3, iron: 0.5, zinc: 0.6, vitamins: 'B1, Folate, Lutein',
    costTier: 'very_limited', priceRwfPerKg: 600, allergens: [], tags: ['vegan', 'vegetarian', 'gluten_free', 'whole_grain', 'diabetes_friendly', 'rwandan_core'],
    mealSlots: ['breakfast', 'afternoon_snack'], gi: 'low', dashFriendly: true, source: 'FAO/INFOODS East Africa', verified: true
  },
  {
    id: 'whole_wheat_bread', nameEn: 'Wholemeal Bread', nameRw: "Umugati w'ingano zuzuye", scientific: 'Triticum aestivum',
    category: 'staples', prep: 'Baked', state: 'cooked', servingGrams: 70,
    householdEn: '2 slices wholemeal bread', householdRw: "Ibisate 2 by'umugati w'ingano",
    kcal: 247, carbs: 41.3, protein: 12.5, fat: 3.4, satFat: 0.7, fibre: 6.8, sugars: 4.3,
    sodium: 400, potassium: 248, calcium: 107, iron: 2.5, zinc: 1.8, vitamins: 'B1, B3, Folate',
    costTier: 'moderate', priceRwfPerKg: 2800, allergens: ['wheat'], tags: ['vegan', 'vegetarian', 'whole_grain', 'quick'],
    mealSlots: ['breakfast'], gi: 'medium', dashFriendly: false, source: 'USDA FoodData', verified: true
  },

  // B. LEGUMES
  {
    id: 'ibishyimbo_cooked', nameEn: 'Boiled Rwandan Red Beans (Ibishyimbo)', nameRw: 'Ibishyimbo bitetse', scientific: 'Phaseolus vulgaris',
    category: 'legumes', prep: 'Boiled', state: 'cooked', servingGrams: 140,
    householdEn: '1 cup (1.5 ladles) cooked beans', householdRw: "Igikombe 1 cy'ibishyimbo bitetse",
    kcal: 127, carbs: 22.8, protein: 8.7, fat: 0.5, satFat: 0.1, fibre: 6.4, sugars: 0.3,
    sodium: 2, potassium: 403, calcium: 35, iron: 2.9, zinc: 1.1, vitamins: 'Folate, Iron, B1',
    costTier: 'very_limited', priceRwfPerKg: 1200, allergens: [], tags: ['vegan', 'vegetarian', 'gluten_free', 'diabetes_friendly', 'maternal_friendly', 'high_protein', 'rwandan_core'],
    mealSlots: ['lunch', 'dinner'], gi: 'low', dashFriendly: true, source: 'HarvestPlus Rwanda (High-Iron Beans)', verified: true
  },
  {
    id: 'soybeans_boiled', nameEn: 'Boiled Soybeans', nameRw: 'Soya itetse', scientific: 'Glycine max',
    category: 'legumes', prep: 'Boiled', state: 'cooked', servingGrams: 120,
    householdEn: '3/4 cup cooked soybeans', householdRw: "3/4 by'igikombe cya soya itetse",
    kcal: 173, carbs: 9.9, protein: 16.6, fat: 9.0, satFat: 1.3, fibre: 6.0, sugars: 3.0,
    sodium: 1, potassium: 515, calcium: 102, iron: 5.1, zinc: 1.2, vitamins: 'Folate, Iron, Calcium',
    costTier: 'low', priceRwfPerKg: 1500, allergens: ['soy'], tags: ['vegan', 'vegetarian', 'gluten_free', 'diabetes_friendly', 'high_protein', 'maternal_friendly'],
    mealSlots: ['lunch', 'dinner'], gi: 'low', dashFriendly: true, source: 'FAO/INFOODS East Africa', verified: true
  },
  {
    id: 'peas_cooked', nameEn: 'Stewed Peas (Amashaza)', nameRw: 'Amashaza atetse', scientific: 'Pisum sativum',
    category: 'legumes', prep: 'Boiled/Stewed', state: 'cooked', servingGrams: 140,
    householdEn: '1 cup cooked peas', householdRw: "Igikombe 1 cy'amashaza atetse",
    kcal: 118, carbs: 21.1, protein: 8.3, fat: 0.4, satFat: 0.1, fibre: 8.3, sugars: 2.9,
    sodium: 3, potassium: 362, calcium: 24, iron: 1.5, zinc: 1.0, vitamins: 'Folate, Vit C, K',
    costTier: 'low', priceRwfPerKg: 1400, allergens: [], tags: ['vegan', 'vegetarian', 'gluten_free', 'diabetes_friendly', 'high_protein', 'rwandan_core'],
    mealSlots: ['lunch', 'dinner'], gi: 'low', dashFriendly: true, source: 'FAO/INFOODS East Africa', verified: true
  },
  {
    id: 'lentils_cooked', nameEn: 'Boiled Lentils', nameRw: 'Inkori / Lantiye zitetse', scientific: 'Lens culinaris',
    category: 'legumes', prep: 'Boiled', state: 'cooked', servingGrams: 140,
    householdEn: '1 cup cooked lentils', householdRw: 'Igikombe 1 cya lantiye zitetse',
    kcal: 116, carbs: 20.1, protein: 9.0, fat: 0.4, satFat: 0.1, fibre: 7.9, sugars: 1.8,
    sodium: 2, potassium: 369, calcium: 19, iron: 3.3, zinc: 1.3, vitamins: 'Folate, Iron, B6',
    costTier: 'moderate', priceRwfPerKg: 2600, allergens: [], tags: ['vegan', 'vegetarian', 'gluten_free', 'diabetes_friendly', 'high_protein', 'maternal_friendly'],
    mealSlots: ['lunch', 'dinner'], gi: 'low', dashFriendly: true, source: 'USDA FoodData', verified: true
  },
  {
    id: 'groundnuts_roasted', nameEn: 'Roasted Groundnuts (Unsalted)', nameRw: 'Ubunyobwa bukaranze (butagira umunyu)', scientific: 'Arachis hypogaea',
    category: 'legumes', prep: 'Dry-roasted', state: 'cooked', servingGrams: 30,
    householdEn: '1 small handful (30 g) groundnuts', householdRw: "Urushyi ruto 1 rw'ubunyobwa",
    kcal: 585, carbs: 21.5, protein: 23.7, fat: 49.7, satFat: 7.7, fibre: 8.0, sugars: 4.2,
    sodium: 6, potassium: 658, calcium: 54, iron: 2.3, zinc: 3.3, vitamins: 'Vitamin E, Niacin, Folate',
    costTier: 'low', priceRwfPerKg: 2400, allergens: ['peanuts'], tags: ['vegan', 'vegetarian', 'gluten_free', 'diabetes_friendly', 'quick', 'rwandan_core'],
    mealSlots: ['morning_snack', 'afternoon_snack', 'evening_snack'], gi: 'low', dashFriendly: true, source: 'FAO/INFOODS East Africa', verified: true
  },

  // C. FRUITS
  {
    id: 'avocado_fresh', nameEn: 'Fresh Rwandan Avocado', nameRw: 'Avoka nshya', scientific: 'Persea americana',
    category: 'fruits', prep: 'Raw', state: 'raw', servingGrams: 60,
    householdEn: '1/3 medium avocado (4 slices)', householdRw: 'Igice cya 1/3 cya avoka yo hagati',
    kcal: 160, carbs: 8.5, protein: 2.0, fat: 14.7, satFat: 2.1, fibre: 6.7, sugars: 0.7,
    sodium: 7, potassium: 485, calcium: 12, iron: 0.6, zinc: 0.6, vitamins: 'Vitamin E, K, Folate, MUFA',
    costTier: 'very_limited', priceRwfPerKg: 800, allergens: [], tags: ['vegan', 'vegetarian', 'gluten_free', 'diabetes_friendly', 'heart_healthy', 'maternal_friendly', 'quick', 'rwandan_core'],
    mealSlots: ['breakfast', 'lunch', 'dinner', 'afternoon_snack'], gi: 'low', dashFriendly: true, source: 'FAO/INFOODS East Africa', verified: true
  },
  {
    id: 'banana_sweet', nameEn: 'Ripe Sweet Banana (Umuneke)', nameRw: 'Umuneke', scientific: 'Musa sapientum',
    category: 'fruits', prep: 'Raw', state: 'raw', servingGrams: 100,
    householdEn: '1 medium banana', householdRw: 'Umuneke 1 wo hagati',
    kcal: 89, carbs: 22.8, protein: 1.1, fat: 0.3, satFat: 0.1, fibre: 2.6, sugars: 12.2,
    sodium: 1, potassium: 358, calcium: 5, iron: 0.3, zinc: 0.2, vitamins: 'B6, Vit C, Potassium',
    costTier: 'very_limited', priceRwfPerKg: 700, allergens: [], tags: ['vegan', 'vegetarian', 'gluten_free', 'quick', 'rwandan_core'],
    mealSlots: ['breakfast', 'morning_snack', 'afternoon_snack'], gi: 'medium', dashFriendly: true, source: 'FAO/INFOODS East Africa', verified: true
  },
  {
    id: 'tree_tomato', nameEn: 'Tree Tomato (Ikinyomoro)', nameRw: 'Ikinyomoro', scientific: 'Solanum betaceum',
    category: 'fruits', prep: 'Raw', state: 'raw', servingGrams: 120,
    householdEn: '2 medium tree tomatoes', householdRw: 'Ibinyomoro 2 byo hagati',
    kcal: 31, carbs: 6.8, protein: 1.8, fat: 0.4, satFat: 0.1, fibre: 3.3, sugars: 4.5,
    sodium: 1, potassium: 321, calcium: 11, iron: 0.6, zinc: 0.2, vitamins: 'Vitamin C, Vitamin A',
    costTier: 'low', priceRwfPerKg: 1500, allergens: [], tags: ['vegan', 'vegetarian', 'gluten_free', 'diabetes_friendly', 'quick', 'rwandan_core'],
    mealSlots: ['breakfast', 'morning_snack', 'afternoon_snack'], gi: 'low', dashFriendly: true, source: 'FAO/INFOODS East Africa', verified: true
  },
  {
    id: 'papaya_fresh', nameEn: 'Fresh Papaya (Ipapayi)', nameRw: 'Ipapayi rishya', scientific: 'Carica papaya',
    category: 'fruits', prep: 'Raw', state: 'raw', servingGrams: 150,
    householdEn: '1 cup cubed papaya', householdRw: "Igikombe 1 cy'ipapayi rikasemo uduce",
    kcal: 43, carbs: 10.8, protein: 0.5, fat: 0.3, satFat: 0.1, fibre: 1.7, sugars: 7.8,
    sodium: 8, potassium: 182, calcium: 20, iron: 0.3, zinc: 0.1, vitamins: 'Vitamin C, A, Folate',
    costTier: 'low', priceRwfPerKg: 1000, allergens: [], tags: ['vegan', 'vegetarian', 'gluten_free', 'diabetes_friendly', 'quick', 'rwandan_core'],
    mealSlots: ['breakfast', 'morning_snack', 'afternoon_snack'], gi: 'low', dashFriendly: true, source: 'FAO/INFOODS East Africa', verified: true
  },
  {
    id: 'orange_fresh', nameEn: 'Fresh Orange (Icunga)', nameRw: 'Icunga rishya', scientific: 'Citrus sinensis',
    category: 'fruits', prep: 'Raw', state: 'raw', servingGrams: 130,
    householdEn: '1 medium orange', householdRw: 'Icunga 1 ryo hagati',
    kcal: 47, carbs: 11.8, protein: 0.9, fat: 0.1, satFat: 0, fibre: 2.4, sugars: 9.4,
    sodium: 0, potassium: 181, calcium: 40, iron: 0.1, zinc: 0.1, vitamins: 'Vitamin C, Folate',
    costTier: 'low', priceRwfPerKg: 1400, allergens: [], tags: ['vegan', 'vegetarian', 'gluten_free', 'diabetes_friendly', 'maternal_friendly', 'quick'],
    mealSlots: ['morning_snack', 'afternoon_snack'], gi: 'low', dashFriendly: true, source: 'USDA / FAO', verified: true
  },
  {
    id: 'passion_fruit', nameEn: 'Passion Fruit (Maracuja)', nameRw: 'Marakuja', scientific: 'Passiflora edulis',
    category: 'fruits', prep: 'Raw', state: 'raw', servingGrams: 100,
    householdEn: '3 medium passion fruits', householdRw: 'Marakuja 3 zo hagati',
    kcal: 97, carbs: 23.4, protein: 2.2, fat: 0.7, satFat: 0.1, fibre: 10.4, sugars: 11.2,
    sodium: 28, potassium: 348, calcium: 12, iron: 1.6, zinc: 0.1, vitamins: 'Vitamin C, A, High Fibre',
    costTier: 'low', priceRwfPerKg: 1600, allergens: [], tags: ['vegan', 'vegetarian', 'gluten_free', 'diabetes_friendly', 'quick', 'rwandan_core'],
    mealSlots: ['morning_snack', 'afternoon_snack'], gi: 'low', dashFriendly: true, source: 'FAO/INFOODS East Africa', verified: true
  },
  {
    id: 'guava_fresh', nameEn: 'Fresh Guava (Ipera)', nameRw: 'Ipera rishya', scientific: 'Psidium guajava',
    category: 'fruits', prep: 'Raw', state: 'raw', servingGrams: 110,
    householdEn: '2 small guavas', householdRw: 'Amapera 2 mato',
    kcal: 68, carbs: 14.3, protein: 2.6, fat: 1.0, satFat: 0.3, fibre: 5.4, sugars: 8.9,
    sodium: 2, potassium: 417, calcium: 18, iron: 0.3, zinc: 0.2, vitamins: 'Very High Vitamin C, Fibre',
    costTier: 'very_limited', priceRwfPerKg: 900, allergens: [], tags: ['vegan', 'vegetarian', 'gluten_free', 'diabetes_friendly', 'quick', 'rwandan_core'],
    mealSlots: ['morning_snack', 'afternoon_snack'], gi: 'low', dashFriendly: true, source: 'FAO/INFOODS East Africa', verified: true
  },

  // D. VEGETABLES
  {
    id: 'dodo_cooked', nameEn: 'Steamed Amaranth Leaves (Dodo)', nameRw: 'Imboga za Dodo zitetse', scientific: 'Amaranthus cruentus',
    category: 'vegetables', prep: 'Steamed', state: 'cooked', servingGrams: 150,
    householdEn: '1.5 ladles cooked Dodo', householdRw: "Indosho 1.5 y'imboga za Dodo",
    kcal: 34, carbs: 4.1, protein: 2.9, fat: 0.8, satFat: 0.1, fibre: 2.5, sugars: 0.6,
    sodium: 21, potassium: 540, calcium: 209, iron: 3.1, zinc: 0.8, vitamins: 'Vit A, C, Folate, Iron, Calcium',
    costTier: 'very_limited', priceRwfPerKg: 500, allergens: [], tags: ['vegan', 'vegetarian', 'gluten_free', 'diabetes_friendly', 'maternal_friendly', 'heart_healthy', 'rwandan_core', 'quick'],
    mealSlots: ['lunch', 'dinner'], gi: 'low', dashFriendly: true, source: 'FAO/INFOODS & Rwanda MOH', verified: true
  },
  {
    id: 'isombe_traditional', nameEn: 'Isombe (Pounded Cassava Leaves Stew)', nameRw: 'Isombe itetse', scientific: 'Manihot esculenta (leaves)',
    category: 'traditional', prep: 'Boiled & stewed', state: 'cooked', servingGrams: 160,
    householdEn: '1.5 ladles of Isombe', householdRw: "Indosho 1.5 y'isombe",
    kcal: 88, carbs: 8.2, protein: 4.8, fat: 4.4, satFat: 0.8, fibre: 3.9, sugars: 1.2,
    sodium: 45, potassium: 310, calcium: 145, iron: 2.8, zinc: 0.9, vitamins: 'Vit A, C, Folate, Iron',
    costTier: 'very_limited', priceRwfPerKg: 800, allergens: [], tags: ['vegan', 'vegetarian', 'gluten_free', 'diabetes_friendly', 'maternal_friendly', 'rwandan_core'],
    mealSlots: ['lunch', 'dinner'], gi: 'low', dashFriendly: true, source: 'Rwanda MOH Composite Recipe', verified: true
  },
  {
    id: 'cabbage_cooked', nameEn: 'Lightly Sautéed Cabbage & Carrots', nameRw: 'Amashu na karoti bitetse', scientific: 'Brassica oleracea',
    category: 'vegetables', prep: 'Steamed/Lightly sautéed', state: 'cooked', servingGrams: 150,
    householdEn: '1.5 cups cooked cabbage & carrots', householdRw: "Igikombe 1.5 cy'amashu na karoti",
    kcal: 38, carbs: 6.4, protein: 1.3, fat: 1.1, satFat: 0.1, fibre: 2.3, sugars: 3.1,
    sodium: 18, potassium: 210, calcium: 42, iron: 0.4, zinc: 0.2, vitamins: 'Vitamin C, K, A',
    costTier: 'very_limited', priceRwfPerKg: 450, allergens: [], tags: ['vegan', 'vegetarian', 'gluten_free', 'diabetes_friendly', 'heart_healthy', 'quick', 'rwandan_core'],
    mealSlots: ['lunch', 'dinner'], gi: 'low', dashFriendly: true, source: 'FAO/INFOODS East Africa', verified: true
  },
  {
    id: 'spinach_cooked', nameEn: 'Steamed Spinach (Epinari)', nameRw: 'Epinari zitetse', scientific: 'Spinacia oleracea',
    category: 'vegetables', prep: 'Steamed', state: 'cooked', servingGrams: 150,
    householdEn: '1.5 ladles cooked spinach', householdRw: "Indosho 1.5 y'epinari",
    kcal: 28, carbs: 3.8, protein: 3.0, fat: 0.4, satFat: 0.1, fibre: 2.4, sugars: 0.4,
    sodium: 70, potassium: 466, calcium: 136, iron: 3.6, zinc: 0.8, vitamins: 'Folate, Iron, Vit K, A, C',
    costTier: 'low', priceRwfPerKg: 800, allergens: [], tags: ['vegan', 'vegetarian', 'gluten_free', 'diabetes_friendly', 'maternal_friendly', 'quick'],
    mealSlots: ['lunch', 'dinner'], gi: 'low', dashFriendly: true, source: 'USDA / FAO', verified: true
  },
  {
    id: 'pumpkin_leaves', nameEn: 'Stewed Pumpkin Leaves (Ibisusa)', nameRw: 'Ibisusa bitetse', scientific: 'Cucurbita maxima',
    category: 'vegetables', prep: 'Stewed', state: 'cooked', servingGrams: 150,
    householdEn: '1.5 ladles cooked pumpkin leaves', householdRw: "Indosho 1.5 y'ibisusa",
    kcal: 32, carbs: 4.5, protein: 2.7, fat: 0.6, satFat: 0.1, fibre: 2.7, sugars: 0.9,
    sodium: 15, potassium: 430, calcium: 120, iron: 2.4, zinc: 0.5, vitamins: 'Vit A, C, Folate, Iron',
    costTier: 'very_limited', priceRwfPerKg: 500, allergens: [], tags: ['vegan', 'vegetarian', 'gluten_free', 'diabetes_friendly', 'maternal_friendly', 'rwandan_core'],
    mealSlots: ['lunch', 'dinner'], gi: 'low', dashFriendly: true, source: 'FAO/INFOODS East Africa', verified: true
  },
  {
    id: 'eggplant_stew', nameEn: 'Stewed African Eggplant & Tomatoes (Intoryi)', nameRw: "Intoryi n'inyanya bitetse", scientific: 'Solanum aethiopicum',
    category: 'vegetables', prep: 'Stewed', state: 'cooked', servingGrams: 150,
    householdEn: '1 cup stewed Intoryi & tomatoes', householdRw: "Igikombe 1 cy'intoryi n'inyanya",
    kcal: 42, carbs: 7.4, protein: 1.4, fat: 1.2, satFat: 0.2, fibre: 3.1, sugars: 3.5,
    sodium: 12, potassium: 240, calcium: 22, iron: 0.5, zinc: 0.2, vitamins: 'Vit C, Lycopene, Fibre',
    costTier: 'very_limited', priceRwfPerKg: 700, allergens: [], tags: ['vegan', 'vegetarian', 'gluten_free', 'diabetes_friendly', 'heart_healthy', 'rwandan_core'],
    mealSlots: ['lunch', 'dinner'], gi: 'low', dashFriendly: true, source: 'FAO/INFOODS East Africa', verified: true
  },

  // E. ANIMAL-SOURCE FOODS
  {
    id: 'boiled_eggs', nameEn: 'Boiled Eggs (Amagi)', nameRw: 'Amagi atetse mu mazi', scientific: 'Gallus gallus',
    category: 'animal', prep: 'Boiled', state: 'cooked', servingGrams: 100,
    householdEn: '2 medium boiled eggs', householdRw: 'Amagi 2 atetse',
    kcal: 155, carbs: 1.1, protein: 12.6, fat: 10.6, satFat: 3.3, fibre: 0, sugars: 1.1,
    sodium: 124, potassium: 126, calcium: 50, iron: 1.2, zinc: 1.1, vitamins: 'B12, D, Choline, A',
    costTier: 'low', priceRwfPerKg: 3000, allergens: ['eggs'], tags: ['vegetarian', 'gluten_free', 'diabetes_friendly', 'high_protein', 'maternal_friendly', 'quick', 'rwandan_core'],
    mealSlots: ['breakfast', 'lunch', 'dinner'], gi: 'low', dashFriendly: true, source: 'USDA / FAO', verified: true
  },
  {
    id: 'tilapia_grilled', nameEn: 'Grilled or Stewed Tilapia Fish (Ifi)', nameRw: 'Ifi ya Tilapia yokeje cyangwa itetse', scientific: 'Oreochromis niloticus',
    category: 'animal', prep: 'Grilled/Stewed', state: 'cooked', servingGrams: 130,
    householdEn: '1 palm-sized tilapia fillet', householdRw: "Igice 1 cy'ifi ya Tilapia",
    kcal: 128, carbs: 0, protein: 26.2, fat: 2.7, satFat: 0.9, fibre: 0, sugars: 0,
    sodium: 56, potassium: 380, calcium: 14, iron: 0.7, zinc: 0.4, vitamins: 'B12, D, Selenium, Omega-3',
    costTier: 'moderate', priceRwfPerKg: 5500, allergens: ['fish'], tags: ['gluten_free', 'diabetes_friendly', 'heart_healthy', 'high_protein', 'maternal_friendly', 'rwandan_core'],
    mealSlots: ['lunch', 'dinner'], gi: 'low', dashFriendly: true, source: 'FAO/INFOODS East Africa', verified: true
  },
  {
    id: 'indagara_stewed', nameEn: 'Small Dried Lake Fish Stew (Indagara / Sambaza)', nameRw: 'Indagara / Isambaza zitetse', scientific: 'Limnothrissa miodon',
    category: 'animal', prep: 'Stewed with tomato & onion', state: 'cooked', servingGrams: 60,
    householdEn: '4 heaped tablespoons cooked Indagara', householdRw: "Ibiyiko 4 byuzuye by'indagara zitetse",
    kcal: 192, carbs: 2.4, protein: 32.5, fat: 5.8, satFat: 1.6, fibre: 0.4, sugars: 1.0,
    sodium: 185, potassium: 420, calcium: 580, iron: 3.4, zinc: 2.9, vitamins: 'Very High Calcium, Iron, Zinc, Omega-3',
    costTier: 'very_limited', priceRwfPerKg: 3500, allergens: ['fish'], tags: ['gluten_free', 'diabetes_friendly', 'heart_healthy', 'high_protein', 'maternal_friendly', 'rwandan_core', 'quick'],
    mealSlots: ['lunch', 'dinner'], gi: 'low', dashFriendly: true, source: 'Lake Kivu / East Africa FCT', verified: true
  },
  {
    id: 'chicken_stewed', nameEn: 'Skinless Stewed Chicken (Inkoko)', nameRw: "Inyama y'inkoko itetse", scientific: 'Gallus gallus domesticus',
    category: 'animal', prep: 'Stewed/Grilled', state: 'cooked', servingGrams: 120,
    householdEn: '1 palm-sized piece chicken', householdRw: "Igice 1 cy'inyama y'inkoko",
    kcal: 165, carbs: 0, protein: 31.0, fat: 3.6, satFat: 1.0, fibre: 0, sugars: 0,
    sodium: 74, potassium: 256, calcium: 15, iron: 1.0, zinc: 1.0, vitamins: 'B3, B6, B12',
    costTier: 'moderate', priceRwfPerKg: 5000, allergens: [], tags: ['gluten_free', 'diabetes_friendly', 'heart_healthy', 'high_protein', 'maternal_friendly'],
    mealSlots: ['lunch', 'dinner'], gi: 'low', dashFriendly: true, source: 'USDA FoodData', verified: true
  },
  {
    id: 'goat_meat_grilled', nameEn: 'Lean Grilled Goat Meat (Brochette)', nameRw: "Inyama y'ihene yokeje (Brochette)", scientific: 'Capra hircus',
    category: 'animal', prep: 'Grilled', state: 'cooked', servingGrams: 100,
    householdEn: '1 lean goat brochette skewer', householdRw: "Borosheti 1 y'inyama y'ihene",
    kcal: 143, carbs: 0, protein: 27.1, fat: 3.0, satFat: 0.9, fibre: 0, sugars: 0,
    sodium: 86, potassium: 405, calcium: 17, iron: 3.7, zinc: 5.3, vitamins: 'High Iron, Zinc, B12',
    costTier: 'flexible', priceRwfPerKg: 6000, allergens: [], tags: ['gluten_free', 'diabetes_friendly', 'heart_healthy', 'high_protein', 'rwandan_core'],
    mealSlots: ['lunch', 'dinner'], gi: 'low', dashFriendly: true, source: 'USDA / FAO', verified: true
  },
  {
    id: 'ikivuguto_milk', nameEn: 'Plain Fermented Milk (Ikivuguto)', nameRw: "Ikivuguto (cy'umwimerere)", scientific: 'Bos taurus (fermented)',
    category: 'animal', prep: 'Fermented', state: 'raw', servingGrams: 200,
    householdEn: '1 cup (200 ml) plain Ikivuguto', householdRw: "Agakombe 1 k'ikivuguto (200 ml)",
    kcal: 64, carbs: 4.8, protein: 3.4, fat: 3.5, satFat: 2.1, fibre: 0, sugars: 4.6,
    sodium: 46, potassium: 150, calcium: 121, iron: 0.1, zinc: 0.5, vitamins: 'Calcium, B12, Probiotics',
    costTier: 'low', priceRwfPerKg: 1000, allergens: ['milk'], tags: ['vegetarian', 'gluten_free', 'diabetes_friendly', 'maternal_friendly', 'quick', 'rwandan_core'],
    mealSlots: ['breakfast', 'morning_snack', 'afternoon_snack', 'evening_snack'], gi: 'low', dashFriendly: true, source: 'Rwanda MOH / East Africa FCT', verified: true
  },
  {
    id: 'plain_yoghurt', nameEn: 'Plain Unsweetened Yoghurt', nameRw: 'Yawurute itagira isukari', scientific: 'Fermented milk',
    category: 'animal', prep: 'Fermented', state: 'raw', servingGrams: 150,
    householdEn: '1 small cup (150 g) plain yoghurt', householdRw: 'Agakombe gato 1 ka yawurute',
    kcal: 61, carbs: 4.7, protein: 3.5, fat: 3.2, satFat: 2.0, fibre: 0, sugars: 4.7,
    sodium: 46, potassium: 155, calcium: 121, iron: 0.1, zinc: 0.6, vitamins: 'Calcium, B12, Probiotics',
    costTier: 'moderate', priceRwfPerKg: 2600, allergens: ['milk'], tags: ['vegetarian', 'gluten_free', 'diabetes_friendly', 'maternal_friendly', 'quick'],
    mealSlots: ['breakfast', 'morning_snack', 'afternoon_snack', 'evening_snack'], gi: 'low', dashFriendly: true, source: 'USDA FoodData', verified: true
  },

  // F. FATS & TRADITIONAL
  {
    id: 'groundnut_paste', nameEn: 'Natural Groundnut Paste (Ubunyobwa busye)', nameRw: "Isosi y'ubunyobwa", scientific: 'Arachis hypogaea',
    category: 'fats', prep: 'Ground roasted', state: 'cooked', servingGrams: 15,
    householdEn: '1 tablespoon groundnut paste', householdRw: "Ikiyiko 1 cy'ubunyobwa busye",
    kcal: 588, carbs: 20.0, protein: 25.1, fat: 50.4, satFat: 8.2, fibre: 6.0, sugars: 4.0,
    sodium: 17, potassium: 649, calcium: 49, iron: 1.9, zinc: 2.9, vitamins: 'Vitamin E, Niacin',
    costTier: 'low', priceRwfPerKg: 3000, allergens: ['peanuts'], tags: ['vegan', 'vegetarian', 'gluten_free', 'diabetes_friendly', 'quick', 'rwandan_core'],
    mealSlots: ['breakfast', 'lunch', 'dinner'], gi: 'low', dashFriendly: true, source: 'FAO/INFOODS East Africa', verified: true
  },
  {
    id: 'igisafuriya_chicken', nameEn: 'Igisafuriya (Rwandan Matoke, Chicken & Greens)', nameRw: "Igisafuriya (Ibitoki, inkoko n'imboga)", scientific: 'Composite Rwandan Dish',
    category: 'traditional', prep: 'One-pot simmered', state: 'cooked', servingGrams: 320,
    householdEn: '1 medium plate (2 ladles) Igisafuriya', householdRw: "Isahani yo hagati y'igisafuriya",
    kcal: 118, carbs: 14.5, protein: 8.8, fat: 2.8, satFat: 0.6, fibre: 2.6, sugars: 2.1,
    sodium: 135, potassium: 360, calcium: 34, iron: 1.2, zinc: 0.9, vitamins: 'Vit A, B6, C',
    costTier: 'moderate', priceRwfPerKg: 2600, allergens: [], tags: ['gluten_free', 'diabetes_friendly', 'rwandan_core'],
    mealSlots: ['lunch', 'dinner'], gi: 'low', dashFriendly: true,
    recipeBreakdown: '45% Matoke, 25% Skinless Chicken, 20% Spinach/Tomato/Onion, 10% Broth',
    source: 'Elwell Hub Dietitian Recipe Calculation', verified: true
  },
  {
    id: 'unsweetened_tea', nameEn: 'Rwandan Black/Ginger Tea (Unsweetened)', nameRw: "Icyayi cy'u Rwanda (kitagira isukari)", scientific: 'Camellia sinensis',
    category: 'traditional', prep: 'Brewed', state: 'cooked', servingGrams: 250,
    householdEn: '1 mug (250 ml) unsweetened tea', householdRw: "Agakombe 1 k'icyayi kitagira isukari",
    kcal: 2, carbs: 0.4, protein: 0, fat: 0, satFat: 0, fibre: 0, sugars: 0,
    sodium: 3, potassium: 37, calcium: 0, iron: 0, zinc: 0, vitamins: 'Polyphenols',
    costTier: 'very_limited', priceRwfPerKg: 400, allergens: [], tags: ['vegan', 'vegetarian', 'gluten_free', 'diabetes_friendly', 'quick', 'rwandan_core'],
    mealSlots: ['breakfast', 'afternoon_snack'], gi: 'low', dashFriendly: true, source: 'USDA FoodData', verified: true
  }
];

export const EDUCATION_CONTENT = {
  articles: [
    {
      id: 'edu_carbs', category: 'Macronutrients', icon: '🌾', color: 'gold',
      source: 'WHO & Rwanda MOH Dietary Guidelines', version: 'v1.4', reviewedDate: '2026-10-12', reviewer: 'Jean-Paul Habimana, RD',
      titleEn: 'Understanding Carbohydrates in Rwandan Staples',
      titleRw: 'Gusobanukirwa Ibitera Imbaraga mu Biribwa byo mu Rwanda',
      summaryEn: 'Learn how sweet potatoes (ibijumba), beans (ibishyimbo), and sorghum (amasaka) release steady energy compared to refined sugars.',
      summaryRw: "Menya uburyo ibijumba, ibishyimbo n'amasaka bitanga imbaraga zirambye kurusha isukari yoroshye.",
      bodyEn: 'Carbohydrates are your body\'s main source of energy. In Rwanda, staples like ibijumba, ibitoki, amasaka, and ibishyimbo provide fibre that slows sugar absorption. Pair starchy staples with Dodo or Isombe and protein to stay full longer and keep blood sugar balanced.',
      bodyRw: "Ibitera imbaraga ni byo soko nyamukuru y'imbaraga mu mubiri. Ibiribwa nk'ibijumba, ibitoki, amasaka n'ibishyimbo bikungahaye kuri fibure ituma isukari itazamuka vuba mu maraso."
    },
    {
      id: 'edu_diabetes', category: 'Diabetes Care', icon: '🩸', color: 'emerald',
      source: 'WHO / IDF / Rwanda Biomedical Centre (RBC)', version: 'v2.0', reviewedDate: '2026-11-01', reviewer: 'Dr. Claudine Uwase, Clinical Nutritionist',
      titleEn: 'Blood Glucose-Conscious Eating with Local Foods',
      titleRw: "Imirire Iringaniza Isukari mu Maraso ukoresheje Ibiribwa by'Iwacu",
      summaryEn: 'Structure your plate: half leafy greens, one quarter beans/fish/eggs, one quarter measured staple portions.',
      summaryRw: "Tegura isahani ikwiye: igice cy'imboga, igice cya kane cy'ibishyimbo/ifi/amagi, n'igice cya kane cy'ibitera imbaraga bipimye.",
      bodyEn: 'Choose high-fibre staples (ibijumba, brown rice, unsweetened sorghum igikoma, ibishyimbo), avoid sugary sodas, distribute carbohydrates evenly across meals, and never adjust insulin or metformin without your doctor.',
      bodyRw: "Hitamo ibiribwa birimo fibure nyinshi (ibijumba, ibishyimbo, igikoma cy'amasaka kitagira isukari), irinde ibinyobwa birimo isukari, kandi ntuzigere uhindura imiti utabiganiriyeho na muganga."
    },
    {
      id: 'edu_htn', category: 'Heart & Blood Pressure', icon: '❤️', color: 'coral',
      source: 'WHO DASH Framework & RBC NCD Division', version: 'v1.6', reviewedDate: '2026-10-28', reviewer: 'Jean-Paul Habimana, RD',
      titleEn: 'Lowering Sodium & Supporting Healthy Blood Pressure',
      titleRw: "Kugabanya Umunyu no Kubungabunga Umuvuduko w'Amaraso",
      summaryEn: 'Replace excess table salt and stock cubes with ginger, garlic, onions, and potassium-rich greens.',
      summaryRw: "Gabanya umunyu mwinshi n'ibirungo birimo umunyu, ukoreshe tangawizi, tungurusumu, ibitunguru n'imboga rwatsi.",
      bodyEn: 'Aim for under 5 g (~1 level tsp) of salt per day from all sources. Natural potassium from avocado, dodo, beans, and sweet potatoes supports healthy blood pressure unless restricted for kidney disease.',
      bodyRw: "Gerageza kudarenza garama 5 z'umunyu ku munsi. Avoka, dodo, ibishyimbo n'ibijumba bifasha kugabanya umuvuduko w'amaraso (keretse igihe muganga yakubujije kubera impyiko)."
    },
    {
      id: 'edu_maternal', category: 'Maternal Nutrition', icon: '🤰', color: 'plum',
      source: 'WHO Antenatal Care & Rwanda MOH', version: 'v1.8', reviewedDate: '2026-11-05', reviewer: 'Dr. Claudine Uwase, Clinical Nutritionist',
      titleEn: 'Nourishing Pregnancy & Breastfeeding in Rwanda',
      titleRw: "Imirire Myiza ku Mugore Utwite n'Uwonsa mu Rwanda",
      summaryEn: 'Iron, Folate, Calcium, and Iodine from high-iron beans, indagara, dodo, eggs, and safe food preparation.',
      summaryRw: "Ubutare, Folate, Kalisiyumu na Iyode biboneka mu bishyimbo, indagara, dodo n'amagi.",
      bodyEn: 'Pregnancy is never a time for ordinary weight-loss dieting. Combine iron-rich Rwandan beans and spinach with Vitamin C foods (orange, ikinyomoro, papaya) and drink tea at least 1 hour away from iron-rich meals.',
      bodyRw: "Igihe umugore atwite si igihe cyo gukora diyete igabanya ibiro. Vanga ibishyimbo n'imbuto zifite Vitamini C (icunga, ikinyomoro) kandi unywe icyayi hashize isaha nyuma yo kurya."
    },
    {
      id: 'edu_budget', category: 'Affordable Eating', icon: '🧺', color: 'teal',
      source: 'FAO & Elwell Hub Community Nutrition', version: 'v1.3', reviewedDate: '2026-10-19', reviewer: 'Jean-Paul Habimana, RD',
      titleEn: 'Nutrient-Dense Eating on a Limited Budget',
      titleRw: 'Kurya Neza ku Bushobozi Buciriritse',
      summaryEn: 'Ibishyimbo, indagara, dodo, avocado, and sweet potatoes deliver top nutrition at everyday Rwandan market prices.',
      summaryRw: "Ibishyimbo, indagara, dodo, avoka n'ibijumba bitanga intungamubiri z'ibanze ku giciro gito.",
      bodyEn: 'Healthy eating does not require expensive imported foods. High-iron Rwandan beans, indagara (rich in calcium and omega-3), dodo, avocado, and sweet potatoes are among the most nutrient-dense affordable foods anywhere.',
      bodyRw: "Kurya neza ntibisaba ibiribwa bihenze biva hanze. Ibishyimbo, indagara, dodo, avoka n'ibijumba biri mu biribwa byiza cyane kandi bihendutse."
    },
    {
      id: 'edu_portion', category: 'Portion Control', icon: '🍽️', color: 'emerald',
      source: 'Elwell Hub Dietetics Protocol', version: 'v1.5', reviewedDate: '2026-11-10', reviewer: 'Dr. Claudine Uwase, Clinical Nutritionist',
      titleEn: 'Mastering Household Portions Without a Scale',
      titleRw: "Gupima Ingano y'Ibiryo Ukoresheje Ibikoresho byo mu Rugo",
      summaryEn: 'Translate grams into everyday measures: cups, ladles (indosho), palm-sized proteins, and fist-sized ubugari.',
      summaryRw: "Hindura amagarama mu bipimo byoroshye: igikombe, indosho, ikiganza cy'ifi n'ikibumbe cy'ubugari.",
      bodyEn: 'Use 1 fist (~150–160 g) for ubugari or rice, 1 palm (~120 g) for tilapia or chicken, 1 cupped handful (~140 g) for cooked beans, 2 open handfuls (~150 g) for leafy greens, and 1 thumb (~15 g) for groundnut paste.',
      bodyRw: "Koresha igipfunsi kimwe (~150–160 g) ku bugari cyangwa umuceri, ikiganza (~120 g) ku ifi cyangwa inkoko, igikombe (~140 g) ku bishyimbo, n'indosho 1.5 ku mboga rwatsi."
    }
  ],
  quiz: [
    {
      qEn: 'Which combination best improves iron absorption from Rwandan beans (ibishyimbo)?',
      qRw: 'Ni ikihe cyegeranyo gifasha umubiri kwinjiza neza ubutare (iron) buva mu bishyimbo?',
      optionsEn: ['Drinking black tea during the meal', 'Pairing with Vitamin C foods like orange or ikinyomoro', 'Adding extra table salt', 'Skipping vegetables'],
      optionsRw: ['Kunywa icyayi mu gihe uri kurya', "Kubivanga n'imbuto zifite Vitamini C nk'icunga cyangwa ikinyomoro", 'Kongeramo umunyu mwinshi', 'Kureka imboga'],
      correct: 1
    },
    {
      qEn: 'What is the safe approach to weight management during pregnancy?',
      qRw: 'Ni ubuhe buryo bwizewe bwo gucunga ibiro ku mugore utwite?',
      optionsEn: ['Follow an aggressive weight-loss diet', 'Skip dinner twice a week', 'Follow pregnancy-specific nutrition targets, never ordinary weight-loss diets', 'Only eat fruit'],
      optionsRw: ['Gukora diyete igabanya ibiro cyane', 'Kureka ifunguro rya nijoro', "Gukurikiza gahunda y'imirire y'ababyeyi batwite, nta diyete yo kugabanya ibiro", 'Kurya imbuto gusa'],
      correct: 2
    },
    {
      qEn: 'Which affordable Rwandan food is exceptionally rich in both Calcium and Omega-3 fats?',
      qRw: 'Ni ikihe kiribwa gihendutse mu Rwanda gikungahaye cyane kuri Kalisiyumu na Omega-3?',
      optionsEn: ['White sugar', 'Indagara (Small dried lake fish)', 'Refined white bread', 'Sweetened soda'],
      optionsRw: ['Isukari yera', 'Indagara / Isambaza', 'Umugati wera', 'Fanta irimo isukari'],
      correct: 1
    }
  ]
};
