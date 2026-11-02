import { useEffect, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { client } from "../lib/sanity";

gsap.registerPlugin(ScrollTrigger);

// Data Sanity mengubah tinggi halaman setelah render pertama.
// Hitung ulang posisi ScrollTrigger sekali setelah data masuk (digabung antar query).
let refreshTimer;
function scheduleRefresh() {
  clearTimeout(refreshTimer);
  refreshTimer = setTimeout(() => ScrollTrigger.refresh(), 150);
}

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
    // key sudah mewakili query + params
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const ready = result.key === key;

  useEffect(() => {
    if (ready && result.data) scheduleRefresh();
  }, [ready, result.data]);

  return {
    data: ready ? result.data : null,
    error: ready ? result.error : null,
    loading: !ready,
  };
}
