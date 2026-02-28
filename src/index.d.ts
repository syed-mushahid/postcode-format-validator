export interface PostcodeFormat {
  /** The format pattern (e.g. "99999", "A9A 9A9"). 9 = digit, A = letter. */
  format: string;
  /** Pre-compiled regex for the format. */
  regex: RegExp;
  /** Number of significant figures in the format. */
  significantFigures: number;
}

export interface ValidationResult {
  /** Whether the postcode is valid. */
  valid: boolean;
  /** The postcode value that was tested (trimmed). */
  postcode: string;
  /** The normalised (upper-case) country code. */
  countryCode: string;
  /** Human-readable country name, or null if unknown. */
  countryName: string | null;
  /** The format pattern that matched (e.g. '99999'), or null if invalid. */
  matchedFormat: string | null;
  /** Significant figures of the matched format, or null if invalid. */
  significantFigures: number | null;
  /** All accepted format strings for the country, or null if country unknown. */
  acceptedFormats: string[] | null;
  /** Number of accepted formats (0 if country unknown). */
  totalFormats: number;
  /** Whether leading/trailing whitespace was trimmed from input. */
  inputTrimmed: boolean;
  /** Error code: null if valid, otherwise 'INVALID_INPUT' | 'UNKNOWN_COUNTRY' | 'INVALID_FORMAT'. */
  error: 'INVALID_INPUT' | 'UNKNOWN_COUNTRY' | 'INVALID_FORMAT' | null;
}

/**
 * Validate a postcode against the known formats for a given country.
 *
 * @param countryCode ISO 3166-1 alpha-2 country/region code (case-insensitive).
 * @param postcode    The postcode / postal code to validate.
 * @returns `true` if the postcode matches at least one accepted format; `false` otherwise.
 */
export declare function validatePostcode(countryCode: string, postcode: string): boolean;

/**
 * Validate a postcode and return a detailed result object with country name,
 * matched format, accepted formats, error codes, and more.
 *
 * @param countryCode ISO 3166-1 alpha-2 country/region code (case-insensitive).
 * @param postcode    The postcode / postal code to validate.
 * @returns Detailed validation result.
 */
export declare function validatePostcodeDetailed(countryCode: string, postcode: string): ValidationResult;

/**
 * Get the accepted postcode format(s) for a country.
 *
 * @param countryCode ISO country/region code (case-insensitive).
 * @returns Array of format objects, or `null` if the country is not supported.
 */
export declare function getFormats(countryCode: string): PostcodeFormat[] | null;

/**
 * Get the country/region name for a given code.
 *
 * @param countryCode ISO country/region code (case-insensitive).
 * @returns Country name, or null if not found.
 */
export declare function getCountryName(countryCode: string): string | null;

/**
 * List all supported country codes.
 *
 * @returns Sorted array of ISO country/region codes.
 */
export declare function getSupportedCountries(): string[];

/** Raw format data keyed by country code. */
export declare const POSTCODE_FORMATS: Record<string, PostcodeFormat[]>;

/** Country/region names keyed by ISO code. */
export declare const COUNTRY_NAMES: Record<string, string>;
