function messageForStatus(status) {
  if (status === 401 || status === 403) {
    return "Gemini menolak API key atau akses model. Periksa konfigurasi dan akses API.";
  }
  if (status === 429) {
    return "Kuota atau batas permintaan Gemini API tercapai. Coba lagi nanti atau periksa kuota API.";
  }
  if (status === 503) {
    return "Gemini sedang tidak tersedia untuk sementara. Data sosial tetap tersimpan; coba lagi nanti.";
  }
  return "Gemini gagal memproses permintaan. Periksa akses model dan coba lagi.";
}

export async function requestGeminiWithFallback({
  apiKey,
  models,
  requestBody,
  signal,
  fetchImpl = fetch,
}) {
  for (let index = 0; index < models.length; index += 1) {
    const model = models[index];
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
    let response;
    try {
      response = await fetchImpl(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
        },
        body: JSON.stringify(requestBody),
        signal,
      });
    } catch (error) {
      if (error?.name === "TimeoutError" || error?.name === "AbortError") {
        throw Object.assign(new Error("Permintaan ke Gemini terlalu lama. Coba lagi sebentar lagi."), { status: 504 });
      }
      throw Object.assign(new Error("Tidak dapat terhubung ke Gemini. Periksa koneksi internet backend."), { status: 502 });
    }

    if (response.status === 503 && index < models.length - 1) {
      console.warn(`Gemini model ${model} returned 503; trying fallback model ${models[index + 1]}.`);
      continue;
    }

    if (!response.ok) {
      let providerMessage;
      try {
        const errorPayload = await response.clone().json();
        providerMessage = errorPayload?.error?.message;
      } catch {
        providerMessage = null;
      }
      console.error("Gemini API request failed.", {
        model,
        status: response.status,
        providerMessage: typeof providerMessage === "string" ? providerMessage.slice(0, 400) : undefined,
      });
      const error = new Error(messageForStatus(response.status));
      error.status = response.status === 429 || response.status === 503 ? response.status : 502;
      throw error;
    }

    return { payload: await response.json(), model };
  }

  throw Object.assign(new Error(messageForStatus(503)), { status: 503 });
}
