/**
 * Contact & Reply Link Helpers
 * Normalizes Indonesian/international phone numbers for WhatsApp (wa.me), tel:, and mailto:
 */

export function normalizeWhatsAppNumber(raw, defaultCountryCode = '62') {
  const digits = String(raw || '').replace(/\D+/g, '');
  if (!digits) return '';

  let normalized = digits;
  if (normalized.startsWith('0')) {
    normalized = `${defaultCountryCode}${normalized.slice(1)}`;
  } else if (normalized.startsWith('8')) {
    normalized = `${defaultCountryCode}${normalized}`;
  }

  if (normalized.length < 8 || normalized.length > 15) return '';
  return normalized;
}

export function buildTelUrl(raw) {
  const trimmed = String(raw || '').trim();
  if (!trimmed) return '';
  const wa = normalizeWhatsAppNumber(trimmed);
  if (wa) return `tel:+${wa}`;
  const digits = trimmed.replace(/[^\d+]/g, '');
  return digits ? `tel:${digits}` : '';
}

export function buildWhatsAppReplyUrl(msg = {}) {
  const waNum = normalizeWhatsAppNumber(msg.phone || msg.whatsapp || '');
  if (!waNum) return '';
  const name = msg.name || 'kak';
  const subjectPart = msg.subject ? ` terkait "${msg.subject}"` : '';
  const text = `Halo ${name}, terima kasih sudah menghubungi saya melalui website portfolio${subjectPart}. `;
  return `https://wa.me/${waNum}?text=${encodeURIComponent(text)}`;
}

export function buildWhatsAppDirectUrl(rawNumber, greeting = 'Halo, saya tertarik untuk berdiskusi mengenai project/kolaborasi.') {
  const waNum = normalizeWhatsAppNumber(rawNumber);
  if (!waNum) return '';
  return `https://wa.me/${waNum}?text=${encodeURIComponent(greeting)}`;
}

export function buildMailtoReplyUrl(msg = {}) {
  const email = String(msg.email || '').trim();
  if (!email) return '';
  const subject = `Re: ${msg.subject || 'Pesan dari Website Portfolio'}`;
  const name = msg.name || 'there';
  const body = `Hi ${name},\n\nTerima kasih sudah menghubungi saya melalui website portfolio.\n\n---\nPesan Anda:\n${msg.message || ''}`;
  return `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
