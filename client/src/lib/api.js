/**
 * Posts to an NDJSON streaming endpoint and invokes callbacks as lines arrive.
 * Each line is a JSON object: {type: "delta"|"done"|"error", ...}.
 * Returns an AbortController so the caller can cancel a stale request.
 */
export function streamJsonPost(url, body, { onDelta, onDone, onError }) {
  const controller = new AbortController();

  (async () => {
    let response;
    try {
      response = await fetch(url, {
        method: "POST",
        signal: controller.signal,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
    } catch (err) {
      if (err.name === "AbortError") return; // caller cancelled; not an error to surface
      onError({ code: "network", message: "Couldn't reach the server. Is it running?" });
      return;
    }

    if (!response.ok) {
      let message = `Server error (${response.status}).`;
      try {
        const parsed = await response.json();
        if (parsed?.error) message = parsed.error;
      } catch {
        /* body wasn't JSON; keep default message */
      }
      onError({ code: "http_error", message });
      return;
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";

    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";

        for (const line of lines) {
          if (!line.trim()) continue;
          let event;
          try {
            event = JSON.parse(line);
          } catch {
            continue; // skip a malformed line rather than killing the whole stream
          }
          if (event.type === "delta") onDelta(event.text);
          else if (event.type === "done") onDone(event.recipe);
          else if (event.type === "error") onError(event);
        }
      }
    } catch (err) {
      if (err.name === "AbortError") return;
      onError({ code: "stream_interrupted", message: "Connection dropped mid-response. Please try again." });
    }
  })();

  return controller;
}
