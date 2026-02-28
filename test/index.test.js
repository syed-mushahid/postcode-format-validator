/**
 * Unit tests for postcode-validator (runs with plain Node.js — no test framework needed).
 *
 * Usage:  node test/index.test.js
 */

'use strict';

const { validatePostcode, validatePostcodeDetailed, getFormats, getCountryName, getSupportedCountries, COUNTRY_NAMES } = require('../src/index');

let passed = 0;
let failed = 0;

function assert(condition, label) {
  if (condition) {
    passed++;
    console.log(`  ✓ ${label}`);
  } else {
    failed++;
    console.error(`  ✗ ${label}`);
  }
}

// ─── validatePostcode ────────────────────────────────────────────

console.log('\n── validatePostcode ──');

// United States
assert(validatePostcode('US', '10001') === true, 'US 5-digit zip');
assert(validatePostcode('US', '10001-1234') === true, 'US ZIP+4');
assert(validatePostcode('US', '1000') === false, 'US too short');
assert(validatePostcode('US', 'ABCDE') === false, 'US letters');

// United Kingdom
assert(validatePostcode('GB', 'SW1A 1AA') === true, 'GB format AA9A 9AA');
assert(validatePostcode('GB', 'M1 1AE') === true, 'GB format A9 9AA');
assert(validatePostcode('GB', 'B33 8TH') === true, 'GB format A99 9AA');
assert(validatePostcode('GB', 'CR2 6XH') === true, 'GB format AA9 9AA → A9A 9AA');
assert(validatePostcode('GB', 'DN55 1PT') === true, 'GB format AA99 9AA');
assert(validatePostcode('GB', '12345') === false, 'GB pure digits');

// Canada
assert(validatePostcode('CA', 'K1A 0B1') === true, 'CA A9A 9A9');
assert(validatePostcode('CA', 'K1A 0B') === true, 'CA A9A 9A');
assert(validatePostcode('CA', '123 456') === false, 'CA digits');

// Germany
assert(validatePostcode('DE', '10115') === true, 'DE valid');
assert(validatePostcode('DE', '1011') === false, 'DE too short');

// Japan
assert(validatePostcode('JP', '100-0001') === true, 'JP valid');
assert(validatePostcode('JP', '1000001') === false, 'JP missing dash');

// Brazil
assert(validatePostcode('BR', '01310') === true, 'BR 5-digit');
assert(validatePostcode('BR', '01310-100') === true, 'BR with dash');
assert(validatePostcode('BR', '01310100') === true, 'BR 8-digit');

// India
assert(validatePostcode('IN', '110001') === true, 'IN valid');
assert(validatePostcode('IN', '11000') === false, 'IN too short');

// Netherlands
assert(validatePostcode('NL', '1012') === true, 'NL 4-digit');
assert(validatePostcode('NL', '1012 AB') === true, 'NL with letters');
assert(validatePostcode('NL', '1012 12') === false, 'NL digits in letter part');

// Poland
assert(validatePostcode('PL', '00-950') === true, 'PL valid');
assert(validatePostcode('PL', '00950') === false, 'PL missing dash');

// Portugal
assert(validatePostcode('PT', '1000-001') === true, 'PT valid');

// Brunei
assert(validatePostcode('BN', 'KB1234') === true, 'BN valid');
assert(validatePostcode('BN', '123456') === false, 'BN digits only');

// Andorra (has two formats: 99999 and AA999)
assert(validatePostcode('AD', '12345') === true, 'AD numeric');
assert(validatePostcode('AD', 'AD123') === true, 'AD alpha-numeric');

// Swaziland
assert(validatePostcode('SZ', 'H100') === true, 'SZ valid');

// Saint Helena
assert(validatePostcode('SH', 'STHL 1ZZ') === true, 'SH valid');

// Case-insensitive country code
assert(validatePostcode('us', '10001') === true, 'lowercase country code');
assert(validatePostcode('Gb', 'SW1A 1AA') === true, 'mixed-case country code');

// Case-insensitive postcode letters
assert(validatePostcode('GB', 'sw1a 1aa') === true, 'lowercase postcode');
assert(validatePostcode('CA', 'k1a 0b1') === true, 'lowercase CA postcode');

// Unknown country
assert(validatePostcode('ZZ', '12345') === false, 'unknown country');

// Edge cases
assert(validatePostcode('US', '') === false, 'empty postcode');
assert(validatePostcode('', '12345') === false, 'empty country');
assert(validatePostcode(null, '12345') === false, 'null country');
assert(validatePostcode('US', null) === false, 'null postcode');
assert(validatePostcode('US', '  10001  ') === true, 'trimmed postcode');

// ─── getFormats ──────────────────────────────────────────────────

console.log('\n── getFormats ──');

const usFormats = getFormats('US');
assert(usFormats !== null && usFormats.length === 2, 'US has 2 formats');
assert(usFormats[0].format === '99999', 'US first format is 99999');

const gbFormats = getFormats('GB');
assert(gbFormats !== null && gbFormats.length === 6, 'GB has 6 formats');

assert(getFormats('ZZ') === null, 'unknown country returns null');
assert(getFormats(123) === null, 'non-string returns null');

// ─── getSupportedCountries ───────────────────────────────────────

