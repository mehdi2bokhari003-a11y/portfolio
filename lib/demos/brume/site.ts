/**
 * Links outside the demo. "TODO" = not provided yet: without a number, the order still opens
 * WhatsApp with the pre-filled message and the visitor picks the chat.
 */
export const TODO = "TODO";
/** International format without "+", e.g. "2126XXXXXXXX". */
export const WHATSAPP_NUMBER: string = TODO;

export const whatsappUrl = (text: string) =>
  WHATSAPP_NUMBER !== TODO ? `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}` : `https://wa.me/?text=${encodeURIComponent(text)}`;

export const PORTFOLIO_URL = "/#work";
