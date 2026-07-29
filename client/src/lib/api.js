/**
 * Plain (non-streaming) JSON POST — used for quick request/response calls
 * like photo ingredient identification, where there's nothing meaningful
 * to stream. Throws a structured { code, message } error on failure.
 */
export async function postJson(url, body) {
  let response;
  try {
    response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch {
    throw { code: "network", message: "Couldn't reach the server. Is it running?" };
  }

  let data;
  try {
    data = await response.json();
  } catch {
    throw { code: "http_error", message: `Server returned an unreadable response (${response.status}).` };
  }

  if (!response.ok) {
    throw { code: data.code || "http_error", message: data.message || data.error || `Server error (${response.status}).` };
  }

  return data;
}

/**
 * Posts to an NDJSON streaming endpoint and invokes callbacks as lines arrive.
 * Each line is a JSON object: {type: "delta"|"done"|"error", ...}.
 * Returns an AbortController so the caller can cancel a stale request.
 */
export function streamJsonPost(url, body, { onDelta, onDone, onError, onRetry }) {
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
      let code = "http_error";
      try {
        const parsed = await response.json();
        if (parsed?.error) message = parsed.error;
        if (parsed?.code) code = parsed.code;
      } catch {
        /* body wasn't JSON; keep defaults */
      }
      onError({ code, message });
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
          else if (event.type === "retry") onRetry?.();
          else if (event.type === "done") onDone(event);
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
