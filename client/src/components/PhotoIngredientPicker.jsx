import { useEffect, useRef, useState } from "react";
import { resizeImageFile } from "../lib/imageResize.js";
import { postJson } from "../lib/api.js";
import Mascot from "./Mascot.jsx";

const FRIENDLY = {
  missing_key: "Server isn't configured with an API key yet.",
  timeout: "That took too long — try again.",
  network: "Couldn't reach the server.",
  rate_limited: "Rate limit hit. Wait a few minutes and retry.",
  upstream_error: "The model provider had an issue.",
  empty: "Got an empty response — worth a retry.",
  malformed_json: "Couldn't read the model's response.",
  invalid_shape: "Unexpected response shape.",
  // No "http_error" entry — see ErrorState.jsx for why.
};

export default function PhotoIngredientPicker({ onDetected, disabled }) {
  const inputRef = useRef(null);
  const previewUrlRef = useRef(null);
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);

  // Revoke the last blob URL whenever we replace it, and on unmount —
  // otherwise every photo tried in a session leaks its blob URL.
  useEffect(() => {
    return () => {
      if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
    };
  }, []);

  function setPreview(file) {
    if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
    const url = URL.createObjectURL(file);
    previewUrlRef.current = url;
    setPreviewUrl(url);
  }

  async function handleFile(file) {
    if (!file) return;
    setStatus("reading");
    setError(null);
    setPreview(file);

    try {
      const { base64, mimeType } = await resizeImageFile(file);
      const result = await postJson("/api/identify-ingredients", { imageBase64: base64, mimeType });
      setStatus("idle");
      if (result.ingredients.length === 0) {
        setError({ code: "empty_result", message: "Couldn't spot any ingredients in that photo — try a clearer shot or add them by hand." });
      } else {
        onDetected(result.ingredients);
      }
    } catch (err) {
      setStatus("error");
      setError(err);
    }
  }

  return (
    <div className="photo-picker">
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="visually-hidden"
        onChange={(e) => handleFile(e.target.files?.[0])}
        onClick={(e) => {
          // Without this, re-picking the exact same file after an error
          // wouldn't fire onChange at all (browsers only fire it on a
          // value change, and selecting an identical path isn't one).
          e.target.value = "";
        }}
      />
      <button
        type="button"
        className="photo-picker__btn"
        onClick={() => inputRef.current?.click()}
        disabled={disabled || status === "reading"}
      >
        {status === "reading" ? (
          <>
            <Mascot pose="thinking" size={20} className="photo-picker__mascot" />
            Looking at your photo…
          </>
        ) : (
          <>📷 Scan a photo instead</>
        )}
      </button>

      {previewUrl && status !== "reading" && (
        <div className="photo-picker__preview">
          <img src={previewUrl} alt="" />
          {error && (
            <p className="photo-picker__error">
              {FRIENDLY[error.code] || error.message}{" "}
              <button type="button" onClick={() => inputRef.current?.click()}>
                try another photo
              </button>
            </p>
          )}
        </div>
      )}
    </div>
  );
}
