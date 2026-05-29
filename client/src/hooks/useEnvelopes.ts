import { useState, useEffect } from "react";
import { api } from "../api/client.ts";
import type { Envelope } from "../api/types.ts";

export function useEnvelopes() {
  const [envelopes, setEnvelopes] = useState<Envelope[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get<Envelope[]>("/envelopes").then((data) => {
      setEnvelopes(data);
      setLoading(false);
    });
  }, []);

  return { envelopes, loading };
}
