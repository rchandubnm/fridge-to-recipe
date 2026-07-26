import { useCallback, useRef, useState } from "react";
import { streamJsonPost } from "../lib/api.js";

/**
 * status: "idle" | "streaming" | "done" | "error"
 *
 * Race-condition safety: every call gets an incrementing requestId. If a
 * newer request starts before an older one resolves, the old controller is
 * aborted AND its callbacks check requestId before touching state — belt
 * and suspenders, since abort() racing the final chunk is possible.
 */
export function useRecipeGeneration() {
  const [status, setStatus] = useState("idle");
  const [streamedText, setStreamedText] = useState("");
  const [recipe, setRecipe] = useState(null);
  const [error, setError] = useState(null);

  // Version history for undo/redo through refinements. `versions[versionIndex]`
  // always mirrors `recipe` while status is "done" — kept as a separate stack
  // rather than deriving `recipe` from it so mid-stream state stays simple.
  const [versions, setVersions] = useState([]);
  const [versionIndex, setVersionIndex] = useState(-1);

  const requestIdRef = useRef(0);
  const controllerRef = useRef(null);

  const run = useCallback((url, body, mode) => {
    controllerRef.current?.abort();
    const myId = ++requestIdRef.current;

    setStatus("streaming");
    setStreamedText("");
    setError(null);

    const controller = streamJsonPost(url, body, {
      onDelta: (chunk) => {
        if (requestIdRef.current !== myId) return;
        setStreamedText((prev) => prev + chunk);
      },
      onDone: (nextRecipe) => {
        if (requestIdRef.current !== myId) return;
        setRecipe(nextRecipe);
        setStatus("done");
        if (mode === "generate") {
          setVersions([nextRecipe]);
          setVersionIndex(0);
        } else {
          setVersions((prev) => {
            const truncated = prev.slice(0, versionIndex + 1);
            const next = [...truncated, nextRecipe];
            setVersionIndex(next.length - 1);
            return next;
          });
        }
      },
      onError: (err) => {
        if (requestIdRef.current !== myId) return;
        setError(err);
        setStatus("error");
      },
    });

    controllerRef.current = controller;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [versionIndex]);

  const generate = useCallback(
    (ingredientsText, dietaryNote) => {
      run("/api/generate-recipe", { ingredientsText, dietaryNote }, "generate");
    },
    [run]
  );

  const refine = useCallback(
    (currentRecipe, instruction) => {
      run("/api/refine-recipe", { recipe: currentRecipe, instruction }, "refine");
    },
    [run]
  );

  const undo = useCallback(() => {
    setVersionIndex((idx) => {
      if (idx <= 0) return idx;
      const nextIdx = idx - 1;
      setRecipe(versions[nextIdx]);
      return nextIdx;
    });
  }, [versions]);

  const redo = useCallback(() => {
    setVersionIndex((idx) => {
      if (idx >= versions.length - 1) return idx;
      const nextIdx = idx + 1;
      setRecipe(versions[nextIdx]);
      return nextIdx;
    });
  }, [versions]);

  const canUndo = versionIndex > 0;
  const canRedo = versionIndex >= 0 && versionIndex < versions.length - 1;

  const cancel = useCallback(() => {
    controllerRef.current?.abort();
    requestIdRef.current++; // invalidate in-flight callbacks
    setStatus((s) => (s === "streaming" ? "idle" : s));
  }, []);

  const loadRecipe = useCallback((existingRecipe) => {
    controllerRef.current?.abort();
    requestIdRef.current++;
    setRecipe(existingRecipe);
    setStatus("done");
    setError(null);
    setStreamedText("");
    setVersions([existingRecipe]);
    setVersionIndex(0);
  }, []);

  const reset = useCallback(() => {
    controllerRef.current?.abort();
    requestIdRef.current++;
    setStatus("idle");
    setStreamedText("");
    setRecipe(null);
    setError(null);
    setVersions([]);
    setVersionIndex(-1);
  }, []);

  return {
    status,
    streamedText,
    recipe,
    error,
    generate,
    refine,
    cancel,
    loadRecipe,
    reset,
    undo,
    redo,
    canUndo,
    canRedo,
    versionCount: versions.length,
    versionIndex,
  };
}
