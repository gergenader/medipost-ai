import type { Platform } from "@/types";

const META_GRAPH_API_BASE = "https://graph.facebook.com/v19.0";

interface MetaPostParams {
  pageId: string;
  accessToken: string;
  message: string;
  link?: string;
  imageUrl?: string;
}

interface MetaPostResult {
  id: string;
  success: boolean;
  error?: string;
}

export async function publishToFacebook(
  params: MetaPostParams
): Promise<MetaPostResult> {
  const { pageId, accessToken, message, link, imageUrl } = params;

  const endpoint = imageUrl
    ? `${META_GRAPH_API_BASE}/${pageId}/photos`
    : `${META_GRAPH_API_BASE}/${pageId}/feed`;

  const body: Record<string, string> = {
    access_token: accessToken,
    message,
  };

  if (link && !imageUrl) body.link = link;
  if (imageUrl) body.url = imageUrl;

  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  const data = await response.json();

  if (!response.ok) {
    return {
      id: "",
      success: false,
      error: data.error?.message || "Unknown Meta API error",
    };
  }

  return { id: data.id, success: true };
}

export async function getPageAccessToken(
  userAccessToken: string,
  pageId: string
): Promise<string | null> {
  const response = await fetch(
    `${META_GRAPH_API_BASE}/${pageId}?fields=access_token&access_token=${userAccessToken}`
  );
  const data = await response.json();
  return data.access_token ?? null;
}

export async function getConnectedPages(
  userAccessToken: string
): Promise<{ id: string; name: string }[]> {
  const response = await fetch(
    `${META_GRAPH_API_BASE}/me/accounts?access_token=${userAccessToken}`
  );
  const data = await response.json();
  return (
    data.data?.map((page: { id: string; name: string }) => ({
      id: page.id,
      name: page.name,
    })) ?? []
  );
}

export const META_POST_LIMITS = {
  facebook: {
    maxCharacters: 63206,
    imageFormats: ["jpg", "png", "gif", "webp"],
    maxImageSize: 4 * 1024 * 1024, // 4MB
  },
} as const;
