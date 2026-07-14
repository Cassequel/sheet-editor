import { useCallback, useReducer } from 'react';
import type { Annotation } from '../types';

const MAX_HISTORY = 50;

interface HistoryState {
  past: Annotation[][];
  present: Annotation[];
  future: Annotation[][];
}

type Action =
  | { type: 'add'; annotation: Annotation }
  | { type: 'update'; id: string; patch: Partial<Annotation> }
  | { type: 'remove'; id: string }
  | { type: 'clear' }
  | { type: 'restore'; annotations: Annotation[] }
  | { type: 'undo' }
  | { type: 'redo' };

function pushHistory(state: HistoryState, next: Annotation[]): HistoryState {
  const past = [...state.past, state.present].slice(-MAX_HISTORY);
  return { past, present: next, future: [] };
}

function reducer(state: HistoryState, action: Action): HistoryState {
  switch (action.type) {
    case 'add':
      return pushHistory(state, [...state.present, action.annotation]);
    case 'update':
      return pushHistory(
        state,
        state.present.map((a) =>
          a.id === action.id ? ({ ...a, ...action.patch } as Annotation) : a,
        ),
      );
    case 'remove':
      return pushHistory(
        state,
        state.present.filter((a) => a.id !== action.id),
      );
    case 'clear':
      return pushHistory(state, []);
    case 'restore':
      return { past: [], present: action.annotations, future: [] };
    case 'undo': {
      if (state.past.length === 0) return state;
      const previous = state.past[state.past.length - 1];
      return {
        past: state.past.slice(0, -1),
        present: previous,
        future: [state.present, ...state.future],
      };
    }
    case 'redo': {
      if (state.future.length === 0) return state;
      const [next, ...rest] = state.future;
      return {
        past: [...state.past, state.present],
        present: next,
        future: rest,
      };
    }
  }
}

const initialState: HistoryState = { past: [], present: [], future: [] };

export function useAnnotations(initial: Annotation[] = []) {
  const [state, dispatch] = useReducer(reducer, {
    ...initialState,
    present: initial,
  });

  const add = useCallback((annotation: Annotation) => dispatch({ type: 'add', annotation }), []);
  const update = useCallback(
    (id: string, patch: Partial<Annotation>) => dispatch({ type: 'update', id, patch }),
    [],
  );
  const remove = useCallback((id: string) => dispatch({ type: 'remove', id }), []);
  const clear = useCallback(() => dispatch({ type: 'clear' }), []);
  const restore = useCallback(
    (annotations: Annotation[]) => dispatch({ type: 'restore', annotations }),
    [],
  );
  const undo = useCallback(() => dispatch({ type: 'undo' }), []);
  const redo = useCallback(() => dispatch({ type: 'redo' }), []);

  return {
    annotations: state.present,
    add,
    update,
    remove,
    clear,
    restore,
    undo,
    redo,
    canUndo: state.past.length > 0,
    canRedo: state.future.length > 0,
  };
}
