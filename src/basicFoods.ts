import type {Food} from './db';
import {basicFoodData} from './data/basicFoodData';

export type BasicFoodDefinition = Pick<Food, 'name' | 'kcal' | 'protein' | 'carbs' | 'sugar' | 'fat' | 'fiber' | 'portionName' | 'portionGrams' | 'pieceGrams' | 'sliceGrams' | 'portions'> & {
  code: string; category: string; sourceName: string; aliases?: string[];
};
export const basicFoods = basicFoodData;
export const basicFoodSourceUrl = 'https://www.gov.uk/government/publications/composition-of-foods-integrated-dataset-cofid';
export const basicFoodLicenceUrl = 'https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/';
export const basicFoodOfferKey = 'basic-foods-offer-v1';
export const basicFoodId = (code: string) => `basic:cofid-2021:${code}`;
const normalizedName = (name: string) => name.normalize('NFKD').replace(/\p{M}/gu, '').toLocaleLowerCase('de-DE').replace(/ß/g, 'ss').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

export function existingBasicFood(definition: BasicFoodDefinition, foods: Food[]) {
  const names = new Set([definition.name, ...(definition.aliases ?? [])].map(normalizedName));
  return foods.find(food => food.id === basicFoodId(definition.code) || food.basicFood?.code === definition.code || names.has(normalizedName(food.name)));
}
export function createBasicFood(definition: BasicFoodDefinition, createdAt = new Date().toISOString()): Food {
  const {code, category: _category, sourceName: _sourceName, aliases: _aliases, ...values} = structuredClone(definition);
  return {...values, id: basicFoodId(code), brand: '', createdAt, nutritionReference: {unit:'g',amount:100}, basicFood: {dataset:'cofid-2021',code}};
}
