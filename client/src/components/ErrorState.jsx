import Mascot from "./Mascot.jsx";

const FRIENDLY = {
  missing_key: "The server isn't configured with an API key yet.",
  timeout: "That took too long. The kitchen might be busy — try again.",
  network: "Couldn't reach the server. Check your connection.",
  rate_limited: "Hit the rate limit. Give it a few minutes and retry.",
  upstream_error: "The model provider had an issue on their end.",
  empty: "Got an empty response back. Worth a retry.",
  malformed_json: "The model's response wasn't valid JSON, even after a retry.",
  invalid_shape: "The model's response didn't match the recipe format, even after a retry.",
  stream_interrupted: "The connection dropped partway through.",
  // Deliberately no entry for "http_error" — that code is a generic bucket
  // for errors without their own category (rate limits, malformed request
  // bodies, oversized payloads, CORS rejections), so error.message already
  // *is* the specific, useful text from the server. Hardcoding a generic
  // override here would discard better information than it provides.
};

export default function ErrorState({ error, onRetry }) {
  const message = FRIENDLY[error?.code] || error?.message || "Something went wrong.";
  return (
    <div className="ticket ticket--error" role="alert">
      <div className="ticket__torn" aria-hidden="true" />
      <div className="ticket__body">
        <Mascot pose="oops" size={80} className="error-mascot" />
        <h2>Dropped the pan</h2>
        <p>{message}</p>
        {error?.detail && <p className="mono error-detail">{error.detail}</p>}
        <button type="button" className="btn btn--primary" onClick={onRetry}>
          Try again
        </button>
      </div>
    </div>
  );
}
