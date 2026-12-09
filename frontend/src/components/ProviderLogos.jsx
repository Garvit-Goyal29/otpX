export const SMTP_PROVIDERS = [
  {
    id: "gmail",
    name: "Gmail",
    logo: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M2 6.5V18a1.5 1.5 0 0 0 1.5 1.5H6V11l6 4.5L18 11v8.5h2.5A1.5 1.5 0 0 0 22 18V6.5a2 2 0 0 0-3.2-1.6L12 10 5.2 4.9A2 2 0 0 0 2 6.5Z" fill="#EA4335" />
        <path d="M2 6.5V18a1.5 1.5 0 0 0 1.5 1.5H6V11L2 8V6.5Z" fill="#4285F4" />
        <path d="M22 6.5V18a1.5 1.5 0 0 1-1.5 1.5H18V11l4-3V6.5Z" fill="#34A853" />
        <path d="M18 11V5.2a2 2 0 0 1 4 1.3V8l-4 3Z" fill="#FBBC05" />
        <path d="M6 11V5.2a2 2 0 0 0-4 1.3V8l4 3Z" fill="#C5221F" />
      </svg>
    ),
  },
  {
    id: "outlook",
    name: "Outlook",
    logo: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <rect x="8" y="4" width="13" height="16" rx="1.5" fill="#0364B8" />
        <path d="M8 7.5 14.5 12 21 7.5V18.5a1.5 1.5 0 0 1-1.5 1.5h-10A1.5 1.5 0 0 1 8 18.5v-11Z" fill="#28A8EA" />
        <rect x="2" y="6" width="11" height="12" rx="1.5" fill="#0078D4" />
        <circle cx="7.5" cy="12" r="3" stroke="#FFFFFF" strokeWidth="1.5" />
      </svg>
    ),
  },
  {
    id: "brevo",
    name: "Brevo",
    logo: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <rect x="2" y="2" width="20" height="20" rx="5" fill="#0B996E" />
        <path
          d="M8.5 7.5h4.2c1.8 0 3 .9 3 2.3 0 1-.6 1.7-1.5 2 1.2.3 1.9 1.2 1.9 2.4 0 1.6-1.3 2.7-3.3 2.7H8.5V7.5Zm2.2 3.6h1.8c.7 0 1.2-.4 1.2-1 0-.6-.5-1-1.2-1h-1.8v2Zm0 4h2c.8 0 1.4-.4 1.4-1.1 0-.7-.6-1.1-1.4-1.1h-2v2.2Z"
          fill="#FFFFFF"
        />
      </svg>
    ),
  },
  {
    id: "yahoo",
    name: "Yahoo!",
    logo: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <rect x="2" y="2" width="20" height="20" rx="5" fill="#6001D2" />
        <path
          d="M6.4 8h2.3l2.2 4.1L13.1 8h2.2l-3.3 6v3.2h-2.1V14L6.4 8Zm10.2 5.4L17.9 8h1.8l-1.6 5.4h-1.5Zm.8 1.4a1.1 1.1 0 1 1 0 2.2 1.1 1.1 0 0 1 0-2.2Z"
          fill="#FFFFFF"
        />
      </svg>
    ),
  },
  {
    id: "zoho",
    name: "Zoho",
    logo: (
      <svg width="18" height="16" viewBox="0 0 28 24" fill="none" aria-hidden="true">
        <rect x="1.5" y="4.5" width="7" height="7" rx="1.2" fill="#E42527" transform="rotate(-6 5 8)" />
        <rect x="7.5" y="11" width="7" height="7" rx="1.2" fill="#089949" transform="rotate(5 11 14.5)" />
        <rect x="13.5" y="4.5" width="7" height="7" rx="1.2" fill="#226DB4" transform="rotate(-5 17 8)" />
        <rect x="19.5" y="11" width="7" height="7" rx="1.2" fill="#F7B519" transform="rotate(6 23 14.5)" />
      </svg>
    ),
  },
];
