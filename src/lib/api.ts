export function getApiBaseUrl(): string {
  if (typeof window !== "undefined") {
    if (window.location.protocol === "https:" || process.env.NODE_ENV === "production") {
      const configured = process.env.NEXT_PUBLIC_API_BASE_URL || "";
      if (!configured || configured.startsWith("http://")) {
        return "/api/proxy";
      }
      return configured;
    }
  }
  return (
    process.env.BACKEND_URL ||
    process.env.NEXT_PUBLIC_API_BASE_URL ||
    "http://3.72.105.190"
  );
}

async function parseErrorResponse(response: Response): Promise<string> {
  try {
    const contentType = response.headers.get("content-type") || "";
    if (contentType.includes("application/json")) {
      const data = await response.json();
      if (data.detail) return data.detail;
      if (data.error) return data.error;
      if (data.message) return data.message;
      if (typeof data === "object" && data !== null) {
        const firstKey = Object.keys(data)[0];
        if (firstKey && Array.isArray(data[firstKey])) {
          return `${firstKey}: ${data[firstKey].join(", ")}`;
        } else if (firstKey && typeof data[firstKey] === "string") {
          return `${firstKey}: ${data[firstKey]}`;
        }
      }
      return JSON.stringify(data);
    }
    const text = await response.text();
    if (text.includes("OperationalError") || text.includes("connection to server")) {
      return "Database connection temporarily unavailable on the server. Please try again shortly.";
    }
    return `Server responded with status ${response.status}: ${response.statusText || "Unknown error"}`;
  } catch {
    return response.statusText || "An unexpected network error occurred.";
  }
}

export interface ApiResponse<T = unknown> {
  ok: boolean;
  status?: number;
  data?: T;
  error?: string;
}

async function apiFetch<T = unknown>(
  endpoint: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  const baseUrl = getApiBaseUrl().replace(/\/+$/, "");
  const cleanEndpoint = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;
  const url = `${baseUrl}${cleanEndpoint}`;
  const headers: Record<string, string> = {
    ...(options.headers as Record<string, string>),
  };

  if (!(options.body instanceof FormData) && !headers["Content-Type"]) {
    headers["Content-Type"] = "application/json";
  }

  try {
    const response = await fetch(url, {
      ...options,
      headers,
    });

    if (!response.ok) {
      const errorMessage = await parseErrorResponse(response);
      return {
        ok: false,
        status: response.status,
        error: errorMessage,
      };
    }

    const contentType = response.headers.get("content-type") || "";
    const data = contentType.includes("application/json")
      ? ((await response.json()) as T)
      : ((await response.text()) as unknown as T);

    return {
      ok: true,
      status: response.status,
      data,
    };
  } catch {
    return {
      ok: false,
      status: 0,
      error: "Network error. Please check your connection and try again.",
    };
  }
}

export interface GiftTier {
  id: number | string;
  name: string;
  price: string;
}

export const giftAPI = {
  async getGifts(): Promise<ApiResponse<GiftTier[]>> {
    return apiFetch<GiftTier[]>("/finance/gift/", {
      method: "GET",
      cache: "no-store",
    });
  },
};

export interface PartnerPaymentPayload {
  gift?: string | number;
  custom_amount?: string | number;
  first_name: string;
  last_name: string;
  email: string;
  recurrent_type: "monthly" | "oneoff" | "onetime";
}

export interface PartnerPaymentResponse {
  checkout_url?: string;
  url?: string;
  payment_url?: string;
  authorization_url?: string;
}

export const paymentAPI = {
  async initiatePartnerPayment({
    gift,
    custom_amount,
    first_name,
    last_name,
    email,
    recurrent_type,
  }: PartnerPaymentPayload): Promise<ApiResponse<PartnerPaymentResponse>> {
    const payload: Record<string, string | number> = {
      first_name: String(first_name).trim(),
      last_name: String(last_name).trim(),
      email: String(email).trim(),
      recurrent_type: recurrent_type === "monthly" ? "monthly" : "oneoff",
    };

    if (gift !== undefined && gift !== null && String(gift).trim() !== "") {
      const trimmedGift = String(gift).trim();
      if (/^\d+$/.test(trimmedGift)) {
        payload.gift = Number(trimmedGift);
      } else if (!custom_amount) {
        return {
          ok: false,
          error: "Selected partnership gift is not a valid tier.",
        };
      }
    } else if (
      custom_amount !== undefined &&
      custom_amount !== null &&
      String(custom_amount).trim() !== ""
    ) {
      payload.custom_amount = String(custom_amount);
    } else {
      return {
        ok: false,
        error: "Please select a partnership option or enter a custom amount.",
      };
    }

    return apiFetch<PartnerPaymentResponse>("/finance/partner/payment/", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
};
