import { useCallback, useRef, useState } from "react";
import { streamJsonPost } from "../lib/api.js";

/**
 * status: "idle" | "streaming" | "choosing" | "done" | "error"
 *
 * "choosing" sits between a completed /generate-recipe stream and the user
 * picking one of the 2-3 returned variations. If the model only returns one
 * usable variation, we skip straight to "done" rather than forcing a picker
 * with a single option.
 *
 * Race-condition safety: every call gets an incrementing requestId. If a
 * newer request starts before an older one resolves, the old controller is
 * aborted AND its callbacks check requestId before touching state — belt
 * and suspenders, since abort() racing the final chunk is possible.
 *
 * Version tracking: `versionsRef`/`versionIndexRef` mirror the `versions`/
 * `versionIndex` state exactly, updated synchronously alongside every
 * setState call. `run()` reads from the refs (always current) rather than
 * from closed-over state, so it doesn't need versionIndex in its dependency
 * array and can't act on a stale value if state changed between when the
 * callback was created and when the async response actually arrives.
 */
export function useRecipeGeneration() {
  const [status, setStatus] = useState("idle");
  const [streamedText, setStreamedText] = useState("");
  const [variations, setVariations] = useState([]);
  const [recipe, setRecipe] = useState(null);
  const [error, setError] = useState(null);

  const [versions, setVersions] = useState([]);
  const [versionIndex, setVersionIndex] = useState(-1);
  const versionsRef = useRef([]);
  const versionIndexRef = useRef(-1);

  function commitVersions(nextVersions, nextIndex) {
    versionsRef.current = nextVersions;
    versionIndexRef.current = nextIndex;
    setVersions(nextVersions);
    setVersionIndex(nextIndex);
  }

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
      onRetry: () => {
        if (requestIdRef.current !== myId) return;
        setStreamedText("");
      },
      onDone: (event) => {
        if (requestIdRef.current !== myId) return;

        if (mode === "generate") {
          const options = event.recipes ?? [];
          if (options.length <= 1) {
            const only = options[0];
            setRecipe(only);
            commitVersions(only ? [only] : [], only ? 0 : -1);
            setStatus(only ? "done" : "error");
            if (!only) setError({ code: "empty", message: "No usable recipe came back." });
          } else {
            setVariations(options);
            setStatus("choosing");
          }
        } else {
          const nextRecipe = event.recipe;
          setRecipe(nextRecipe);
          setStatus("done");
          const truncated = versionsRef.current.slice(0, versionIndexRef.current + 1);
          const next = [...truncated, nextRecipe];
          commitVersions(next, next.length - 1);
        }
      },
      onError: (err) => {
        if (requestIdRef.current !== myId) return;
        setError(err);
        setStatus("error");
      },
    });

    controllerRef.current = controller;
  }, []);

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

  const selectVariation = useCallback((chosenRecipe) => {
    setRecipe(chosenRecipe);
    commitVersions([chosenRecipe], 0);
    setStatus("done");
  }, []);

  const backToVariations = useCallback(() => {
    setVariations((current) => {
      if (current.length > 0) setStatus("choosing");
      return current;
    });
  }, []);

  const undo = useCallback(() => {
    const idx = versionIndexRef.current;
    if (idx <= 0) return;
    const nextIdx = idx - 1;
    versionIndexRef.current = nextIdx;
    setVersionIndex(nextIdx);
    setRecipe(versionsRef.current[nextIdx]);
  }, []);

  const redo = useCallback(() => {
    const idx = versionIndexRef.current;
    if (idx >= versionsRef.current.length - 1) return;
    const nextIdx = idx + 1;
    versionIndexRef.current = nextIdx;
    setVersionIndex(nextIdx);
    setRecipe(versionsRef.current[nextIdx]);
  }, []);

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
    setVariations([]);
    commitVersions([existingRecipe], 0);
  }, []);

  const reset = useCallback(() => {
    controllerRef.current?.abort();
    requestIdRef.current++;
    setStatus("idle");
    setStreamedText("");
    setRecipe(null);
    setError(null);
    setVariations([]);
    commitVersions([], -1);
  }, []);

  return {
    status,
    streamedText,
    variations,
    recipe,
    error,
    generate,
    refine,
    selectVariation,
    backToVariations,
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
