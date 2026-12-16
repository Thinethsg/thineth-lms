export function buildWebZoomJoinUrl(
  zoomUrl: string | null,
  meetingId: string | null,
  passcode: string | null,
  displayName: string
): string | null {
  if (!zoomUrl && !meetingId) return null;

  let meetingNumber: string | null = null;
  let pwd: string | null = passcode;
  let tk: string | null = null;

  if (meetingId) {
    const digits = meetingId.replace(/\D/g, "");
    if (digits.length >= 9) meetingNumber = digits;
  }

  if (zoomUrl) {
    try {
      const parsed = new URL(zoomUrl);
      const pathMatch = parsed.pathname.match(/\/(?:j|wc\/join|w)\/(\d{9,12})/);
      if (!meetingNumber && pathMatch?.[1]) {
        meetingNumber = pathMatch[1];
      }
      if (!pwd) {
        pwd = parsed.searchParams.get("pwd");
      }
      tk = parsed.searchParams.get("tk");
    } catch {
      const match = zoomUrl.match(/\/(?:j|wc\/join|w)\/(\d{9,12})/);
      if (!meetingNumber && match?.[1]) meetingNumber = match[1];
    }
  }

  if (!meetingNumber) {
    return zoomUrl;
  }

  const wc = new URL(`https://app.zoom.us/wc/join/${meetingNumber}`);
  if (pwd) wc.searchParams.set("pwd", pwd);
  if (tk) wc.searchParams.set("tk", tk);
  wc.searchParams.set("uname", displayName);
  wc.searchParams.set("prefer", "1");
  // Auto-connect computer audio and mute participant microphone on entry
  wc.searchParams.set("zc", "0");
  wc.searchParams.set("mute", "1");
  wc.searchParams.set("video", "0");
  return wc.toString();
}
