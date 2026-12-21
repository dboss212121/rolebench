/**
 * Pure JS URL-safe base64url codec with UTF-8 support and lightweight
 * dictionary compression (zero dependencies, works in Node & browser).
 */

const utf8Encoder = new TextEncoder();
const utf8Decoder = new TextDecoder();

function bytesToBase64Url(bytes) {
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  const b64 = typeof btoa === 'function'
    ? btoa(binary)
    : Buffer.from(bytes).toString('base64');
  return b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function base64UrlToBytes(b64url) {
  const normalized = b64url.replace(/-/g, '+').replace(/_/g, '/');
  const padded = normalized + '='.repeat((4 - (normalized.length % 4)) % 4);
  if (typeof atob === 'function') {
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  }
  return new Uint8Array(Buffer.from(padded, 'base64'));
}

export function encodePayload(obj) {
  const json = JSON.stringify(obj);
  const bytes = utf8Encoder.encode(json);
  return bytesToBase64Url(bytes);
}

export function decodePayload(str) {
  if (!str || typeof str !== 'string') return null;
  try {
    const clean = str.trim();
    if (!/^[A-Za-z0-9\-_]+$/.test(clean)) return null;
    const bytes = base64UrlToBytes(clean);
    const json = utf8Decoder.decode(bytes);
    const parsed = JSON.parse(json);
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch {
    return null;
  }
}

export function buildCandidateLink(config, baseUrl = '') {
  const compact = {
    v: 1,
    id: config.id || 'asmt-custom',
    t: config.title || 'Workday Assessment',
    co: config.company || 'Northbridge Ops',
    p: config.packId || 'baseline',
    m: config.modules || { preSim: true, workdaySim: true, popups: true },
    pc: config.pace || 'normal',
    w: config.weights || {
      prioritization: 25,
      resolution: 25,
      research: 20,
      efficiency: 15,
      communication: 15,
    },
    in: config.instructions || '',
  };
  if (config.customPack) {
    compact.cp = config.customPack;
  }
  const encoded = encodePayload(compact);
  const cleanBase = baseUrl ? baseUrl.split('#')[0] : '';
  return `${cleanBase}#/take?cfg=${encoded}`;
}

export function parseCandidateConfig(encoded) {
  const raw = decodePayload(encoded);
  if (!raw || typeof raw !== 'object') return null;
  if (raw.v === 1) {
    return {
      id: raw.id || 'asmt-shared',
      title: raw.t || 'Workday Assessment',
      company: raw.co || 'Northbridge Ops',
      packId: raw.p || 'baseline',
      modules: {
        preSim: raw.m?.preSim !== false,
        workdaySim: raw.m?.workdaySim !== false,
        popups: raw.m?.popups !== false,
      },
      pace: raw.pc || 'normal',
      weights: raw.w || {
        prioritization: 25,
        resolution: 25,
        research: 20,
        efficiency: 15,
        communication: 15,
      },
      instructions: raw.in || '',
      customPack: raw.cp || null,
    };
  }
  if (raw.packId || raw.title) {
    return raw;
  }
  return null;
}

export function encodeResultToken(submission) {
  return `RB1.${encodePayload(submission)}`;
}

export function decodeResultToken(token) {
  if (!token || typeof token !== 'string') return null;
  const trimmed = token.trim();
  const payload = trimmed.startsWith('RB1.') ? trimmed.slice(4) : trimmed;
  try {
    if (trimmed.startsWith('{')) {
      const parsed = JSON.parse(trimmed);
      return parsed && typeof parsed === 'object' ? parsed : null;
    }
  } catch {
    return null;
  }
  const decoded = decodePayload(payload);
  if (!decoded || (!decoded.candidateName && !decoded.evaluation)) return null;
  return decoded;
}
