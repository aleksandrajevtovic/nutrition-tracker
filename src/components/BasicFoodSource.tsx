import type {Food} from '../db';
import {basicFoodLicenceUrl, basicFoodSourceUrl} from '../basicFoods';

export default function BasicFoodSource({food}: {food: Food}) {
  if (!food.basicFood) return null;
  return <small className="food-source">Grundlage: <a href={basicFoodSourceUrl} target="_blank" rel="noreferrer">CoFID 2021</a> · Code {food.basicFood.code} · <a href={basicFoodLicenceUrl} target="_blank" rel="noreferrer">OGL v3.0</a><br/>Referenzwerte; eigene Änderungen sind möglich. Portionsgewichte sind Richtwerte.</small>;
}
