import { useCallback, useEffect, useMemo, useState } from "react";
import IngredientInput from "./components/IngredientInput.jsx";
import LoadingTicket from "./components/LoadingTicket.jsx";
import ErrorState from "./components/ErrorState.jsx";
import EmptyState from "./components/EmptyState.jsx";
import RecipeTicket from "./components/RecipeTicket.jsx";
import HistoryDrawer from "./components/HistoryDrawer.jsx";
import ThemeToggle from "./components/ThemeToggle.jsx";
import ShortcutsModal from "./components/ShortcutsModal.jsx";
import ToastStack from "./components/ToastStack.jsx";
import { showToast } from "./lib/toast.js";
import { useRecipeGeneration } from "./hooks/useRecipeGeneration.js";
import { loadSessions, saveSession, deleteSession } from "./lib/sessions.js";
import "./App.css";

function getInitialTheme() {
  const stored = localStorage.getItem("fridge-to-recipe:theme");
  if (stored === "light" || stored === "dark") return stored;
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export default function App() {
  const {
    status,
    streamedText,
    recipe,
    error,
    generate,
    refine,
    cancel,
    loadRecipe,
    undo,
    redo,
    canUndo,
    canRedo,
  } = useRecipeGeneration();

  const [theme, setTheme] = useState(getInitialTheme);
  const [servings, setServings] = useState(4);
  const [checked, setChecked] = useState({});
  const [sessions, setSessions] = useState(() => loadSessions());
  const [historyOpen, setHistoryOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [lastInputs, setLastInputs] = useState({ ingredientsText: "", dietaryNote: "" });

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("fridge-to-recipe:theme", theme);
  }, [theme]);

  // Persist every successfully completed recipe (initial generation or a
  // refinement) to local history.
  useEffect(() => {
    if (status === "done" && recipe) {
      const session = { id: `${Date.now()}`, savedAt: Date.now(), recipe };
      saveSession(session);
      setSessions(loadSessions());
    }
  }, [status, recipe]);

  // Servings should reset to the model's base only on a brand-new recipe,
  // not on every refinement (so scaling choices survive edits).
  const [lastTitle, setLastTitle] = useState(null);
  useEffect(() => {
    if (status === "done" && recipe && recipe.title !== lastTitle) {
      setServings(recipe.servings);
      setChecked({});
      setLastTitle(recipe.title);
    }
  }, [status, recipe, lastTitle]);

  const handleGenerate = useCallback(
    (ingredientsText, dietaryNote) => {
      setLastInputs({ ingredientsText, dietaryNote });
      generate(ingredientsText, dietaryNote);
    },
    [generate]
  );

  const handleRetry = useCallback(() => {
    if (lastInputs.ingredientsText) generate(lastInputs.ingredientsText, lastInputs.dietaryNote);
  }, [generate, lastInputs]);

  const handleRefine = useCallback(
    (instruction) => {
      if (recipe) refine(recipe, instruction);
    },
    [recipe, refine]
  );

  const handleApplySwap = useCallback(
    (swap) => {
      showToast(`Swapping in ${swap.suggestion}…`);
      handleRefine(`Swap ${swap.ingredientName} for ${swap.suggestion}.`);
    },
    [handleRefine]
  );

  const toggleIngredient = useCallback((id) => setChecked((c) => ({ ...c, [id]: !c[id] })), []);
  const toggleStep = useCallback((id) => setChecked((c) => ({ ...c, [id]: !c[id] })), []);

  const isBusy = status === "streaming";

  // Global keyboard shortcuts. Ignored while typing in a text field, except
  // for the handful of chords (Cmd/Ctrl-based) that are safe everywhere.
  useEffect(() => {
    function onKeyDown(e) {
      const target = e.target;
      const isTyping = target.tagName === "INPUT" || target.tagName === "TEXTAREA";
      const mod = e.metaKey || e.ctrlKey;

      if (mod && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (e.shiftKey) redo();
        else undo();
        return;
      }
      if (e.key === "Escape") {
        setShortcutsOpen(false);
        setHistoryOpen(false);
        return;
      }
      if (isTyping) return;

      if (e.key === "g") {
        document.getElementById("ingredients")?.focus();
      } else if (e.key === "/") {
        e.preventDefault();
        document.getElementById("refine-input")?.focus();
      } else if (e.key === "h") {
        setHistoryOpen((v) => !v);
      } else if (e.key === "?") {
        setShortcutsOpen((v) => !v);
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [undo, redo]);

  const mainContent = useMemo(() => {
    if (status === "streaming") return <LoadingTicket streamedText={streamedText} onCancel={cancel} />;
    if (status === "error") return <ErrorState error={error} onRetry={handleRetry} />;
    if (status === "done" && recipe) {
      return (
        <RecipeTicket
          recipe={recipe}
          onRefine={handleRefine}
          refining={isBusy}
          checked={checked}
          onToggleIngredient={toggleIngredient}
          onToggleStep={toggleStep}
          servings={servings}
          onServingsChange={setServings}
          onApplySwap={handleApplySwap}
          onUndo={undo}
          onRedo={redo}
          canUndo={canUndo}
          canRedo={canRedo}
        />
      );
    }
    return <EmptyState />;
  }, [status, streamedText, recipe, error, checked, servings, isBusy, cancel, handleRetry, handleRefine, handleApplySwap, toggleIngredient, toggleStep, undo, redo, canUndo, canRedo]);

  return (
    <div className="app">
      <a className="skip-link" href="#main-content">
        Skip to recipe
      </a>
      <header className="app__topbar">
        <span className="app__brand mono">fridge → recipe</span>
        <div className="app__topbar-actions">
          <button type="button" className="btn btn--ghost app__shortcuts-btn" onClick={() => setShortcutsOpen(true)} aria-label="Keyboard shortcuts">
            <span className="mono">?</span>
          </button>
          <button type="button" className="btn btn--ghost app__history-btn" onClick={() => setHistoryOpen(true)}>
            History {sessions.length > 0 && <span className="mono">({sessions.length})</span>}
          </button>
          <ThemeToggle theme={theme} onToggle={() => setTheme((t) => (t === "dark" ? "light" : "dark"))} />
        </div>
      </header>

      <main className="app__layout" id="main-content">
        <div className="app__pad-col">
          <IngredientInput
            onSubmit={handleGenerate}
            disabled={isBusy}
            initialIngredients={lastInputs.ingredientsText}
            initialNote={lastInputs.dietaryNote}
          />
        </div>
        <div className="app__ticket-col">{mainContent}</div>
      </main>

      <HistoryDrawer
        sessions={sessions}
        open={historyOpen}
        onClose={() => setHistoryOpen(false)}
        onSelect={(session) => {
          loadRecipe(session.recipe);
          setServings(session.recipe.servings);
          setChecked({});
          setLastTitle(session.recipe.title);
          setHistoryOpen(false);
        }}
        onDelete={(id) => {
          deleteSession(id);
          setSessions(loadSessions());
        }}
      />

      {shortcutsOpen && <ShortcutsModal onClose={() => setShortcutsOpen(false)} />}
      <ToastStack />
    </div>
  );
}
