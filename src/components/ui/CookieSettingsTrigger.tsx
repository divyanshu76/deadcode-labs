"use client";

export function CookieSettingsTrigger() {
  return (
    <button
      onClick={() => document.dispatchEvent(new CustomEvent('open-cookie-settings'))}
      className="cursor-pointer py-1.5 underline-offset-4 hover:underline"
    >
      Cookie Settings
    </button>
  );
}
