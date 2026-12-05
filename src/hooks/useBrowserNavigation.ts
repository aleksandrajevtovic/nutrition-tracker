import {createContext, useCallback, useEffect, useRef} from 'react';
import {validDate} from '../weight';

export type AppRoute = {tab: 'today' | 'week' | 'foods' | 'planning' | 'settings'; date: string};
type CloseDialog = () => boolean | void;
type NavigationEntry = {session: string; index: number; route: AppRoute; modal: boolean};
const stateKey = 'nutritionTrackerNavigation';
function savedNavigation(): NavigationEntry | undefined {
  if (typeof window === 'undefined') return;
  const entry = window.history.state?.[stateKey];
  if (entry && typeof entry.session === 'string' && Number.isSafeInteger(entry.index) && entry.index >= 0 &&
    ['today', 'week', 'foods', 'planning', 'settings'].includes(entry.route?.tab) && validDate(entry.route?.date) && typeof entry.modal === 'boolean') return entry;
}
export const initialNavigationRoute = () => savedNavigation()?.route;
export const DialogBackContext = createContext<(close: CloseDialog) => () => void>(() => () => {});

// Store only navigation in browser history. Form values remain in their existing draft stores.
export function useBrowserNavigation(route: AppRoute, onRoute: (route: AppRoute) => void, canLeave: () => boolean) {
  const initial = useRef(savedNavigation());
  const session = useRef(initial.current?.session ?? crypto.randomUUID());
  const current = useRef<NavigationEntry>({session: session.current, index: initial.current?.index ?? 0, route, modal: false});
  const latest = useRef({route, onRoute, canLeave});latest.current = {route, onRoute, canLeave};
  const dialogs = useRef(new Map<symbol, CloseDialog>());
  const initialized = useRef(false);
  const moving = useRef(false);
  const pendingRoute = useRef<AppRoute | undefined>(undefined);
  const queued = useRef(false);
  const write = useCallback((entry: NavigationEntry, push: boolean) => {
    window.history[push ? 'pushState' : 'replaceState']({...window.history.state, [stateKey]: entry}, '');
    current.current = entry;
  }, []);
  const syncDialogs = useCallback(() => {
    if (queued.current) return;
    queued.current = true;
    queueMicrotask(() => {
      queued.current = false;
      if (!initialized.current || moving.current) return;
      if (dialogs.current.size && !current.current.modal) write({...current.current, index: current.current.index + 1, modal: true}, true);
      else if (!dialogs.current.size && current.current.modal) {moving.current = true;window.history.back();}
    });
  }, [write]);
  const registerDialog = useCallback((close: CloseDialog) => {
    const id = Symbol();dialogs.current.set(id, close);syncDialogs();
    return () => {dialogs.current.delete(id);syncDialogs();};
  }, [syncDialogs]);
  const navigate = useCallback((next: AppRoute) => {
    if (moving.current) {pendingRoute.current = next;return;}
    if (next.tab === current.current.route.tab && next.date === current.current.route.date) return;
    write({session: session.current, index: current.current.index + 1, route: next, modal: false}, true);
    latest.current.onRoute(next);
  }, [write]);

  useEffect(() => {
    initialized.current = true;
    write({...current.current, route: latest.current.route, modal: false}, false);
    syncDialogs();
    const pop = (event: PopStateEvent) => {
      const target = event.state?.[stateKey] as NavigationEntry | undefined;
      if (!target || target.session !== session.current) return;
      if (moving.current) {
        current.current = target;moving.current = false;
        const pending = pendingRoute.current;pendingRoute.current = undefined;
        if (pending) navigate(pending);
        syncDialogs();return;
      }
      const previous = current.current;
      const restore = () => {
        const distance = previous.index - target.index;
        if (distance) {moving.current = true;window.history.go(distance);}
        else write(previous, false);
      };
      const top = [...dialogs.current.entries()].at(-1);
      if (top && previous.modal) {
        if (top[1]() === false) {restore();return;}
        dialogs.current.delete(top[0]);
        // Back closes the current dialog before navigating to another app area.
        write({...target, route: previous.route, modal: false}, false);
        syncDialogs();return;
      }
      if (!latest.current.canLeave()) {restore();return;}
      // Forward must not resurrect a saved/discarded dialog with stale form values.
      write({...target, modal: false}, false);
      latest.current.onRoute(target.route);
    };
    window.addEventListener('popstate', pop);
    return () => {initialized.current = false;window.removeEventListener('popstate', pop);};
  }, [syncDialogs, write, navigate]);
  return {navigate, registerDialog};
}
