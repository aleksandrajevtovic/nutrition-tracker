import {useEffect, useRef, useState, type RefObject} from 'react';
import type {Entry} from '../db';
import {scrollToRevealed} from './useScrollReveal';

export function useSavedEntryFeedback(container: RefObject<HTMLElement | null>, date: string, editing: boolean) {
  const [request, setRequest] = useState<Pick<Entry, 'id' | 'date'>>();
  const handled = useRef<typeof request>(undefined);
  useEffect(() => {
    if (!request || handled.current === request) return;
    handled.current = request;
    if (request.date !== date || editing) return;
    let target: HTMLElement | undefined, timer: ReturnType<typeof setTimeout> | undefined;
    const frame = window.requestAnimationFrame(() => {
      target = [...(container.current?.querySelectorAll<HTMLElement>('[data-entry-id]') ?? [])].find(element => element.dataset.entryId === request.id);
      if (!target?.getClientRects().length) return;
      scrollToRevealed(target);
      target.focus({preventScroll:true});
      target.classList.add('diary-entry--saved');
      timer = setTimeout(() => target?.classList.remove('diary-entry--saved'), 2400);
    });
    return () => {window.cancelAnimationFrame(frame);clearTimeout(timer);target?.classList.remove('diary-entry--saved');};
  }, [container, date, editing, request]);
  return (entry: Entry) => setRequest({id:entry.id, date:entry.date});
}
