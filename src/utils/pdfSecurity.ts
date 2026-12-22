/**
 * Requests real PDF encryption from the server-side Ghostscript endpoint.
 */
export async function encryptPdfBytes(
  bytes: Uint8Array,
  options: {
    userPassword: string;
    ownerPassword?: string;
    allowPrint?: boolean;
    allowCopy?: boolean;
  }
): Promise<Uint8Array> {
  const bodyBuffer = bytes.slice().buffer as ArrayBuffer;
  const headers: Record<string, string> = {
    'Content-Type': 'application/pdf',
    'X-PDF-User-Password': encodeURIComponent(options.userPassword),
    'X-PDF-Allow-Print': options.allowPrint === false ? '0' : '1',
    'X-PDF-Allow-Copy': options.allowCopy === false ? '0' : '1',
  };
  if (options.ownerPassword && options.ownerPassword.trim()) {
    headers['X-PDF-Owner-Password'] = encodeURIComponent(options.ownerPassword.trim());
  }

  const res = await fetch('/api/pdf/encrypt', {
    method: 'POST',
    headers,
    body: bodyBuffer,
  });

  if (!res.ok) {
    let msg = `Encryption failed (${res.status})`;
    try {
      const data = (await res.json()) as { error?: string };
      if (data?.error) msg = data.error;
    } catch {
      // ignore parse failure
    }
    throw new Error(msg);
  }

  return new Uint8Array(await res.arrayBuffer());
}
