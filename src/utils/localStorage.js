export const loadState = () => {
  try {
    if (typeof window === "undefined") {
      return undefined;
    }
    const serializedState = localStorage.getItem("reduxState");
    if (serializedState === null) {
      return undefined;
    }

    const state = JSON.parse(serializedState);

    if (state.redux && !state._migrated) {
      const migratedState = {
        theme: { mode: state.redux.theme || "light" },
        cart: {
          items: state.redux.items || [],
          total: (state.redux.items || []).reduce(
            (sum, item) => sum + (item.price || 0) * (item.quantity || 0),
            0
          ),
        },
      };

      saveState(migratedState);

      return migratedState;
    }

    if (state._migrated) {
      const { _migrated, ...cleanState } = state;
      return cleanState;
    }

    return state;
  } catch {
    return [];
  }
};

export const saveState = (state) => {
  try {
    if (typeof window === "undefined") {
      return;
    }
    const serializedState = JSON.stringify(state);
    localStorage.setItem("reduxState", serializedState);
  } catch {}
};
