"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  createInitialFlow3State,
  flow3Reducer,
  type Flow3Action,
  type Flow3State,
} from "./result-flow-model";
import {
  flow3StorageKey,
  parseStoredFlow3State,
  serializeFlow3State,
} from "./synthetic-flow-storage";

type Flow3ContextValue = {
  state: Flow3State;
  dispatch: (action: Flow3Action) => void;
  hydrated: boolean;
};

const Flow3Context = createContext<Flow3ContextValue | null>(null);

export function Flow3Provider({
  projectId,
  children,
}: {
  projectId: string;
  children: ReactNode;
}) {
  const [state, setState] = useState(() => createInitialFlow3State(projectId));
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const stored = parseStoredFlow3State(
        sessionStorage.getItem(flow3StorageKey(projectId)),
        projectId,
      );
      if (stored) setState(stored);
      setHydrated(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [projectId]);

  useEffect(() => {
    if (!hydrated) return;
    sessionStorage.setItem(flow3StorageKey(projectId), serializeFlow3State(state));
  }, [hydrated, projectId, state]);

  const dispatch = useCallback((action: Flow3Action) => {
    setState((current) => flow3Reducer(current, action));
  }, []);

  const value = useMemo(
    () => ({ state, dispatch, hydrated }),
    [dispatch, hydrated, state],
  );

  return <Flow3Context.Provider value={value}>{children}</Flow3Context.Provider>;
}

export function useFlow3(): Flow3ContextValue {
  const value = useContext(Flow3Context);
  if (!value) throw new Error("useFlow3 must be used inside Flow3Provider");
  return value;
}
