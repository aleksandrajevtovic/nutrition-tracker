import {useEffect, useState} from 'react';

export function useMealCollapse(date: string) {
  const [folded, setFolded] = useState({date, meals: new Set<string>()});
  useEffect(() => {setFolded({date, meals: new Set<string>()});}, [date]);

  const expandMeal = (meal: string) => setFolded(previous => {
    if (previous.date !== date || !previous.meals.has(meal)) return previous;
    const meals = new Set(previous.meals);
    meals.delete(meal);
    return {date, meals};
  });
  const toggleMeal = (meal: string) => setFolded(previous => {
    const meals = new Set(previous.date === date ? previous.meals : []);
    if (meals.has(meal)) meals.delete(meal); else meals.add(meal);
    return {date, meals};
  });

  return {collapsedMeals: folded.date === date ? folded.meals : new Set<string>(), expandMeal, toggleMeal};
}
