/**
 * postcode-validator
 *
 * Validate postcodes / postal codes for 170+ countries based on their
 * official format definitions.
 *
 * Usage:
 *   const { validatePostcode, validatePostcodeDetailed, getFormats, getSupportedCountries } = require('postcode-validator');
 *
 *   validatePostcode('US', '10001');        // true
 *   validatePostcode('US', '1000');         // false
 *
 *   validatePostcodeDetailed('US', '10001');
 *   // → { valid: true, postcode: '10001', countryCode: 'US', countryName: 'United States',
 *   //     matchedFormat: '99999', significantFigures: 5, acceptedFormats: ['99999','99999-9999'],
 *   //     totalFormats: 2, inputTrimmed: false, error: null }
 *
 *   validatePostcodeDetailed('US', '1000');
 *   // → { valid: false, postcode: '1000', countryCode: 'US', countryName: 'United States',
 *   //     matchedFormat: null, significantFigures: null, acceptedFormats: ['99999','99999-9999'],
 *   //     totalFormats: 2, inputTrimmed: false, error: 'INVALID_FORMAT' }
 */

'use strict';

const { POSTCODE_FORMATS, COUNTRY_NAMES, formatToRegex } = require('./formats');

/**
 * @typedef {Object} ValidationResult
 * @property {boolean}       valid              Whether the postcode is valid.
 * @property {string}        postcode           The postcode value that was tested (trimmed).
 * @property {string}        countryCode        The normalised (upper-case) country code.
 * @property {string|null}   countryName        Human-readable country name, or null if unknown.
 * @property {string|null}   matchedFormat      The format pattern that matched (e.g. '99999'), or null.
 * @property {number|null}   significantFigures Significant figures of the matched format, or null.
 * @property {string[]|null} acceptedFormats    All accepted format strings for the country, or null.
 * @property {number}        totalFormats       Number of accepted formats (0 if country unknown).
 * @property {boolean}       inputTrimmed       Whether leading/trailing whitespace was trimmed.
 * @property {string|null}   error              Error code: null | 'INVALID_INPUT' | 'UNKNOWN_COUNTRY' | 'INVALID_FORMAT'.
 */

/**
 * Validate a postcode against the known formats for a given country.
 *
 * @param {string}  countryCode  ISO 3166-1 alpha-2 country/region code (case-insensitive).
 * @param {string}  postcode     The postcode / postal code to validate.
 * @returns {boolean} `true` if the postcode matches at least one accepted format
 *                    for the country; `false` otherwise (including unknown countries).
 */
function validatePostcode(countryCode, postcode) {
  if (typeof countryCode !== 'string' || typeof postcode !== 'string') {
    return false;
  }

  const code = countryCode.trim().toUpperCase();
  const trimmed = postcode.trim();

  const formats = POSTCODE_FORMATS[code];
  if (!formats) {
    return false; // Country not in our database
  }

  return formats.some((entry) => entry.regex.test(trimmed));
}

/**
 * Validate a postcode and return a detailed result object.
 *
 * @param {string}  countryCode  ISO 3166-1 alpha-2 country/region code (case-insensitive).
 * @param {string}  postcode     The postcode / postal code to validate.
 * @returns {ValidationResult} Detailed validation result.
 */
function validatePostcodeDetailed(countryCode, postcode) {
  // ── Handle invalid inputs ────────────────────────────────────
  if (typeof countryCode !== 'string' || typeof postcode !== 'string') {
    return {
      valid: false,
      postcode: typeof postcode === 'string' ? postcode : String(postcode ?? ''),
      countryCode: typeof countryCode === 'string' ? countryCode.trim().toUpperCase() : String(countryCode ?? ''),
      countryName: null,
      matchedFormat: null,
      significantFigures: null,
      acceptedFormats: null,
      totalFormats: 0,
      inputTrimmed: false,
      error: 'INVALID_INPUT',
    };
  }

  const code = countryCode.trim().toUpperCase();
  const trimmed = postcode.trim();
  const inputTrimmed = trimmed !== postcode;
  const countryName = COUNTRY_NAMES[code] || null;

  // ── Unknown country ──────────────────────────────────────────
  const formats = POSTCODE_FORMATS[code];
  if (!formats) {
    return {
      valid: false,
      postcode: trimmed,
      countryCode: code,
      countryName,
      matchedFormat: null,
      significantFigures: null,
      acceptedFormats: null,
      totalFormats: 0,
      inputTrimmed,
      error: 'UNKNOWN_COUNTRY',
    };
  }

  const acceptedFormats = formats.map((f) => f.format);

  // ── Try each format ──────────────────────────────────────────
  for (const entry of formats) {
    if (entry.regex.test(trimmed)) {
      return {
        valid: true,
        postcode: trimmed,
        countryCode: code,
        countryName,
        matchedFormat: entry.format,
        significantFigures: entry.significantFigures,
        acceptedFormats,
        totalFormats: formats.length,
        inputTrimmed,
        error: null,
      };
    }
  }

  // ── No format matched ────────────────────────────────────────
  return {
    valid: false,
    postcode: trimmed,
    countryCode: code,
    countryName,
    matchedFormat: null,
    significantFigures: null,
    acceptedFormats,
    totalFormats: formats.length,
    inputTrimmed,
    error: 'INVALID_FORMAT',
  };
}

/**
 * Get the accepted postcode format(s) for a country.
 *
 * @param {string} countryCode  ISO country/region code (case-insensitive).
 * @returns {Array<{ format: string, regex: RegExp, significantFigures: number }>|null}
 *          Array of format objects, or `null` if the country is not supported.
 */
function getFormats(countryCode) {
  if (typeof countryCode !== 'string') return null;
  const code = countryCode.trim().toUpperCase();
  return POSTCODE_FORMATS[code] || null;
}

/**
 * Get the country/region name for a given code.
 *
 * @param {string} countryCode  ISO country/region code (case-insensitive).
 * @returns {string|null} Country name, or null if not found.
 */
function getCountryName(countryCode) {
  if (typeof countryCode !== 'string') return null;
  const code = countryCode.trim().toUpperCase();
  return COUNTRY_NAMES[code] || null;
}

/**
 * List all supported country codes.
 *
 * @returns {string[]} Sorted array of ISO country/region codes.
 */
function getSupportedCountries() {
  return Object.keys(POSTCODE_FORMATS).sort();
}

module.exports = {
  validatePostcode,
  validatePostcodeDetailed,
  getFormats,
  getCountryName,
  getSupportedCountries,
  POSTCODE_FORMATS,
  COUNTRY_NAMES,
};
