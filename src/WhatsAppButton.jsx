export const whatsappNumber = '919876543210'

function WhatsAppButton() {
  return (
    <a
      className="whatsapp-float"
      href={`https://wa.me/${whatsappNumber}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with S.K TECH SERVICES on WhatsApp"
    >
      <svg viewBox="0 0 32 32" aria-hidden="true">
        <path
          d="M16 3.25a12.55 12.55 0 0 0-10.8 18.96L3.5 28.5l6.44-1.69A12.55 12.55 0 1 0 16 3.25Z"
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="1.8"
        />
        <path
          d="M11.08 8.44c-.31-.69-.64-.7-.94-.71h-.78c-.27 0-.7.1-1.07.51-.37.41-1.4 1.37-1.4 3.34s1.43 3.87 1.63 4.13c.2.27 2.76 4.43 6.81 6.03 3.36 1.33 4.05 1.06 4.78 1 .73-.07 2.36-.96 2.69-1.88.33-.93.33-1.72.23-1.89-.1-.17-.37-.27-.78-.48s-2.36-1.17-2.73-1.3c-.37-.14-.64-.2-.91.2-.27.4-1.04 1.3-1.28 1.57-.24.27-.47.3-.88.1-.41-.2-1.73-.64-3.3-2.04-1.22-1.09-2.05-2.44-2.29-2.85-.24-.41-.03-.63.18-.83.18-.18.41-.47.61-.71.2-.24.27-.41.41-.68.14-.27.07-.51-.03-.71s-.9-2.17-1.26-2.97Z"
          fill="currentColor"
        />
      </svg>
    </a>
  )
}

export default WhatsAppButton
