import { useEffect, useState } from "react";

export default function ProviderBadge() {
  const [provider, setProvider] = useState(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/health")
      .then((r) => r.json())
      .then((data) => {
        if (!cancelled) setProvider(data.provider);
      })
      .catch(() => {
        /* server not reachable yet — badge just stays hidden, no need to alarm the user over this */
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (!provider) return null;

  return (
    <span
      className={`provider-badge provider-badge--${provider}`}
      title={`Model calls are going to ${provider}`}
      aria-label={`Using ${provider === "ollama" ? "local Ollama" : "cloud Groq"} model provider`}
    >
      {provider === "ollama" ? "⌂ local" : "☁ cloud"}
    </span>
  );
}