console.log('\n── getSupportedCountries ──');

const countries = getSupportedCountries();
assert(Array.isArray(countries), 'returns an array');
assert(countries.length > 100, 'more than 100 country codes');
assert(countries.includes('US'), 'includes US');
assert(countries.includes('GB'), 'includes GB');
assert(countries[0] <= countries[1], 'sorted alphabetically');

// ─── validatePostcodeDetailed ────────────────────────────────────

console.log('\n── validatePostcodeDetailed ──');

// Valid postcode — check all fields
const usDetail = validatePostcodeDetailed('US', '10001');
assert(usDetail.valid === true, 'detailed US valid');
assert(usDetail.postcode === '10001', 'detailed US postcode');
assert(usDetail.countryCode === 'US', 'detailed US countryCode');
assert(usDetail.countryName === 'United States', 'detailed US countryName');
assert(usDetail.matchedFormat === '99999', 'detailed US matchedFormat');
assert(usDetail.significantFigures === 5, 'detailed US significantFigures');
assert(Array.isArray(usDetail.acceptedFormats) && usDetail.acceptedFormats.length === 2, 'detailed US acceptedFormats');
assert(usDetail.totalFormats === 2, 'detailed US totalFormats');
assert(usDetail.error === null, 'detailed US no error');
assert(usDetail.inputTrimmed === false, 'detailed US not trimmed');

// Valid GB postcode with matched format
const gbDetail = validatePostcodeDetailed('GB', 'SW1A 1AA');
assert(gbDetail.valid === true, 'detailed GB valid');
assert(gbDetail.countryName === 'United Kingdom', 'detailed GB countryName');
assert(gbDetail.matchedFormat === 'AA9A 9AA', 'detailed GB matchedFormat');
assert(gbDetail.totalFormats === 6, 'detailed GB totalFormats');

// Invalid format — known country
const usInvalid = validatePostcodeDetailed('US', 'ABCDE');
assert(usInvalid.valid === false, 'detailed US invalid valid=false');
assert(usInvalid.matchedFormat === null, 'detailed US invalid no matchedFormat');
assert(usInvalid.significantFigures === null, 'detailed US invalid no significantFigures');
assert(usInvalid.error === 'INVALID_FORMAT', 'detailed US invalid error=INVALID_FORMAT');
assert(usInvalid.countryName === 'United States', 'detailed US invalid still has countryName');
assert(usInvalid.acceptedFormats.length === 2, 'detailed US invalid has acceptedFormats');

// Unknown country
const zzDetail = validatePostcodeDetailed('ZZ', '12345');
assert(zzDetail.valid === false, 'detailed unknown country valid=false');
assert(zzDetail.error === 'UNKNOWN_COUNTRY', 'detailed unknown country error');
assert(zzDetail.countryName === null, 'detailed unknown country no name');
assert(zzDetail.acceptedFormats === null, 'detailed unknown country no formats');
assert(zzDetail.totalFormats === 0, 'detailed unknown country totalFormats=0');

// Invalid input (null)
const nullDetail = validatePostcodeDetailed(null, '12345');
assert(nullDetail.valid === false, 'detailed null input valid=false');
assert(nullDetail.error === 'INVALID_INPUT', 'detailed null input error=INVALID_INPUT');

// Trimmed input detection
const trimDetail = validatePostcodeDetailed('US', '  10001  ');
assert(trimDetail.valid === true, 'detailed trimmed valid');
assert(trimDetail.inputTrimmed === true, 'detailed trimmed detected');
assert(trimDetail.postcode === '10001', 'detailed trimmed postcode is clean');

// New country detailed
const ngDetail = validatePostcodeDetailed('NG', '100001');
assert(ngDetail.valid === true, 'detailed NG valid');
assert(ngDetail.countryName === 'Nigeria', 'detailed NG countryName');
assert(ngDetail.matchedFormat === '999999', 'detailed NG matchedFormat');

// ─── getCountryName ──────────────────────────────────────────────

console.log('\n── getCountryName ──');

assert(getCountryName('US') === 'United States', 'getCountryName US');
assert(getCountryName('gb') === 'United Kingdom', 'getCountryName gb lowercase');
assert(getCountryName('ZZ') === null, 'getCountryName unknown');
assert(getCountryName(123) === null, 'getCountryName non-string');
assert(getCountryName('NG') === 'Nigeria', 'getCountryName NG (new country)');

// ─── COUNTRY_NAMES ───────────────────────────────────────────────

console.log('\n── COUNTRY_NAMES ──');

assert(typeof COUNTRY_NAMES === 'object', 'COUNTRY_NAMES is object');
assert(Object.keys(COUNTRY_NAMES).length > 100, 'COUNTRY_NAMES has 100+ entries');
assert(COUNTRY_NAMES.US === 'United States', 'COUNTRY_NAMES.US');
assert(COUNTRY_NAMES.ZM === 'Zambia', 'COUNTRY_NAMES.ZM (new country)');

// ─── Summary ─────────────────────────────────────────────────────

console.log(`\n══════════════════════════════`);
console.log(`  ${passed} passed, ${failed} failed`);
console.log(`══════════════════════════════\n`);

process.exit(failed > 0 ? 1 : 0);
