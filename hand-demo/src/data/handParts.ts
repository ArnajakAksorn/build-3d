/**
 * Hand parts data model
 * Defines clickable regions of the hand with Thai and English labels
 */

export interface HandPart {
  id: string;
  labelTh: string;
  labelEn: string;
}

export const HAND_PARTS: HandPart[] = [
  { id: "thumb", labelTh: "นิ้วโป้ง", labelEn: "Thumb" },
  { id: "index", labelTh: "นิ้วชี้", labelEn: "Index finger" },
  { id: "middle", labelTh: "นิ้วกลาง", labelEn: "Middle finger" },
  { id: "ring", labelTh: "นิ้วนาง", labelEn: "Ring finger" },
  { id: "pinky", labelTh: "นิ้วก้อย", labelEn: "Little finger" },
  { id: "palm", labelTh: "ฝ่ามือ / ลายมือ", labelEn: "Palm" }
];

/**
 * Get part information by ID
 */
export function getHandPart(id: string): HandPart | undefined {
  return HAND_PARTS.find(part => part.id === id);
}
