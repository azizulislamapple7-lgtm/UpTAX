// src/utils/bengali.ts
// Bengali language utilities for number conversion and date formatting

const BENGALI_DIGITS = ['০','১','২','৩','৪','৫','৬','৭','৮','৯'];

const BENGALI_MONTHS = [
  'জানুয়ারি','ফেব্রুয়ারি','মার্চ','এপ্রিল','মে','জুন',
  'জুলাই','আগস্ট','সেপ্টেম্বর','অক্টোবর','নভেম্বর','ডিসেম্বর'
];

const BENGALI_DAYS = [
  'রবিবার','সোমবার','মঙ্গলবার','বুধবার','বৃহস্পতিবার','শুক্রবার','শনিবার'
];

/**
 * Convert English/Arabic numerals to Bengali numerals
 * @example toBengaliNum(123) → "১২৩"
 */
export const toBengaliNum = (num: number | string): string => {
  return String(num).replace(/[0-9]/g, d => BENGALI_DIGITS[parseInt(d)]);
};

/**
 * Convert Bengali numerals back to English
 */
export const toEnglishNum = (str: string): string => {
  return str.replace(/[০-৯]/g, d => String(BENGALI_DIGITS.indexOf(d)));
};

/**
 * Format a date in Bengali
 * @example formatDateBengali(new Date()) → "১৪ জুলাই ২০২৪"
 */
export const formatDateBengali = (date?: Date | string | null): string => {
  const d = date ? new Date(date) : new Date();
  return `${toBengaliNum(d.getDate())} ${BENGALI_MONTHS[d.getMonth()]} ${toBengaliNum(d.getFullYear())}`;
};

/**
 * Format time in Bengali with AM/PM
 * @example formatTimeBengali(new Date()) → "বিকাল ৩:৪৫"
 */
export const formatTimeBengali = (date?: Date): string => {
  const d = date || new Date();
  let h = d.getHours();
  const m = d.getMinutes();
  const ampm = h >= 12 ? 'বিকাল' : 'সকাল';
  if (h > 12) h -= 12;
  if (h === 0) h = 12;
  return `${ampm} ${toBengaliNum(h)}:${toBengaliNum(String(m).padStart(2, '0'))}`;
};

/**
 * Get Bengali day name
 */
export const getBengaliDay = (date?: Date): string => {
  return BENGALI_DAYS[(date || new Date()).getDay()];
};

/**
 * Format currency in Bengali
 * @example formatTakaBengali(1500) → "৳ ১,৫০০ টাকা"
 */
export const formatTakaBengali = (amount: number | string): string => {
  const num = typeof amount === 'string' ? parseInt(amount.replace(/[^\d]/g, '')) : amount;
  return `৳ ${toBengaliNum(num.toLocaleString('en-IN'))} টাকা`;
};

/**
 * Generate a unique Holding Tax ID
 * @example generateHoldingId() → "HP-M8X2K1-AB34"
 */
export const generateHoldingId = (): string => {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substr(2, 4).toUpperCase();
  return `HP-${timestamp}-${random}`;
};

/**
 * Generate receipt number
 */
export const generateReceiptNo = (count: number): string => {
  return `REC-${String(count).padStart(4, '0')}`;
};

/**
 * Convert number to Bengali words (for receipt amounts)
 */
export const numberToBengaliWords = (num: number): string => {
  const ones = ['', 'এক', 'দুই', 'তিন', 'চার', 'পাঁচ', 'ছয়', 'সাত', 'আট', 'নয়', 'দশ', 'এগারো', 'বারো', 'তেরো', 'চৌদ্দ', 'পনেরো', 'ষোলো', 'সতেরো', 'আঠারো', 'উনিশ'];
  const tens = ['', '', 'বিশ', 'ত্রিশ', 'চল্লিশ', 'পঞ্চাশ', 'ষাট', 'সত্তর', 'আশি', 'নব্বই'];

  if (num === 0) return 'শূন্য';
  if (num < 20) return ones[num];
  if (num < 100) return tens[Math.floor(num / 10)] + (num % 10 ? ' ' + ones[num % 10] : '');
  if (num < 1000) return ones[Math.floor(num / 100)] + ' শত' + (num % 100 ? ' ' + numberToBengaliWords(num % 100) : '');
  if (num < 100000) return numberToBengaliWords(Math.floor(num / 1000)) + ' হাজার' + (num % 1000 ? ' ' + numberToBengaliWords(num % 1000) : '');
  if (num < 10000000) return numberToBengaliWords(Math.floor(num / 100000)) + ' লক্ষ' + (num % 100000 ? ' ' + numberToBengaliWords(num % 100000) : '');
  return numberToBengaliWords(Math.floor(num / 10000000)) + ' কোটি' + (num % 10000000 ? ' ' + numberToBengaliWords(num % 10000000) : '');
};

// Location Data
export const DISTRICTS = [
  'ঢাকা','চট্টগ্রাম','সিলেট','রাজশাহী','খুলনা','বরিশাল','ময়মনসিংহ','রংপুর',
  'কুমিল্লা','নোয়াখালী','ফেনী','লক্ষ্মীপুর','চাঁদপুর','ব্রাহ্মণবাড়িয়া',
];

export const UPAZILAS: Record<string, string[]> = {
  'ঢাকা': ['সাভার','ধামরাই','কেরানীগঞ্জ','নবাবগঞ্জ','দোহার'],
  'চট্টগ্রাম': ['হাটহাজারী','রাউজান','পটিয়া','বোয়ালখালী','সীতাকুন্ড'],
  'সিলেট': ['কোম্পানীগঞ্জ','গোয়াইনঘাট','জৈন্তাপুর','কানাইঘাট','বিশ্বনাথ'],
  'রাজশাহী': ['পুঠিয়া','দুর্গাপুর','বাগমারা','চারঘাট','গোদাগাড়ি'],
};
