import React, { useState, useSyncExternalStore } from 'react';

const STORAGE_KEY = 'gh:staff-sierra-chat-enabled';

function readPreference() {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

function subscribe(refresh) {
  window.addEventListener('storage', refresh);
  window.addEventListener('pageshow', refresh);
  window.addEventListener(STORAGE_KEY, refresh);
  return () => {
    window.removeEventListener('storage', refresh);
    window.removeEventListener('pageshow', refresh);
    window.removeEventListener(STORAGE_KEY, refresh);
  };
}

function useSierraChat() {
  return useSyncExternalStore(subscribe, readPreference, () => false);
}

export function SierraChatPreference() {
  const enabled = useSierraChat();
  const [failed, setFailed] = useState(false);

  const update = (event) => {
    try {
      window.localStorage.setItem(STORAGE_KEY, String(event.target.checked));
      window.dispatchEvent(new Event(STORAGE_KEY));
      setFailed(false);
    } catch {
      setFailed(true);
    }
  };

  return (
    <>
      <label className="flex min-h-[44px] cursor-pointer items-center justify-between gap-4">
        <span>
          <strong className="gh-body block" id="sierra-chat-label">Su questo computer apri WhatsApp con Sierra Chat</strong>
          <span className="gh-meta block" id="sierra-chat-hint">Solo se su questo computer è installata Sierra Chat.</span>
        </span>
        <input
          type="checkbox"
          role="switch"
          className="peer sr-only"
          aria-labelledby="sierra-chat-label"
          aria-describedby="sierra-chat-hint"
          checked={enabled}
          onChange={update}
        />
        <span
          aria-hidden="true"
          className="flex h-6 w-11 shrink-0 items-center rounded-full bg-[var(--color-text-secondary)] p-1 peer-checked:bg-[var(--color-success-text)] peer-focus-visible:outline peer-focus-visible:outline-offset-2"
        >
          <span className={`h-4 w-4 rounded-full bg-white ${enabled ? 'translate-x-5' : ''}`} />
        </span>
      </label>
      {failed && <p className="gh-body" role="alert">Il browser non ha salvato la preferenza. Verifica le impostazioni dei dati del sito.</p>}
    </>
  );
}

// Convert only URLs prepared by the existing message builders, at the staff UI boundary.
// URLSearchParams already encoded literal plus signs as %2B.
function staffUrl(webUrl, enabled) {
  if (!enabled || !webUrl) return webUrl;
  const match = /^https:\/\/wa\.me\/(\d+)\?text=(.*)$/.exec(webUrl);
  if (!match) return webUrl;
  return `sierrachat://send?phone=${match[1]}&text=${match[2].replace(/\+/g, '%20')}`;
}

export function openStaffWhatsApp(webUrl) {
  const url = staffUrl(webUrl, readPreference());
  if (!url) return;
  if (url.startsWith('sierrachat:')) {
    window.location.assign(url);
  } else {
    window.open(url, '_blank', 'noopener,noreferrer');
  }
}

export function StaffWhatsAppLink({ webUrl }) {
  const enabled = useSierraChat();
  const url = staffUrl(webUrl, enabled);

  // Another tab may have changed the preference before its storage event arrives.
  const checkPreference = (event) => {
    if (enabled === readPreference()) return;
    event.preventDefault();
    openStaffWhatsApp(webUrl);
  };

  return (
    <a
      className="gh-btn gh-btn--whatsapp"
      href={url}
      target={url?.startsWith('sierrachat:') ? '_self' : '_blank'}
      rel="noreferrer"
      onClick={checkPreference}
    >
      Apri WhatsApp
    </a>
  );
}
