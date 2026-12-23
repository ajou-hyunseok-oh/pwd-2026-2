const LOOKUP_PEPPER = 'ajou-pwd-2026-2-grade-lookup-v1';
const KEY_PEPPER = 'ajou-pwd-2026-2-grade-key-v1';

const encoder = new TextEncoder();
const decoder = new TextDecoder();

export function isEnglishName(name) {
  return /^[A-Za-z\s'-]+$/.test(name.trim());
}

export function normalizeName(name) {
  const collapsed = String(name ?? '').trim().replace(/\s+/g, ' ');
  return isEnglishName(collapsed) ? collapsed.toLowerCase() : collapsed;
}

function bytesToHex(buffer) {
  return Array.from(new Uint8Array(buffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function base64ToBytes(b64) {
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export async function computeLookupId(name, studentId) {
  const normalizedName = normalizeName(name);
  const normalizedId = String(studentId ?? '').trim();
  const data = encoder.encode(`${LOOKUP_PEPPER}::${normalizedName}::${normalizedId}`);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return bytesToHex(digest);
}

export async function decryptEnvelope(envelope, name, studentId) {
  const normalizedName = normalizeName(name);
  const normalizedId = String(studentId ?? '').trim();
  const passwordBytes = encoder.encode(`${KEY_PEPPER}::${normalizedName}::${normalizedId}`);
  const salt = base64ToBytes(envelope.salt);
  const iv = base64ToBytes(envelope.iv);
  const ct = base64ToBytes(envelope.ct);

  const keyMaterial = await crypto.subtle.importKey('raw', passwordBytes, 'PBKDF2', false, ['deriveKey']);
  const aesKey = await crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt,
      iterations: envelope.iter,
      hash: 'SHA-256',
    },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['decrypt']
  );

  const plaintext = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, aesKey, ct);
  return JSON.parse(decoder.decode(plaintext));
}

export async function lookupAndDecryptStudent(name, studentId) {
  const lookupId = await computeLookupId(name, studentId);
  const response = await fetch(`./data/${lookupId}.json`, { cache: 'no-store' });
  if (!response.ok) {
    return null;
  }
  const envelope = await response.json();
  try {
    return await decryptEnvelope(envelope, name, studentId);
  } catch {
    return null;
  }
}
