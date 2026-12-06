// Derived from Public Health England, CoFID 2021, worksheet 1.3 Proximates.
// Crown copyright, Open Government Licence v3.0. See docs/basic-foods-sources.md.
// Tr (trace) is rounded to 0; missing AOAC fibre remains null. Portions are app estimates.
import type {BasicFoodDefinition} from '../basicFoods';

export const basicFoodData: BasicFoodDefinition[] = [
  {
    "code": "12-937",
    "name": "Ei, roh",
    "category": "Eier",
    "sourceName": "Eggs, chicken, whole, raw",
    "kcal": 131,
    "protein": 12.6,
    "carbs": 0,
    "sugar": 0,
    "fat": 9,
    "fiber": 0,
    "portionName": "1 Ei",
    "portionGrams": 55,
    "pieceGrams": 55,
    "portions": [
      {
        "name": "Klein",
        "grams": 45
      },
      {
        "name": "Groß",
        "grams": 65
      }
    ],
    "aliases": [
      "Rohes Ei",
      "Hühnerei, roh"
    ]
  },
  {
    "code": "12-940",
    "name": "Ei, gekocht",
    "category": "Eier",
    "sourceName": "Eggs, chicken, whole, boiled",
    "kcal": 143,
    "protein": 14.1,
    "carbs": 0,
    "sugar": 0,
    "fat": 9.6,
    "fiber": 0,
    "portionName": "1 Ei",
    "portionGrams": 55,
    "pieceGrams": 55,
    "portions": [
      {
        "name": "Klein",
        "grams": 45
      },
      {
        "name": "Groß",
        "grams": 65
      }
    ],
    "aliases": [
      "Gekochtes Ei",
      "Hühnerei, gekocht"
    ]
  },
  {
    "code": "14-319",
    "name": "Apfel, roh",
    "category": "Obst",
    "sourceName": "Apples, eating, raw, flesh and skin",
    "kcal": 51,
    "protein": 0.6,
    "carbs": 11.6,
    "sugar": 11.6,
    "fat": 0.5,
    "fiber": 1.2,
    "portionName": "1 Apfel",
    "portionGrams": 150,
    "pieceGrams": 150,
    "aliases": [
      "Apfel",
      "Äpfel"
    ]
  },
  {
    "code": "14-318",
    "name": "Banane, ohne Schale",
    "category": "Obst",
    "sourceName": "Bananas, flesh only",
    "kcal": 81,
    "protein": 1.2,
    "carbs": 20.3,
    "sugar": 18.1,
    "fat": 0.1,
    "fiber": 1.4,
    "portionName": "1 Banane",
    "portionGrams": 120,
    "pieceGrams": 120,
    "aliases": [
      "Banane"
    ]
  },
  {
    "code": "14-321",
    "name": "Birne, roh",
    "category": "Obst",
    "sourceName": "Pears, raw, flesh and skin",
    "kcal": 43,
    "protein": 0.3,
    "carbs": 10.9,
    "sugar": 10.9,
    "fat": 0.1,
    "fiber": 2.7,
    "portionName": "1 Birne",
    "portionGrams": 150,
    "pieceGrams": 150,
    "aliases": [
      "Birne"
    ]
  },
  {
    "code": "14-327",
    "name": "Orange, ohne Schale",
    "category": "Obst",
    "sourceName": "Oranges, flesh only",
    "kcal": 36,
    "protein": 0.8,
    "carbs": 8.2,
    "sugar": 8.2,
    "fat": 0.2,
    "fiber": 1.2,
    "portionName": "1 Orange",
    "portionGrams": 130,
    "pieceGrams": 130,
    "aliases": [
      "Orange"
    ]
  },
  {
    "code": "14-324",
    "name": "Erdbeeren, roh",
    "category": "Obst",
    "sourceName": "Strawberries, raw",
    "kcal": 30,
    "protein": 0.6,
    "carbs": 6.1,
    "sugar": 6.1,
    "fat": 0.5,
    "fiber": 3.8,
    "portionName": "1 Portion",
    "portionGrams": 100,
    "aliases": [
      "Erdbeeren"
    ]
  },
  {
    "code": "14-325",
    "name": "Heidelbeeren, roh",
    "category": "Obst",
    "sourceName": "Blueberries",
    "kcal": 40,
    "protein": 0.9,
    "carbs": 9.1,
    "sugar": 9.1,
    "fat": 0.2,
    "fiber": 1.5,
    "portionName": "1 Portion",
    "portionGrams": 100,
    "aliases": [
      "Heidelbeeren",
      "Blaubeeren"
    ]
  },
  {
    "code": "14-386",
    "name": "Avocado (Hass), Fruchtfleisch",
    "category": "Obst",
    "sourceName": "Avocado, Hass, flesh only",
    "kcal": 171,
    "protein": 1.8,
    "carbs": 1.8,
    "sugar": 0.4,
    "fat": 17.4,
    "fiber": 3.1,
    "portionName": "½ Avocado",
    "portionGrams": 75,
    "pieceGrams": 150,
    "aliases": [
      "Avocado"
    ]
  },
  {
    "code": "13-496",
    "name": "Karotten, roh",
    "category": "Gemüse",
    "sourceName": "Carrots, old, raw",
    "kcal": 34,
    "protein": 0.5,
    "carbs": 7.7,
    "sugar": 7.2,
    "fat": 0.4,
    "fiber": 3.9,
    "portionName": "1 Karotte",
    "portionGrams": 80,
    "pieceGrams": 80,
    "aliases": [
      "Karotten",
      "Möhren",
      "Karotte"
    ]
  },
  {
    "code": "13-517",
    "name": "Tomaten, roh",
    "category": "Gemüse",
    "sourceName": "Tomatoes, standard, raw",
    "kcal": 14,
    "protein": 0.5,
    "carbs": 3,
    "sugar": 3,
    "fat": 0.1,
    "fiber": 1,
    "portionName": "1 Tomate",
    "portionGrams": 100,
    "pieceGrams": 100,
    "aliases": [
      "Tomaten",
      "Tomate"
    ]
  },
  {
    "code": "13-523",
    "name": "Gurke, mit Schale, roh",
    "category": "Gemüse",
    "sourceName": "Cucumber, raw, flesh and skin",
    "kcal": 14,
    "protein": 1,
    "carbs": 1.2,
    "sugar": 1.2,
    "fat": 0.6,
    "fiber": 0.7,
    "portionName": "1 Portion",
    "portionGrams": 100,
    "aliases": [
      "Gurke"
    ]
  },
  {
    "code": "13-524",
    "name": "Paprika, rot, roh",
    "category": "Gemüse",
    "sourceName": "Pepper, capsicum, red, raw",
    "kcal": 21,
    "protein": 0.8,
    "carbs": 4.3,
    "sugar": 4.2,
    "fat": 0.2,
    "fiber": 2.2,
    "portionName": "1 Paprika",
    "portionGrams": 150,
    "pieceGrams": 150,
    "aliases": [
      "Rote Paprika",
      "Paprika rot"
    ]
  },
  {
    "code": "13-502",
    "name": "Brokkoli, roh",
    "category": "Gemüse",
    "sourceName": "Broccoli, green, raw",
    "kcal": 34,
    "protein": 4.3,
    "carbs": 3.2,
    "sugar": 1.9,
    "fat": 0.6,
    "fiber": 4,
    "portionName": "1 Portion",
    "portionGrams": 150
  },
  {
    "code": "13-503",
    "name": "Brokkoli, gekocht, ohne Salz",
    "category": "Gemüse",
    "sourceName": "Broccoli, green, boiled in unsalted water",
    "kcal": 28,
    "protein": 3.3,
    "carbs": 2.8,
    "sugar": 1.6,
    "fat": 0.5,
    "fiber": 2.8,
    "portionName": "1 Portion",
    "portionGrams": 150,
    "aliases": [
      "Brokkoli, gekocht"
    ]
  },
  {
    "code": "13-627",
    "name": "Zucchini, roh",
    "category": "Gemüse",
    "sourceName": "Courgette, raw",
    "kcal": 16,
    "protein": 1.3,
    "carbs": 2.3,
    "sugar": 2.2,
    "fat": 0.2,
    "fiber": 0.5,
    "portionName": "1 Portion",
    "portionGrams": 150,
    "aliases": [
      "Zucchini"
    ]
  },
  {
    "code": "13-521",
    "name": "Babyspinat, roh",
    "category": "Gemüse",
    "sourceName": "Spinach, baby, raw",
    "kcal": 16,
    "protein": 2.6,
    "carbs": 0.2,
    "sugar": 0,
    "fat": 0.6,
    "fiber": 1,
    "portionName": "1 Portion",
    "portionGrams": 100,
    "aliases": [
      "Babyspinat"
    ]
  },
  {
    "code": "13-499",
    "name": "Zwiebeln, roh",
    "category": "Gemüse",
    "sourceName": "Onions, raw",
    "kcal": 35,
    "protein": 1,
    "carbs": 8,
    "sugar": 6.2,
    "fat": 0.1,
    "fiber": 2.2,
    "portionName": "1 Zwiebel",
    "portionGrams": 80,
    "pieceGrams": 80,
    "aliases": [
      "Zwiebeln",
      "Zwiebel"
    ]
  },
  {
    "code": "13-489",
    "name": "Kartoffeln, roh, geschält",
    "category": "Gemüse",
    "sourceName": "Potatoes, old, raw, flesh only",
    "kcal": 82,
    "protein": 1.9,
    "carbs": 19.6,
    "sugar": 0.9,
    "fat": 0.1,
    "fiber": 2,
    "portionName": "1 Kartoffel",
    "portionGrams": 150,
    "pieceGrams": 150,
    "portions": [
      {
        "name": "Klein",
        "grams": 80
      },
      {
        "name": "Groß",
        "grams": 250
      }
    ],
    "aliases": [
      "Kartoffeln, roh"
    ]
  },
  {
    "code": "13-490",
    "name": "Kartoffeln, gekocht, geschält, ohne Salz",
    "category": "Gemüse",
    "sourceName": "Potatoes, old, boiled in unsalted water, flesh only",
    "kcal": 74,
    "protein": 1.8,
    "carbs": 17.5,
    "sugar": 0.8,
    "fat": 0.1,
    "fiber": 1.6,
    "portionName": "1 Kartoffel",
    "portionGrams": 150,
    "pieceGrams": 150,
    "portions": [
      {
        "name": "Klein",
        "grams": 80
      },
      {
        "name": "Groß",
        "grams": 250
      }
    ],
    "aliases": [
      "Kartoffeln, gekocht"
    ]
  },
  {
    "code": "11-788",
    "name": "Haferflocken, trocken",
    "category": "Getreide & Hülsenfrüchte",
    "sourceName": "Porridge oats, unfortified",
    "kcal": 381,
    "protein": 10.9,
    "carbs": 70.7,
    "sugar": 0.3,
    "fat": 8.1,
    "fiber": 7.8,
    "portionName": "1 Portion",
    "portionGrams": 50,
    "aliases": [
      "Haferflocken"
    ]
  },
  {
    "code": "11-857",
    "name": "Basmatireis, weiß, trocken",
    "category": "Getreide & Hülsenfrüchte",
    "sourceName": "Rice, white, basmati, raw",
    "kcal": 351,
    "protein": 8.1,
    "carbs": 83.7,
    "sugar": 0.1,
    "fat": 0.5,
    "fiber": 1.1,
    "portionName": "1 Portion",
    "portionGrams": 75,
    "aliases": [
      "Basmatireis, trocken"
    ]
  },
  {
    "code": "11-858",
    "name": "Basmatireis, weiß, gekocht, ohne Salz",
    "category": "Getreide & Hülsenfrüchte",
    "sourceName": "Rice, white, basmati, boiled in unsalted water",
    "kcal": 117,
    "protein": 2.8,
    "carbs": 26.5,
    "sugar": 0,
    "fat": 0.7,
    "fiber": 0.6,
    "portionName": "1 Portion",
    "portionGrams": 150,
    "aliases": [
      "Basmatireis, gekocht"
    ]
  },
  {
    "code": "11-868",
    "name": "Vollkornreis, trocken",
    "category": "Getreide & Hülsenfrüchte",
    "sourceName": "Rice, brown, wholegrain, raw",
    "kcal": 333,
    "protein": 7.7,
    "carbs": 77,
    "sugar": 0.7,
    "fat": 1.5,
    "fiber": 3,
    "portionName": "1 Portion",
    "portionGrams": 75
  },
  {
    "code": "11-869",
    "name": "Vollkornreis, gekocht, ohne Salz",
    "category": "Getreide & Hülsenfrüchte",
    "sourceName": "Rice, brown, wholegrain, boiled in unsalted water",
    "kcal": 132,
    "protein": 3.6,
    "carbs": 29.2,
    "sugar": 0.1,
    "fat": 0.9,
    "fiber": 1.5,
    "portionName": "1 Portion",
    "portionGrams": 150,
    "aliases": [
      "Vollkornreis, gekocht"
    ]
  },
  {
    "code": "11-716",
    "name": "Nudeln, trocken",
    "category": "Getreide & Hülsenfrüchte",
    "sourceName": "Pasta, white, dried, raw",
    "kcal": 343,
    "protein": 11.3,
    "carbs": 75.6,
    "sugar": 2.1,
    "fat": 1.6,
    "fiber": null,
    "portionName": "1 Portion",
    "portionGrams": 75,
    "aliases": [
      "Pasta, trocken"
    ]
  },
  {
    "code": "11-1129",
    "name": "Nudeln, gekocht, ohne Salz",
    "category": "Getreide & Hülsenfrüchte",
    "sourceName": "Pasta, white, dried, boiled in unsalted water",
    "kcal": 169,
    "protein": 5.5,
    "carbs": 37.2,
    "sugar": 1.1,
    "fat": 0.8,
    "fiber": 2.5,
    "portionName": "1 Portion",
    "portionGrams": 150,
    "aliases": [
      "Nudeln, gekocht",
      "Pasta, gekocht"
    ]
  },
  {
    "code": "13-657",
    "name": "Rote Linsen, trocken",
    "category": "Getreide & Hülsenfrüchte",
    "sourceName": "Lentils, red, split, dried, raw",
    "kcal": 311,
    "protein": 25.6,
    "carbs": 51.2,
    "sugar": 1.3,
    "fat": 1.8,
    "fiber": 17.4,
    "portionName": "1 Portion",
    "portionGrams": 75
  },
  {
    "code": "13-658",
    "name": "Rote Linsen, gekocht, ohne Salz",
    "category": "Getreide & Hülsenfrüchte",
    "sourceName": "Lentils, red, split, dried, boiled in unsalted water",
    "kcal": 102,
    "protein": 8.1,
    "carbs": 16.9,
    "sugar": 0.4,
    "fat": 0.7,
    "fiber": 6.3,
    "portionName": "1 Portion",
    "portionGrams": 150,
    "aliases": [
      "Rote Linsen, gekocht"
    ]
  },
  {
    "code": "11-981",
    "name": "Weizenvollkornbrot",
    "category": "Getreide & Hülsenfrüchte",
    "sourceName": "Bread, wholemeal, average",
    "kcal": 217,
    "protein": 9.4,
    "carbs": 42,
    "sugar": 2.8,
    "fat": 2.5,
    "fiber": 7,
    "portionName": "1 Scheibe",
    "portionGrams": 40,
    "sliceGrams": 40
  },
  {
    "code": "12-596",
    "name": "Vollmilch (ca. 3,6 % Fett)",
    "category": "Milchprodukte",
    "sourceName": "Milk, whole, pasteurised, average",
    "kcal": 63,
    "protein": 3.4,
    "carbs": 4.6,
    "sugar": 4.6,
    "fat": 3.6,
    "fiber": 0,
    "portionName": "100 g",
    "portionGrams": 100
  },
  {
    "code": "12-313",
    "name": "Milch, fettarm (ca. 1,7 % Fett)",
    "category": "Milchprodukte",
    "sourceName": "Milk, semi-skimmed, pasteurised, average",
    "kcal": 46,
    "protein": 3.5,
    "carbs": 4.7,
    "sugar": 4.7,
    "fat": 1.7,
    "fiber": 0,
    "portionName": "100 g",
    "portionGrams": 100
  },
  {
    "code": "12-184",
    "name": "Naturjoghurt (ca. 3 % Fett)",
    "category": "Milchprodukte",
    "sourceName": "Yogurt, whole milk, plain",
    "kcal": 79,
    "protein": 5.7,
    "carbs": 7.8,
    "sugar": 7.8,
    "fat": 3,
    "fiber": 0,
    "portionName": "1 Becher",
    "portionGrams": 150,
    "aliases": [
      "Naturjoghurt"
    ]
  },
  {
    "code": "12-174",
    "name": "Quark, nahezu fettfrei",
    "category": "Milchprodukte",
    "sourceName": "Cheese, Quark",
    "kcal": 74,
    "protein": 14.6,
    "carbs": 4,
    "sugar": 4,
    "fat": 0,
    "fiber": null,
    "portionName": "1 Portion",
    "portionGrams": 150,
    "aliases": [
      "Magerquark"
    ]
  },
  {
    "code": "17-661",
    "name": "Butter, ungesalzen",
    "category": "Fette & Nüsse",
    "sourceName": "Butter, unsalted",
    "kcal": 744,
    "protein": 0.6,
    "carbs": 0.6,
    "sugar": 0.6,
    "fat": 82.2,
    "fiber": 0,
    "portionName": "1 Portion",
    "portionGrams": 10,
    "aliases": [
      "Butter, ungesalzen"
    ]
  },
  {
    "code": "17-038",
    "name": "Olivenöl",
    "category": "Fette & Nüsse",
    "sourceName": "Oil, olive",
    "kcal": 899,
    "protein": 0,
    "carbs": 0,
    "sugar": 0,
    "fat": 99.9,
    "fiber": 0,
    "portionName": "1 Portion",
    "portionGrams": 10
  },
  {
    "code": "14-896",
    "name": "Mandeln, natur",
    "category": "Fette & Nüsse",
    "sourceName": "Almonds, whole kernels",
    "kcal": 554,
    "protein": 21.2,
    "carbs": 5.3,
    "sugar": 4.5,
    "fat": 49.9,
    "fiber": 12.5,
    "portionName": "1 Portion",
    "portionGrams": 30,
    "aliases": [
      "Mandeln"
    ]
  },
  {
    "code": "14-879",
    "name": "Walnusskerne",
    "category": "Fette & Nüsse",
    "sourceName": "Walnuts, kernel only",
    "kcal": 688,
    "protein": 14.7,
    "carbs": 3.3,
    "sugar": 2.6,
    "fat": 68.5,
    "fiber": null,
    "portionName": "1 Portion",
    "portionGrams": 30,
    "aliases": [
      "Walnüsse"
    ]
  },
  {
    "code": "14-371",
    "name": "Kiwi, ohne Schale, roh",
    "category": "Obst",
    "sourceName": "Kiwi fruit, flesh only, raw",
    "kcal": 44,
    "protein": 0.8,
    "carbs": 8.6,
    "sugar": 8.3,
    "fat": 0.9,
    "fiber": 2.7,
    "portionName": "1 Kiwi",
    "portionGrams": 75,
    "pieceGrams": 75,
    "aliases": [
      "Kiwi"
    ]
  },
  {
    "code": "14-299",
    "name": "Pfirsich, ohne Stein, roh",
    "category": "Obst",
    "sourceName": "Peaches, raw, flesh and skin",
    "kcal": 33,
    "protein": 1,
    "carbs": 7.6,
    "sugar": 7.6,
    "fat": 0.1,
    "fiber": null,
    "portionName": "1 Pfirsich",
    "portionGrams": 150,
    "pieceGrams": 150,
    "aliases": [
      "Pfirsich"
    ]
  },
  {
    "code": "14-380",
    "name": "Nektarine, ohne Stein, roh",
    "category": "Obst",
    "sourceName": "Nectarines, flesh and skin, raw",
    "kcal": 43,
    "protein": 1,
    "carbs": 9.8,
    "sugar": 9.8,
    "fat": 0.3,
    "fiber": 1.3,
    "portionName": "1 Nektarine",
    "portionGrams": 140,
    "pieceGrams": 140,
    "aliases": [
      "Nektarine"
    ]
  },
  {
    "code": "14-372",
    "name": "Pflaumen, ohne Stein, roh",
    "category": "Obst",
    "sourceName": "Plums, dessert, flesh and skin, raw",
    "kcal": 41,
    "protein": 0.6,
    "carbs": 9.7,
    "sugar": 9.7,
    "fat": 0.3,
    "fiber": 1.3,
    "portionName": "1 Pflaume",
    "portionGrams": 50,
    "pieceGrams": 50,
    "aliases": [
      "Pflaume",
      "Pflaumen"
    ]
  },
  {
    "code": "14-350",
    "name": "Weintrauben, roh",
    "category": "Obst",
    "sourceName": "Grapes, average",
    "kcal": 65,
    "protein": 0.7,
    "carbs": 16.1,
    "sugar": 16.1,
    "fat": 0.2,
    "fiber": 1.3,
    "portionName": "1 Portion",
    "portionGrams": 100,
    "aliases": [
      "Weintrauben",
      "Trauben"
    ]
  },
  {
    "code": "14-375",
    "name": "Himbeeren, roh",
    "category": "Obst",
    "sourceName": "Raspberries, raw",
    "kcal": 25,
    "protein": 0.8,
    "carbs": 5.1,
    "sugar": 5.1,
    "fat": 0.3,
    "fiber": 3.7,
    "portionName": "1 Portion",
    "portionGrams": 100,
    "aliases": [
      "Himbeeren"
    ]
  },
  {
    "code": "14-388",
    "name": "Brombeeren, roh",
    "category": "Obst",
    "sourceName": "Blackberries, raw",
    "kcal": 27,
    "protein": 1.1,
    "carbs": 5.6,
    "sugar": 5.6,
    "fat": 0.2,
    "fiber": 3.4,
    "portionName": "1 Portion",
    "portionGrams": 100,
    "aliases": [
      "Brombeeren"
    ]
  },
  {
    "code": "14-376",
    "name": "Ananas, Fruchtfleisch, roh",
    "category": "Obst",
    "sourceName": "Pineapple, flesh only, raw",
    "kcal": 45,
    "protein": 0.5,
    "carbs": 11.4,
    "sugar": 11.4,
    "fat": 0.1,
    "fiber": 1.2,
    "portionName": "1 Portion",
    "portionGrams": 150,
    "sliceGrams": 100,
    "aliases": [
      "Ananas"
    ]
  },
  {
    "code": "14-378",
    "name": "Mango, reif, Fruchtfleisch, roh",
    "category": "Obst",
    "sourceName": "Mangoes, ripe, flesh only, raw",
    "kcal": 48,
    "protein": 0.7,
    "carbs": 10.7,
    "sugar": 10.4,
    "fat": 0.6,
    "fiber": 1.1,
    "portionName": "1 Portion",
    "portionGrams": 150,
    "aliases": [
      "Mango"
    ]
  },
  {
    "code": "14-296",
    "name": "Wassermelone, Fruchtfleisch",
    "category": "Obst",
    "sourceName": "Melon, watermelon, flesh only",
    "kcal": 31,
    "protein": 0.5,
    "carbs": 7.1,
    "sugar": 7.1,
    "fat": 0.3,
    "fiber": null,
    "portionName": "1 Scheibe",
    "portionGrams": 200,
    "sliceGrams": 200,
    "aliases": [
      "Wassermelone"
    ]
  },
  {
    "code": "13-512",
    "name": "Blumenkohl, roh",
    "category": "Gemüse",
    "sourceName": "Cauliflower, raw",
    "kcal": 30,
    "protein": 2.5,
    "carbs": 4.4,
    "sugar": 2.9,
    "fat": 0.4,
    "fiber": 1.8,
    "portionName": "1 Portion",
    "portionGrams": 150,
    "aliases": [
      "Blumenkohl"
    ]
  },
  {
    "code": "13-520",
    "name": "Blattsalat, roh",
    "category": "Gemüse",
    "sourceName": "Lettuce, average, raw",
    "kcal": 11,
    "protein": 1.2,
    "carbs": 1.4,
    "sugar": 1.4,
    "fat": 0.1,
    "fiber": 1.5,
    "portionName": "1 Portion",
    "portionGrams": 50,
    "aliases": [
      "Blattsalat",
      "Kopfsalat"
    ]
  },
  {
    "code": "13-505",
    "name": "Champignons, weiß, roh",
    "category": "Gemüse",
    "sourceName": "Mushrooms, white, raw",
    "kcal": 7,
    "protein": 1,
    "carbs": 0.3,
    "sugar": 0.3,
    "fat": 0.2,
    "fiber": 0.7,
    "portionName": "1 Portion",
    "portionGrams": 100,
    "aliases": [
      "Champignons"
    ]
  },
  {
    "code": "13-529",
    "name": "Mais, Konserve in Wasser, abgetropft",
    "category": "Gemüse",
    "sourceName": "Sweetcorn kernels, canned in water, drained",
    "kcal": 78,
    "protein": 2.6,
    "carbs": 13.9,
    "sugar": 7.5,
    "fat": 1.7,
    "fiber": 3.1,
    "portionName": "1 Portion",
    "portionGrams": 100,
    "aliases": [
      "Mais, abgetropft",
      "Dosenmais"
    ]
  },
  {
    "code": "13-528",
    "name": "Erbsen, tiefgekühlt, mikrowellengegart",
    "category": "Gemüse",
    "sourceName": "Peas, frozen, microwaved",
    "kcal": 71,
    "protein": 5.7,
    "carbs": 10.8,
    "sugar": 6.6,
    "fat": 0.9,
    "fiber": 5.6,
    "portionName": "1 Portion",
    "portionGrams": 150
  },
  {
    "code": "13-463",
    "name": "Süßkartoffeln, roh, geschält",
    "category": "Gemüse",
    "sourceName": "Sweet potato, raw, flesh only",
    "kcal": 87,
    "protein": 1.2,
    "carbs": 21.3,
    "sugar": 5.7,
    "fat": 0.3,
    "fiber": null,
    "portionName": "1 Portion",
    "portionGrams": 150,
    "aliases": [
      "Süßkartoffeln, roh"
    ]
  },
  {
    "code": "13-671",
    "name": "Süßkartoffeln, gedämpft",
    "category": "Gemüse",
    "sourceName": "Sweet potato, steamed",
    "kcal": 84,
    "protein": 1.1,
    "carbs": 20.4,
    "sugar": 8.4,
    "fat": 0.3,
    "fiber": 2.7,
    "portionName": "1 Portion",
    "portionGrams": 150
  },
  {
    "code": "13-244",
    "name": "Knoblauch, roh",
    "category": "Gemüse",
    "sourceName": "Garlic, raw",
    "kcal": 98,
    "protein": 7.9,
    "carbs": 16.3,
    "sugar": 1.6,
    "fat": 0.6,
    "fiber": null,
    "portionName": "1 Zehe",
    "portionGrams": 3,
    "pieceGrams": 3,
    "aliases": [
      "Knoblauch"
    ]
  },
  {
    "code": "11-874",
    "name": "Jasminreis (Thai-Duftreis), trocken",
    "category": "Getreide & Hülsenfrüchte",
    "sourceName": "Rice, Thai fragrant, raw",
    "kcal": 352,
    "protein": 6.4,
    "carbs": 84.5,
    "sugar": 0.1,
    "fat": 1.1,
    "fiber": 0.8,
    "portionName": "1 Portion",
    "portionGrams": 75,
    "portions": [
      {
        "name": "Klein",
        "grams": 50
      },
      {
        "name": "Groß",
        "grams": 100
      }
    ],
    "aliases": [
      "Jasminreis",
      "Jasmin Reis",
      "Thai-Duftreis, trocken",
      "Duftreis, trocken"
    ]
  },
  {
    "code": "11-901",
    "name": "Couscous, trocken",
    "category": "Getreide & Hülsenfrüchte",
    "sourceName": "Couscous, plain, raw",
    "kcal": 364,
    "protein": 12,
    "carbs": 79.2,
    "sugar": 2.3,
    "fat": 2.1,
    "fiber": 3.7,
    "portionName": "1 Portion",
    "portionGrams": 75,
    "portions": [
      {
        "name": "Klein",
        "grams": 50
      },
      {
        "name": "Groß",
        "grams": 100
      }
    ]
  },
  {
    "code": "11-902",
    "name": "Couscous, gekocht, ohne Zusätze",
    "category": "Getreide & Hülsenfrüchte",
    "sourceName": "Couscous, plain, cooked",
    "kcal": 178,
    "protein": 7.2,
    "carbs": 37.5,
    "sugar": 1,
    "fat": 1,
    "fiber": 2.2,
    "portionName": "1 Portion",
    "portionGrams": 150,
    "portions": [
      {
        "name": "Klein",
        "grams": 100
      },
      {
        "name": "Groß",
        "grams": 200
      }
    ],
    "aliases": [
      "Couscous, gekocht"
    ]
  },
  {
    "code": "11-904",
    "name": "Bulgur, trocken",
    "category": "Getreide & Hülsenfrüchte",
    "sourceName": "Wheat, bulgur, raw",
    "kcal": 352,
    "protein": 10.6,
    "carbs": 77.8,
    "sugar": 1.1,
    "fat": 2,
    "fiber": 6.7,
    "portionName": "1 Portion",
    "portionGrams": 75,
    "portions": [
      {
        "name": "Klein",
        "grams": 50
      },
      {
        "name": "Groß",
        "grams": 100
      }
    ]
  },
  {
    "code": "14-843",
    "name": "Quinoa, trocken",
    "category": "Getreide & Hülsenfrüchte",
    "sourceName": "Quinoa, raw",
    "kcal": 309,
    "protein": 13.8,
    "carbs": 55.7,
    "sugar": 6.1,
    "fat": 5,
    "fiber": 7,
    "portionName": "1 Portion",
    "portionGrams": 75,
    "portions": [
      {
        "name": "Klein",
        "grams": 50
      },
      {
        "name": "Groß",
        "grams": 100
      }
    ]
  },
  {
    "code": "11-718",
    "name": "Vollkornnudeln (Spaghetti), trocken",
    "category": "Getreide & Hülsenfrüchte",
    "sourceName": "Pasta, wholewheat, spaghetti, dried, raw",
    "kcal": 329,
    "protein": 12.6,
    "carbs": 68.3,
    "sugar": 3.9,
    "fat": 2.5,
    "fiber": 11.7,
    "portionName": "1 Portion",
    "portionGrams": 75,
    "portions": [
      {
        "name": "Klein",
        "grams": 50
      },
      {
        "name": "Groß",
        "grams": 100
      }
    ],
    "aliases": [
      "Vollkornnudeln, trocken",
      "Vollkornspaghetti, trocken"
    ]
  },
  {
    "code": "11-723",
    "name": "Vollkornnudeln (Spaghetti), gekocht, ohne Salz",
    "category": "Getreide & Hülsenfrüchte",
    "sourceName": "Pasta, wholewheat, spaghetti, dried, boiled in unsalted water",
    "kcal": 134,
    "protein": 5.2,
    "carbs": 27.5,
    "sugar": 0,
    "fat": 1.1,
    "fiber": 4.2,
    "portionName": "1 Portion",
    "portionGrams": 150,
    "portions": [
      {
        "name": "Klein",
        "grams": 100
      },
      {
        "name": "Groß",
        "grams": 200
      }
    ],
    "aliases": [
      "Vollkornnudeln, gekocht",
      "Vollkornspaghetti, gekocht"
    ]
  },
  {
    "code": "13-074",
    "name": "Kichererbsen, trocken",
    "category": "Getreide & Hülsenfrüchte",
    "sourceName": "Beans, chick peas, Kabuli, whole, dried, raw",
    "kcal": 320,
    "protein": 21.3,
    "carbs": 49.6,
    "sugar": 2.6,
    "fat": 5.4,
    "fiber": null,
    "portionName": "1 Portion",
    "portionGrams": 75,
    "portions": [
      {
        "name": "Klein",
        "grams": 50
      },
      {
        "name": "Groß",
        "grams": 100
      }
    ]
  },
  {
    "code": "13-670",
    "name": "Kichererbsen, Konserve, erwärmt, abgetropft",
    "category": "Getreide & Hülsenfrüchte",
    "sourceName": "Beans, chick peas, canned, re-heated, drained",
    "kcal": 129,
    "protein": 8.4,
    "carbs": 18.3,
    "sugar": 0.7,
    "fat": 3,
    "fiber": 7.1,
    "portionName": "1 Portion",
    "portionGrams": 150,
    "portions": [
      {
        "name": "Klein",
        "grams": 100
      },
      {
        "name": "Groß",
        "grams": 200
      }
    ],
    "aliases": [
      "Kichererbsen, Konserve",
      "Kichererbsen, abgetropft"
    ]
  },
  {
    "code": "13-660",
    "name": "Kidneybohnen, Konserve, erwärmt, abgetropft",
    "category": "Getreide & Hülsenfrüchte",
    "sourceName": "Beans, red kidney, canned in water, re-heated, drained",
    "kcal": 100,
    "protein": 8.6,
    "carbs": 15.1,
    "sugar": 0.8,
    "fat": 1,
    "fiber": 6.8,
    "portionName": "1 Portion",
    "portionGrams": 150,
    "portions": [
      {
        "name": "Klein",
        "grams": 100
      },
      {
        "name": "Groß",
        "grams": 200
      }
    ],
    "aliases": [
      "Kidneybohnen, Konserve",
      "Kidneybohnen, abgetropft"
    ]
  },
  {
    "code": "13-570",
    "name": "Tofu, gedämpft",
    "category": "Getreide & Hülsenfrüchte",
    "sourceName": "Tofu, soya bean, steamed",
    "kcal": 73,
    "protein": 8.1,
    "carbs": 0.7,
    "sugar": 0.3,
    "fat": 4.2,
    "fiber": null,
    "portionName": "1 Portion",
    "portionGrams": 150
  },
  {
    "code": "12-358",
    "name": "Gouda",
    "category": "Milchprodukte",
    "sourceName": "Cheese, Gouda",
    "kcal": 377,
    "protein": 25.3,
    "carbs": 0,
    "sugar": 0,
    "fat": 30.6,
    "fiber": 0,
    "portionName": "1 Scheibe",
    "portionGrams": 25,
    "sliceGrams": 25
  },
  {
    "code": "12-525",
    "name": "Feta",
    "category": "Milchprodukte",
    "sourceName": "Cheese, Feta",
    "kcal": 250,
    "protein": 15.6,
    "carbs": 1.5,
    "sugar": 1.5,
    "fat": 20.2,
    "fiber": 0,
    "portionName": "1 Portion",
    "portionGrams": 50
  },
  {
    "code": "12-360",
    "name": "Mozzarella, frisch",
    "category": "Milchprodukte",
    "sourceName": "Cheese, Mozzarella, fresh",
    "kcal": 257,
    "protein": 18.6,
    "carbs": 0,
    "sugar": 0,
    "fat": 20.3,
    "fiber": 0,
    "portionName": "1 Portion",
    "portionGrams": 125,
    "aliases": [
      "Mozzarella"
    ]
  },
  {
    "code": "12-539",
    "name": "Hüttenkäse (ca. 6 % Fett)",
    "category": "Milchprodukte",
    "sourceName": "Cheese, cottage, plain",
    "kcal": 103,
    "protein": 9.4,
    "carbs": 3.1,
    "sugar": 3.1,
    "fat": 6,
    "fiber": 0,
    "portionName": "1 Portion",
    "portionGrams": 150
  },
  {
    "code": "12-550",
    "name": "Hüttenkäse, fettreduziert (ca. 1,5 % Fett)",
    "category": "Milchprodukte",
    "sourceName": "Cheese, cottage, plain, reduced fat",
    "kcal": 68,
    "protein": 10.6,
    "carbs": 3.3,
    "sugar": 3.3,
    "fat": 1.5,
    "fiber": 0,
    "portionName": "1 Portion",
    "portionGrams": 150
  },
  {
    "code": "18-290",
    "name": "Hähnchen, helles Fleisch, roh",
    "category": "Fleisch",
    "sourceName": "Chicken, light meat, raw",
    "kcal": 106,
    "protein": 24,
    "carbs": 0,
    "sugar": 0,
    "fat": 1.1,
    "fiber": 0,
    "portionName": "1 Portion",
    "portionGrams": 150
  },
  {
    "code": "18-323",
    "name": "Hähnchenbrust, gegrillt, ohne Haut",
    "category": "Fleisch",
    "sourceName": "Chicken, breast, grilled without skin, meat only",
    "kcal": 148,
    "protein": 32,
    "carbs": 0,
    "sugar": 0,
    "fat": 2.2,
    "fiber": 0,
    "portionName": "1 Portion",
    "portionGrams": 150,
    "aliases": [
      "Hähnchenbrust, gegrillt"
    ]
  },
  {
    "code": "18-356",
    "name": "Putenbrustfilet, gegrillt",
    "category": "Fleisch",
    "sourceName": "Turkey, breast, fillet, grilled, meat only",
    "kcal": 155,
    "protein": 35,
    "carbs": 0,
    "sugar": 0,
    "fat": 1.7,
    "fiber": 0,
    "portionName": "1 Portion",
    "portionGrams": 150,
    "aliases": [
      "Putenbrust, gegrillt"
    ]
  },
  {
    "code": "16-356",
    "name": "Lachs, Zucht, roh, ohne Haut",
    "category": "Fisch",
    "sourceName": "Salmon, farmed, flesh only, raw",
    "kcal": 217,
    "protein": 20.4,
    "carbs": 0,
    "sugar": 0,
    "fat": 15,
    "fiber": 0.2,
    "portionName": "1 Portion",
    "portionGrams": 150,
    "aliases": [
      "Lachs, roh"
    ]
  },
  {
    "code": "16-359",
    "name": "Lachs, Zucht, im Ofen gegart, ohne Haut",
    "category": "Fisch",
    "sourceName": "Salmon, farmed, flesh only, baked",
    "kcal": 232,
    "protein": 25.2,
    "carbs": 0,
    "sugar": 0,
    "fat": 14.6,
    "fiber": 0,
    "portionName": "1 Portion",
    "portionGrams": 150
  },
  {
    "code": "16-372",
    "name": "Kabeljau, roh, ohne Haut",
    "category": "Fisch",
    "sourceName": "Cod, flesh only, raw",
    "kcal": 75,
    "protein": 17.5,
    "carbs": 0,
    "sugar": 0,
    "fat": 0.6,
    "fiber": 0,
    "portionName": "1 Portion",
    "portionGrams": 150,
    "aliases": [
      "Kabeljau, roh"
    ]
  },
  {
    "code": "16-373",
    "name": "Kabeljau, im Ofen gegart, ohne Haut",
    "category": "Fisch",
    "sourceName": "Cod, flesh only, baked",
    "kcal": 100,
    "protein": 23.9,
    "carbs": 0,
    "sugar": 0,
    "fat": 0.5,
    "fiber": 0,
    "portionName": "1 Portion",
    "portionGrams": 150
  },
  {
    "code": "16-416",
    "name": "Thunfisch, Konserve in Salzlake, abgetropft",
    "category": "Fisch",
    "sourceName": "Tuna, canned in brine, drained",
    "kcal": 109,
    "protein": 24.9,
    "carbs": 0,
    "sugar": 0,
    "fat": 1,
    "fiber": 0,
    "portionName": "1 Portion",
    "portionGrams": 100,
    "aliases": [
      "Thunfisch, in Salzlake, abgetropft"
    ]
  },
  {
    "code": "14-874",
    "name": "Haselnusskerne",
    "category": "Fette & Nüsse",
    "sourceName": "Hazelnuts, kernel only",
    "kcal": 650,
    "protein": 14.1,
    "carbs": 6,
    "sugar": 4,
    "fat": 63.5,
    "fiber": 6.9,
    "portionName": "1 Portion",
    "portionGrams": 30,
    "aliases": [
      "Haselnüsse"
    ]
  },
  {
    "code": "14-811",
    "name": "Cashewkerne, natur",
    "category": "Fette & Nüsse",
    "sourceName": "Cashew nuts, kernel only, plain",
    "kcal": 573,
    "protein": 17.7,
    "carbs": 18.1,
    "sugar": 4.6,
    "fat": 48.2,
    "fiber": null,
    "portionName": "1 Portion",
    "portionGrams": 30,
    "aliases": [
      "Cashewkerne"
    ]
  },
  {
    "code": "14-877",
    "name": "Erdnüsse, natur, ungesalzen",
    "category": "Fette & Nüsse",
    "sourceName": "Peanuts, kernel only, plain, unsalted",
    "kcal": 564,
    "protein": 25.8,
    "carbs": 12.5,
    "sugar": 6.2,
    "fat": 46,
    "fiber": null,
    "portionName": "1 Portion",
    "portionGrams": 30,
    "aliases": [
      "Erdnüsse, ungesalzen"
    ]
  },
  {
    "code": "14-842",
    "name": "Kürbiskerne",
    "category": "Fette & Nüsse",
    "sourceName": "Pumpkin seeds",
    "kcal": 565,
    "protein": 24.4,
    "carbs": 15.2,
    "sugar": 1.1,
    "fat": 45.6,
    "fiber": null,
    "portionName": "1 Portion",
    "portionGrams": 30
  },
  {
    "code": "14-845",
    "name": "Sonnenblumenkerne",
    "category": "Fette & Nüsse",
    "sourceName": "Sunflower seeds",
    "kcal": 576,
    "protein": 19.8,
    "carbs": 18.6,
    "sugar": 1.7,
    "fat": 47.5,
    "fiber": null,
    "portionName": "1 Portion",
    "portionGrams": 30
  }
];
