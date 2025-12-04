import Tesseract from 'tesseract.js'
import { OcrExtraction } from '../types/tracker'

const extractNumber = (pattern: RegExp, text: string) => {
  const match = text.match(pattern)
  if (!match) return undefined
  const [, raw] = match
  const parsed = parseFloat(raw.replace(/[^0-9.]/g, ''))
  return Number.isFinite(parsed) ? parsed : undefined
}

export const extractFuelDataFromImage = async (file: File): Promise<OcrExtraction> => {
  const { data } = await Tesseract.recognize(file, 'eng', {
    tessedit_char_whitelist: '0123456789./:-ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz',
  })

  const text = data?.text ?? ''
  const odometer = extractNumber(/odo(?:meter)?\s*[:-]?\s*([0-9,.]+)/i, text)
  const fuelQuantity = extractNumber(/([0-9,.]+)\s*(?:l|ltr)/i, text)
  const totalPrice = extractNumber(/total\s*[:-]?\s*₹?\s*([0-9,.]+)/i, text)
  const unitPrice = extractNumber(/₹?\s*([0-9,.]+)\s*\/\s*l/i, text)
  const density = extractNumber(/density\s*[:-]?\s*([0-9,.]+)/i, text)

  return {
    text,
    odometer,
    fuelQuantity,
    totalPrice,
    unitPrice,
    density,
  }
}
