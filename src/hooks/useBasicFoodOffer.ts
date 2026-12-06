import {useEffect, useState} from 'react';
import type {Food} from '../db';
import {shouldOfferBasicFoods} from '../basicFoodsDb';

export function useBasicFoodOffer(ready: boolean, foods: Food[]) {
  const [offer, setOffer] = useState(false);
  useEffect(() => {
    if (!ready) return;
    let active = true;
    const refresh = () => {void shouldOfferBasicFoods().then(value => {if (active) setOffer(value);}).catch(() => {if (active) setOffer(false);});};
    refresh();window.addEventListener('nutrition-backup-restored', refresh);
    return () => {active = false;window.removeEventListener('nutrition-backup-restored', refresh);};
  }, [ready, foods]);
  return {offer, hide: () => setOffer(false)};
}
