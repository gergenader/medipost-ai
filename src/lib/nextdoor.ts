const NEXTDOOR_API_BASE = "https://nextdoor.com/api/v2";

interface NextdoorPostParams {
  accessToken: string;
  body: string;
  groupId?: string;
}

interface NextdoorPostResult {
  id: string;
  success: boolean;
  error?: string;
}

export async function publishToNextdoor(
  params: NextdoorPostParams
): Promise<NextdoorPostResult> {
  const { accessToken, body, groupId } = params;

  const payload: Record<string, string> = { body };
  if (groupId) payload.group_id = groupId;

  const response = await fetch(`${NEXTDOOR_API_BASE}/posts`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const data = await response.json();

  if (!response.ok) {
    return {
      id: "",
      success: false,
      error: data.error?.message || "Unknown Nextdoor API error",
    };
  }

  return { id: data.id, success: true };
}

export async function refreshNextdoorToken(
  clientId: string,
  clientSecret: string,
  refreshToken: string
): Promise<{ access_token: string; refresh_token: string; expires_in: number } | null> {
  const response = await fetch(`${NEXTDOOR_API_BASE}/oauth/token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "refresh_token",
      client_id: clientId,
      client_secret: clientSecret,
      refresh_token: refreshToken,
    }),
  });

  if (!response.ok) return null;
  return response.json();
}

export const NEXTDOOR_POST_LIMITS = {
  maxCharacters: 10000,
  imageFormats: ["jpg", "png"],
  maxImageSize: 10 * 1024 * 1024, // 10MB
} as const;
