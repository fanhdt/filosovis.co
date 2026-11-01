import { useEffect, useState } from "react";
import { client } from "../lib/sanity";

export default function useSanityQuery(query, params) {
  const key = query + JSON.stringify(params ?? {});
  const [result, setResult] = useState({ key: null, data: null, error: null });

  useEffect(() => {
    let ignore = false;

    client
      .fetch(query, params ?? {})
      .then((data) => {
        if (!ignore) setResult({ key, data, error: null });
      })
      .catch((error) => {
        if (!ignore) setResult({ key, data: null, error });
      });

    return () => {
      ignore = true;
    };
  }, [key]);

  const ready = result.key === key;

  return {
    data: ready ? result.data : null,
    error: ready ? result.error : null,
    loading: !ready,
  };
}
