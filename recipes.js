const recipes = [
  {
    id: 1,
    tags: ["fast", "budget"],
    ingredients: ["яйца", "сыр", "помидор"],
    ingredientsDisplay: {
      ru: ["яйца", "сыр", "помидор"],
      az: ["yumurta", "pendir", "pomidor"],
      en: ["eggs", "cheese", "tomato"]
    },
    nutrition: { calories: 320, protein: 18, fat: 24, carbs: 6 },
    name: { ru: "Омлет с сыром и помидором", az: "Pendirli və pomidorlu omlet", en: "Cheese and tomato omelette" },
    time: { ru: "10 минут", az: "10 dəqiqə", en: "10 minutes" },
    steps: {
      ru: ["Взбить яйца", "Нарезать помидор и сыр", "Обжарить на сковороде 5-7 минут"],
      az: ["Yumurtaları çalxalayın", "Pomidor və pendiri doğrayın", "Tavada 5-7 dəqiqə qızardın"],
      en: ["Beat the eggs", "Chop tomato and cheese", "Fry in a pan for 5-7 minutes"]
    }
  },
  {
    id: 2,
    tags: ["budget"],
    ingredients: ["картофель", "лук", "яйца"],
    ingredientsDisplay: {
      ru: ["картофель", "лук", "яйца"],
      az: ["kartof", "soğan", "yumurta"],
      en: ["potato", "onion", "eggs"]
    },
    nutrition: { calories: 280, protein: 8, fat: 12, carbs: 35 },
    name: { ru: "Картофельные оладьи", az: "Kartof pancakes", en: "Potato pancakes" },
    time: { ru: "25 минут", az: "25 dəqiqə", en: "25 minutes" },
    steps: {
      ru: ["Натереть картофель и лук", "Смешать с яйцом", "Жарить на сковороде до золотистого цвета"],
      az: ["Kartof və soğanı sürtün", "Yumurta ilə qarışdırın", "Tavada qızarana qədər qızardın"],
      en: ["Grate potato and onion", "Mix with egg", "Fry until golden"]
    }
  },
  {
    id: 3,
    tags: ["fast", "budget", "veggie"],
    ingredients: ["помидор", "огурец", "лук"],
    ingredientsDisplay: {
      ru: ["помидор", "огурец", "лук"],
      az: ["pomidor", "xiyar", "soğan"],
      en: ["tomato", "cucumber", "onion"]
    },
    nutrition: { calories: 90, protein: 2, fat: 6, carbs: 8 },
    name: { ru: "Свежий овощной салат", az: "Təzə tərəvəz salatı", en: "Fresh vegetable salad" },
    time: { ru: "5 минут", az: "5 dəqiqə", en: "5 minutes" },
    steps: {
      ru: ["Нарезать все овощи", "Смешать в миске", "Заправить маслом и солью"],
      az: ["Bütün tərəvəzləri doğrayın", "Qabda qarışdırın", "Yağ və duzla dadlandırın"],
      en: ["Chop all the vegetables", "Mix in a bowl", "Dress with oil and salt"]
    }
  },
  {
    id: 4,
    tags: [],
    ingredients: ["курица", "картофель", "лук"],
    ingredientsDisplay: {
      ru: ["курица", "картофель", "лук"],
      az: ["toyuq", "kartof", "soğan"],
      en: ["chicken", "potato", "onion"]
    },
    nutrition: { calories: 450, protein: 35, fat: 18, carbs: 32 },
    name: { ru: "Курица с картофелем в духовке", az: "Sobada kartoflu toyuq", en: "Baked chicken with potatoes" },
    time: { ru: "50 минут", az: "50 dəqiqə", en: "50 minutes" },
    steps: {
      ru: ["Нарезать картофель и лук", "Выложить курицу сверху", "Запекать 40 минут при 200°"],
      az: ["Kartof və soğanı doğrayın", "Toyuğu üzərinə qoyun", "200°-də 40 dəqiqə bişirin"],
      en: ["Chop potato and onion", "Place chicken on top", "Bake for 40 minutes at 200°"]
    }
  },
  {
    id: 5,
    tags: ["fast", "budget"],
    ingredients: ["лаваш", "сыр", "зелень"],
    ingredientsDisplay: {
      ru: ["лаваш", "сыр", "зелень"],
      az: ["lavaş", "pendir", "göyərti"],
      en: ["lavash", "cheese", "herbs"]
    },
    nutrition: { calories: 310, protein: 14, fat: 16, carbs: 28 },
    name: { ru: "Рулет из лаваша с сыром", az: "Pendirli lavaş rulosu", en: "Lavash and cheese roll" },
    time: { ru: "10 минут", az: "10 dəqiqə", en: "10 minutes" },
    steps: {
      ru: ["Натереть сыр и смешать с мелко нарезанной зеленью", "Выложить начинку на лаваш и свернуть рулетом", "Нарезать на порции"],
      az: ["Pendiri sürtün və xırda doğranmış göyərti ilə qarışdırın", "Doldurmanı lavaşın üzərinə qoyun və rulon şəklində bükün", "Porsiyalara bölün"],
      en: ["Grate cheese and mix with finely chopped herbs", "Spread filling on lavash and roll up", "Cut into portions"]
    }
  },
  {
    id: 6,
    tags: ["fast", "budget", "veggie"],
    ingredients: ["клубника", "йогурт"],
    ingredientsDisplay: {
      ru: ["клубника", "йогурт"],
      az: ["çiyələk", "yoqurt"],
      en: ["strawberry", "yogurt"]
    },
    nutrition: { calories: 120, protein: 5, fat: 3, carbs: 18 },
    name: { ru: "Клубника с йогуртом", az: "Yoqurtlu çiyələk", en: "Strawberries with yogurt" },
    time: { ru: "5 минут", az: "5 dəqiqə", en: "5 minutes" },
    steps: {
      ru: ["Нарезать клубнику", "Выложить в пиалу и залить йогуртом"],
      az: ["Çiyələyi doğrayın", "Qaba qoyun və yoqurt tökün"],
      en: ["Chop the strawberries", "Place in a bowl and pour yogurt over"]
    }
  },
  {
    id: 7,
    tags: ["fast"],
    ingredients: ["виноград", "сыр"],
    ingredientsDisplay: {
      ru: ["виноград", "сыр"],
      az: ["üzüm", "pendir"],
      en: ["grapes", "cheese"]
    },
    nutrition: { calories: 280, protein: 14, fat: 20, carbs: 14 },
    name: { ru: "Сырная тарелка с виноградом", az: "Üzümlü pendir boşqabı", en: "Cheese plate with grapes" },
    time: { ru: "5 минут", az: "5 dəqiqə", en: "5 minutes" },
    steps: {
      ru: ["Нарезать сыр кусочками", "Выложить на тарелку вместе с виноградом"],
      az: ["Pendiri parçalara doğrayın", "Üzümlə birlikdə boşqaba düzün"],
      en: ["Cut cheese into pieces", "Arrange on a plate together with grapes"]
    }
  },
  {
    id: 8,
    tags: ["fast", "budget"],
    ingredients: ["яйца", "лук", "зелень"],
    ingredientsDisplay: {
      ru: ["яйца", "лук", "зелень"],
      az: ["yumurta", "soğan", "göyərti"],
      en: ["eggs", "onion", "herbs"]
    },
    nutrition: { calories: 260, protein: 16, fat: 19, carbs: 4 },
    name: { ru: "Омлет с луком и зеленью", az: "Soğanlı və göyərtili omlet", en: "Omelette with onion and herbs" },
    time: { ru: "10 минут", az: "10 dəqiqə", en: "10 minutes" },
    steps: {
      ru: ["Мелко нарезать лук и зелень", "Взбить яйца и смешать с луком и зеленью", "Жарить на сковороде 5-7 минут"],
      az: ["Soğan və göyərtini xırda doğrayın", "Yumurtaları çalxalayıb soğan və göyərti ilə qarışdırın", "Tavada 5-7 dəqiqə qızardın"],
      en: ["Finely chop onion and herbs", "Beat eggs and mix with onion and herbs", "Fry in a pan for 5-7 minutes"]
    }
  },
  {
    id: 9,
    tags: ["fast", "budget", "veggie"],
    ingredients: ["лимон", "зелень", "йогурт"],
    ingredientsDisplay: {
      ru: ["лимон", "зелень", "йогурт"],
      az: ["limon", "göyərti", "yoqurt"],
      en: ["lemon", "herbs", "yogurt"]
    },
    nutrition: { calories: 80, protein: 4, fat: 3, carbs: 8 },
    name: { ru: "Йогуртовый соус с лимоном и зеленью", az: "Limonlu və göyərtili yoqurt sousu", en: "Lemon herb yogurt sauce" },
    time: { ru: "5 минут", az: "5 dəqiqə", en: "5 minutes" },
    steps: {
      ru: ["Мелко нарезать зелень", "Смешать йогурт с соком лимона и зеленью", "Посолить по вкусу"],
      az: ["Göyərtini xırda doğrayın", "Yoqurtu limon şirəsi və göyərti ilə qarışdırın", "Dadına görə duz əlavə edin"],
      en: ["Finely chop the herbs", "Mix yogurt with lemon juice and herbs", "Season with salt to taste"]
    }
  },
  {
    id: 10,
    tags: [],
    ingredients: ["курица", "лимон", "зелень"],
    ingredientsDisplay: {
      ru: ["курица", "лимон", "зелень"],
      az: ["toyuq", "limon", "göyərti"],
      en: ["chicken", "lemon", "herbs"]
    },
    nutrition: { calories: 290, protein: 38, fat: 12, carbs: 2 },
    name: { ru: "Курица с лимоном и зеленью", az: "Limonlu və göyərtili toyuq", en: "Lemon herb chicken" },
    time: { ru: "35 минут", az: "35 dəqiqə", en: "35 minutes" },
    steps: {
      ru: ["Натереть курицу соком лимона", "Посыпать зеленью", "Запекать 30 минут при 200°"],
      az: ["Toyuğu limon şirəsi ilə ovuşdurun", "Göyərti ilə səpələyin", "200°-də 30 dəqiqə bişirin"],
      en: ["Rub chicken with lemon juice", "Sprinkle with herbs", "Bake for 30 minutes at 200°"]
    }
  },
  {
    id: 11,
    tags: ["fast", "budget", "veggie"],
    ingredients: ["творог", "йогурт", "клубника"],
    ingredientsDisplay: {
      ru: ["творог", "йогурт", "клубника"],
      az: ["kəsmik", "yoqurt", "çiyələk"],
      en: ["cottage cheese", "yogurt", "strawberry"]
    },
    nutrition: { calories: 180, protein: 15, fat: 5, carbs: 20 },
    name: { ru: "Творог с йогуртом и клубникой", az: "Yoqurtlu və çiyələkli kəsmik", en: "Cottage cheese with yogurt and strawberries" },
    time: { ru: "5 минут", az: "5 dəqiqə", en: "5 minutes" },
    steps: {
      ru: ["Выложить творог в тарелку", "Залить йогуртом", "Добавить нарезанную клубнику"],
      az: ["Kəsmiyi boşqaba qoyun", "Yoqurt tökün", "Doğranmış çiyələk əlavə edin"],
      en: ["Put cottage cheese in a bowl", "Pour yogurt over it", "Add chopped strawberries"]
    }
  },
  {
    id: 12,
    tags: ["fast", "budget"],
    ingredients: ["помидор", "сыр", "лаваш"],
    ingredientsDisplay: {
      ru: ["помидор", "сыр", "лаваш"],
      az: ["pomidor", "pendir", "lavaş"],
      en: ["tomato", "cheese", "lavash"]
    },
    nutrition: { calories: 340, protein: 15, fat: 18, carbs: 30 },
    name: { ru: "Хрустящий лаваш с сыром и помидором", az: "Pendirli və pomidorlu xırtıldayan lavaş", en: "Crispy lavash with cheese and tomato" },
    time: { ru: "15 минут", az: "15 dəqiqə", en: "15 minutes" },
    steps: {
      ru: ["Выложить на лаваш нарезанный сыр и помидор", "Свернуть и обжарить на сухой сковороде до хруста"],
      az: ["Lavaşın üzərinə doğranmış pendir və pomidor qoyun", "Bükün və quru tavada xırtıldayana qədər qızardın"],
      en: ["Place sliced cheese and tomato on lavash", "Roll up and fry in a dry pan until crispy"]
    }
  },
  {
    id: 13,
    tags: [],
    ingredients: ["морковь", "лук", "картофель", "курица"],
    ingredientsDisplay: {
      ru: ["морковь", "лук", "картофель", "курица"],
      az: ["kök", "soğan", "kartof", "toyuq"],
      en: ["carrot", "onion", "potato", "chicken"]
    },
    nutrition: { calories: 220, protein: 20, fat: 7, carbs: 18 },
    name: { ru: "Куриный суп с овощами", az: "Tərəvəzli toyuq şorbası", en: "Chicken vegetable soup" },
    time: { ru: "40 минут", az: "40 dəqiqə", en: "40 minutes" },
    steps: {
      ru: ["Нарезать морковь, лук и картофель", "Варить курицу 20 минут", "Добавить овощи и варить ещё 15 минут"],
      az: ["Kök, soğan və kartofu doğrayın", "Toyuğu 20 dəqiqə bişirin", "Tərəvəzləri əlavə edib daha 15 dəqiqə bişirin"],
      en: ["Chop carrot, onion and potato", "Cook chicken for 20 minutes", "Add vegetables and cook for another 15 minutes"]
    }
  },
  {
    id: 14,
    tags: ["fast", "budget", "veggie"],
    ingredients: ["огурец", "йогурт", "зелень"],
    ingredientsDisplay: {
      ru: ["огурец", "йогурт", "зелень"],
      az: ["xiyar", "yoqurt", "göyərti"],
      en: ["cucumber", "yogurt", "herbs"]
    },
    nutrition: { calories: 70, protein: 3, fat: 2, carbs: 9 },
    name: { ru: "Окрошка на йогурте", az: "Yoqurtlu salat", en: "Yogurt cucumber salad" },
    time: { ru: "10 минут", az: "10 dəqiqə", en: "10 minutes" },
    steps: {
      ru: ["Нарезать огурец мелкими кубиками", "Смешать с йогуртом и нарезанной зеленью", "Посолить по вкусу"],
      az: ["Xiyarı xırda kubiklərə doğrayın", "Yoqurt və doğranmış göyərti ilə qarışdırın", "Dadına görə duz əlavə edin"],
      en: ["Dice the cucumber finely", "Mix with yogurt and chopped herbs", "Season with salt to taste"]
    }
  }
];