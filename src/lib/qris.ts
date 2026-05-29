import { crc16CCITT } from "./crc16";

/**
 * Base QRIS payload WITHOUT CRC and WITHOUT nominal tag.
 * Merchant: ROSABELLA DIGI (must never be modified)
 *
 * NOTE (MVP by design): This base payload is hardcoded for the specific merchant
 * ROSABELLA DIGI as specified in the PRD. The Tag 54 insertion relies on the
 * "5802ID" substring position within this payload. If the merchant changes,
 * this base string and the insertion logic must be updated together.
 */
const BASE_PAYLOAD =
  "00020101021126740022ID.CO.BANKMUAMALAT.WWW011893600147265474970902155499712001344810303UMI51440014ID.CO.QRIS.WWW0215ID10232525176520303UMI5204549953033605802ID5914ROSABELLA DIGI6008PASURUAN61056717662070703A01";

/**
 * Generate a random unique code between 10 and 999 (2-3 digits).
 */
export function generateUniqueCode(): number {
  return Math.floor(Math.random() * 990) + 10;
}

/**
 * Build Tag 54 (Transaction Amount) for the QRIS payload.
 * Format: "54" + 2-digit length + value
 */
function buildTag54(amount: number): string {
  const amountStr = amount.toString();
  const length = amountStr.length.toString().padStart(2, "0");
  return `54${length}${amountStr}`;
}

/**
 * Build the full QRIS payload string with nominal injection and CRC.
 *
 * Steps:
 * 1. Take base payload
 * 2. Insert Tag 54 (amount) right before "5802ID"
 * 3. Append "6304" (CRC indicator tag)
 * 4. Calculate CRC16 over the entire string including "6304"
 * 5. Append the 4-char hex CRC result
 */
export function buildQRISPayload(totalAmount: number): string {
  // Insert Tag 54 right before "5802ID"
  const tag54 = buildTag54(totalAmount);
  const insertPoint = BASE_PAYLOAD.indexOf("5802ID");
  const payloadWithAmount =
    BASE_PAYLOAD.slice(0, insertPoint) + tag54 + BASE_PAYLOAD.slice(insertPoint);

  // Append CRC indicator tag
  const payloadWithCRCTag = payloadWithAmount + "6304";

  // Calculate CRC over the entire string including "6304"
  const crc = crc16CCITT(payloadWithCRCTag);

  return payloadWithCRCTag + crc;
}

export interface QRISResult {
  payload: string;
  basePrice: number;
  uniqueCode: number;
  totalAmount: number;
}

/**
 * Generate a complete QRIS payment with unique code.
 */
export function generateQRIS(basePrice: number): QRISResult {
  const uniqueCode = generateUniqueCode();
  const totalAmount = basePrice + uniqueCode;
  const payload = buildQRISPayload(totalAmount);

  return {
    payload,
    basePrice,
    uniqueCode,
    totalAmount,
  };
}
