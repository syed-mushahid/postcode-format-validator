/**
 * postcode-validator  —  Browser build (IIFE)
 *
 * Exposes the global `PostcodeValidator` object with:
 *   .validatePostcode(countryCode, postcode) → boolean
 *   .validatePostcodeDetailed(countryCode, postcode) → ValidationResult
 *   .getFormats(countryCode) → array | null
 *   .getCountryName(countryCode) → string | null
 *   .getSupportedCountries() → string[]
 *   .POSTCODE_FORMATS → { [code]: [...] }
 *   .COUNTRY_NAMES    → { [code]: "Country Name" }
 */
;(function (root) {
  'use strict';

  // ── Format → Regex converter ─────────────────────────────────
  function formatToRegex(fmt) {
    var pattern = '^';
    for (var i = 0; i < fmt.length; i++) {
      var ch = fmt[i];
      if (ch === '9') {
        pattern += '[0-9]';
      } else if (ch === 'A') {
        pattern += '[A-Za-z]';
      } else {
        pattern += ch.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      }
    }
    pattern += '$';
    return new RegExp(pattern);
  }

  // ── Country names (for UI display) ───────────────────────────
  var COUNTRY_NAMES = {
    AD: 'Andorra', AF: 'Afghanistan', AI: 'Anguilla', AL: 'Albania',
    AM: 'Armenia', AR: 'Argentina', AS: 'American Samoa',
    AT: 'Austria', AU: 'Australia', AX: 'Åland Islands', AZ: 'Azerbaijan',
    BA: 'Bosnia and Herzegovina', BB: 'Barbados', BD: 'Bangladesh',
    BE: 'Belgium', BG: 'Bulgaria', BH: 'Bahrain', BM: 'Bermuda',
    BN: 'Brunei', BR: 'Brazil', BT: 'Bhutan', BY: 'Belarus',
    CA: 'Canada', CC: 'Cocos (Keeling) Islands', CH: 'Switzerland',
    CL: 'Chile', CN: 'China', CO: 'Colombia', CR: 'Costa Rica',
    CU: 'Cuba', CV: 'Cape Verde', CX: 'Christmas Island', CY: 'Cyprus',
    CZ: 'Czech Republic',
    DE: 'Germany', DK: 'Denmark', DO: 'Dominican Republic', DZ: 'Algeria',
    EC: 'Ecuador', EE: 'Estonia', EG: 'Egypt', ES: 'Spain', ET: 'Ethiopia',
    FI: 'Finland', FK: 'Falkland Islands', FM: 'Micronesia',
    FO: 'Faroe Islands', FR: 'France',
    GB: 'United Kingdom', GE: 'Georgia', GF: 'French Guyana',
    GG: 'Guernsey', GI: 'Gibraltar', GL: 'Greenland', GN: 'Guinea',
    GP: 'Guadeloupe', GR: 'Greece',
    GS: 'South Georgia and the South Sandwich Islands',
    GT: 'Guatemala', GU: 'Guam', GW: 'Guinea-Bissau',
    HN: 'Honduras', HR: 'Croatia', HT: 'Haiti', HU: 'Hungary',
    IC: 'Canary Islands', ID: 'Indonesia', IL: 'Israel', IM: 'Isle of Man',
    IN: 'India', IO: 'British Indian Ocean Territory', IQ: 'Iraq', IR: 'Iran',
    IS: 'Iceland', IT: 'Italy',
    JE: 'Jersey', JO: 'Jordan', JP: 'Japan',
    KE: 'Kenya', KG: 'Kyrgyzstan', KH: 'Cambodia', KR: 'South Korea',
    KV: 'Kosovo', KW: 'Kuwait', KY: 'Cayman Islands', KZ: 'Kazakhstan',
    LA: 'Laos', LB: 'Lebanon', LI: 'Liechtenstein', LK: 'Sri Lanka',
    LR: 'Liberia', LS: 'Lesotho', LT: 'Lithuania', LU: 'Luxembourg',
    LV: 'Latvia',
    MA: 'Morocco', MC: 'Monaco', MD: 'Moldova', ME: 'Montenegro',
    MG: 'Madagascar', MH: 'Marshall Islands', MK: 'North Macedonia',
    MM: 'Myanmar', MN: 'Mongolia', MP: 'Northern Mariana Islands',
    MQ: 'Martinique', MS: 'Montserrat', MT: 'Malta', MV: 'Maldives',
    MX: 'Mexico', MY: 'Malaysia',
    NC: 'New Caledonia', NE: 'Niger', NF: 'Norfolk Island', NG: 'Nigeria',
    NI: 'Nicaragua', NL: 'Netherlands', NO: 'Norway', NP: 'Nepal',
    NZ: 'New Zealand',
    OM: 'Oman',
    PA: 'Panama', PE: 'Peru', PG: 'Papua New Guinea', PH: 'Philippines',
    PK: 'Pakistan', PL: 'Poland', PM: 'Saint Pierre and Miquelon',
    PN: 'Pitcairn Islands', PR: 'Puerto Rico', PS: 'Palestine',
    PT: 'Portugal', PW: 'Palau', PY: 'Paraguay',
    RE: 'Réunion', RO: 'Romania', RS: 'Serbia', RU: 'Russia',
    SA: 'Saudi Arabia', SD: 'Sudan', SE: 'Sweden', SG: 'Singapore',
    SH: 'Saint Helena', SI: 'Slovenia', SK: 'Slovakia', SM: 'San Marino',
    SN: 'Senegal', SV: 'El Salvador', SZ: 'Eswatini',
    TC: 'Turks and Caicos Islands', TH: 'Thailand', TJ: 'Tajikistan',
    TM: 'Turkmenistan', TN: 'Tunisia', TR: 'Turkey',
    TT: 'Trinidad and Tobago', TW: 'Taiwan', TZ: 'Tanzania',
    UA: 'Ukraine', US: 'United States', UY: 'Uruguay', UZ: 'Uzbekistan',
    VA: 'Vatican City', VE: 'Venezuela', VI: 'US Virgin Islands',
    VN: 'Vietnam', WF: 'Wallis and Futuna',
    XY: 'St. Barthélemy', YT: 'Mayotte', ZA: 'South Africa', ZM: 'Zambia'
  };

  // ── Postcode format data ─────────────────────────────────────
  var POSTCODE_FORMATS = {
    AD: [ { format: '99999', significantFigures: 5 }, { format: 'AA999', significantFigures: 5 } ],
    AF: [ { format: '9999', significantFigures: 4 } ],
    AI: [ { format: 'AA-9999', significantFigures: 4 } ],
    AL: [ { format: '9999', significantFigures: 4 } ],
    AM: [ { format: '9999', significantFigures: 4 } ],
    AR: [ { format: '9999', significantFigures: 4 } ],
    AS: [ { format: '99999', significantFigures: 5 } ],
    AT: [ { format: '9999', significantFigures: 4 } ],
    AU: [ { format: '9999', significantFigures: 4 } ],
    AX: [ { format: '99999', significantFigures: 5 } ],
    AZ: [ { format: '999999', significantFigures: 6 }, { format: '9999', significantFigures: 4 } ],
    BA: [ { format: '99999', significantFigures: 5 } ],
    BB: [ { format: 'AA99999', significantFigures: 7 } ],
    BD: [ { format: '9999', significantFigures: 4 } ],
    BE: [ { format: '9999', significantFigures: 4 } ],
    BG: [ { format: '9999', significantFigures: 4 } ],
    BH: [ { format: '999', significantFigures: 3 }, { format: '9999', significantFigures: 4 } ],
    BM: [ { format: 'AA 99', significantFigures: 4 }, { format: 'AA99', significantFigures: 4 } ],
    BN: [ { format: 'AA9999', significantFigures: 6 } ],
    BR: [ { format: '99999', significantFigures: 5 }, { format: '99999-999', significantFigures: 5 }, { format: '99999999', significantFigures: 5 } ],
    BT: [ { format: '99999', significantFigures: 5 } ],
    BY: [ { format: '999999', significantFigures: 6 } ],
    CA: [ { format: 'A9A 9A', significantFigures: 6 }, { format: 'A9A 9A9', significantFigures: 6 } ],
    CC: [ { format: '9999', significantFigures: 4 } ],
    CH: [ { format: '9999', significantFigures: 4 } ],
    CL: [ { format: '9999999', significantFigures: 7 } ],
    CN: [ { format: '999999', significantFigures: 6 } ],
    CO: [ { format: '999999', significantFigures: 6 } ],
    CR: [ { format: '99999', significantFigures: 5 } ],
    CU: [ { format: '99999', significantFigures: 5 } ],
    CV: [ { format: '9999', significantFigures: 4 } ],
    CX: [ { format: '9999', significantFigures: 4 } ],
    CY: [ { format: '9999', significantFigures: 4 } ],
    CZ: [ { format: '999 99', significantFigures: 6 } ],
    DE: [ { format: '99999', significantFigures: 5 } ],
    DK: [ { format: '9999', significantFigures: 4 } ],
    DO: [ { format: '99999', significantFigures: 5 } ],
    DZ: [ { format: '99999', significantFigures: 5 } ],
    EC: [ { format: '999999', significantFigures: 6 } ],
    EE: [ { format: '99999', significantFigures: 5 } ],
    EG: [ { format: '99999', significantFigures: 5 } ],
    ES: [ { format: '99999', significantFigures: 5 } ],
    ET: [ { format: '9999', significantFigures: 4 } ],
    FI: [ { format: '99999', significantFigures: 5 } ],
    FK: [ { format: 'AAAA 9AA', significantFigures: 8 } ],
    FM: [ { format: '99999', significantFigures: 5 } ],
    FO: [ { format: '999', significantFigures: 3 } ],
    FR: [ { format: '99999', significantFigures: 5 } ],
    GB: [ { format: 'AA9A 9AA', significantFigures: 6 }, { format: 'A99 9AA', significantFigures: 5 }, { format: 'A9A 9AA', significantFigures: 5 }, { format: 'A9 9AA', significantFigures: 4 }, { format: 'AA99 9AA', significantFigures: 6 }, { format: 'AA9 9AA', significantFigures: 5 } ],
    GE: [ { format: '9999', significantFigures: 4 } ],
    GF: [ { format: '99999', significantFigures: 5 } ],
    GG: [ { format: 'AA99 9AA', significantFigures: 4 }, { format: 'AA9 9AA', significantFigures: 3 } ],
    GI: [ { format: 'AA99 9AA', significantFigures: 6 } ],
    GL: [ { format: '9999', significantFigures: 4 } ],
    GN: [ { format: '999', significantFigures: 3 } ],
    GP: [ { format: '99999', significantFigures: 5 } ],
    GR: [ { format: '999 99', significantFigures: 6 } ],
    GS: [ { format: 'AAAA 9AA', significantFigures: 8 } ],
    GT: [ { format: '99999', significantFigures: 5 } ],
    GU: [ { format: '99999', significantFigures: 5 }, { format: '99999-9999', significantFigures: 5 } ],
    GW: [ { format: '9999', significantFigures: 4 } ],
    HN: [ { format: '99999', significantFigures: 5 } ],
    HR: [ { format: '99999', significantFigures: 5 } ],
    HT: [ { format: '9999', significantFigures: 4 } ],
    HU: [ { format: '9999', significantFigures: 4 } ],
    IC: [ { format: '99999', significantFigures: 5 } ],
    ID: [ { format: '99999', significantFigures: 5 } ],
    IL: [ { format: '9999999', significantFigures: 7 } ],
    IM: [ { format: 'AA9 9AA', significantFigures: 5 }, { format: 'AA99 9AA', significantFigures: 6 } ],
    IN: [ { format: '999999', significantFigures: 6 } ],
    IO: [ { format: 'AAAA 9AA', significantFigures: 8 } ],
    IQ: [ { format: '99999', significantFigures: 5 } ],
    IR: [ { format: '9999999999', significantFigures: 10 }, { format: '99999-99999', significantFigures: 10 } ],
    IS: [ { format: '999', significantFigures: 3 } ],
    IT: [ { format: '99999', significantFigures: 5 } ],
    JE: [ { format: 'AA9 9AA', significantFigures: 3 } ],
    JO: [ { format: '99999', significantFigures: 5 } ],
    JP: [ { format: '999-9999', significantFigures: 8 } ],
    KE: [ { format: '99999', significantFigures: 5 } ],
    KG: [ { format: '999999', significantFigures: 6 } ],
    KH: [ { format: '99999', significantFigures: 5 } ],
    KR: [ { format: '99999', significantFigures: 5 } ],
    KV: [ { format: '99999', significantFigures: 5 } ],
    KW: [ { format: '99999', significantFigures: 5 } ],
    KY: [ { format: 'AA9-9999', significantFigures: 5 } ],
    KZ: [ { format: '999999', significantFigures: 6 } ],
    LA: [ { format: '99999', significantFigures: 5 } ],
    LB: [ { format: '9999 9999', significantFigures: 8 }, { format: '9999', significantFigures: 4 } ],
    LI: [ { format: '9999', significantFigures: 4 } ],
    LK: [ { format: '99999', significantFigures: 5 } ],
    LR: [ { format: '9999', significantFigures: 4 } ],
    LS: [ { format: '999', significantFigures: 3 } ],
    LT: [ { format: '99999', significantFigures: 5 } ],
    LU: [ { format: '9999', significantFigures: 4 } ],
    LV: [ { format: '9999', significantFigures: 4 } ],
    MA: [ { format: '99999', significantFigures: 5 } ],
    MC: [ { format: '99999', significantFigures: 5 } ],
    MD: [ { format: '9999', significantFigures: 4 } ],
    ME: [ { format: '99999', significantFigures: 5 } ],
    MG: [ { format: '999', significantFigures: 3 } ],
    MH: [ { format: '99999', significantFigures: 5 } ],
    MK: [ { format: '9999', significantFigures: 4 } ],
    MM: [ { format: '99999', significantFigures: 5 } ],
    MN: [ { format: '999999', significantFigures: 6 }, { format: '99999', significantFigures: 5 } ],
    MP: [ { format: '99999', significantFigures: 5 } ],
    MQ: [ { format: '99999', significantFigures: 5 } ],
    MS: [ { format: 'AAA9999', significantFigures: 7 } ],
    MT: [ { format: 'AAA 9999', significantFigures: 7 } ],
    MV: [ { format: '99999', significantFigures: 5 }, { format: '9999', significantFigures: 4 } ],
    MX: [ { format: '99999', significantFigures: 5 } ],
    MY: [ { format: '99999', significantFigures: 5 } ],
    NC: [ { format: '99999', significantFigures: 5 } ],
    NE: [ { format: '9999', significantFigures: 4 } ],
    NF: [ { format: '9999', significantFigures: 4 } ],
    NG: [ { format: '999999', significantFigures: 6 } ],
    NI: [ { format: '99999', significantFigures: 5 } ],
    NL: [ { format: '9999', significantFigures: 4 }, { format: '9999 AA', significantFigures: 4 } ],
    NO: [ { format: '9999', significantFigures: 4 } ],
    NP: [ { format: '99999', significantFigures: 5 } ],
    NZ: [ { format: '9999', significantFigures: 4 } ],
    OM: [ { format: '999', significantFigures: 3 } ],
    PA: [ { format: '9999', significantFigures: 4 } ],
    PE: [ { format: '99999', significantFigures: 5 } ],
    PG: [ { format: '999', significantFigures: 3 } ],
    PH: [ { format: '9999', significantFigures: 4 } ],
    PK: [ { format: '99999', significantFigures: 5 } ],
    PL: [ { format: '99-999', significantFigures: 6 } ],
    PM: [ { format: '99999', significantFigures: 5 } ],
    PN: [ { format: 'AAAA 9AA', significantFigures: 8 } ],
    PR: [ { format: '99999', significantFigures: 5 } ],
    PS: [ { format: '999', significantFigures: 3 } ],
    PT: [ { format: '9999-999', significantFigures: 8 } ],
    PW: [ { format: '99999', significantFigures: 5 } ],
    PY: [ { format: '9999', significantFigures: 4 } ],
    RE: [ { format: '99999', significantFigures: 5 } ],
    RO: [ { format: '999999', significantFigures: 6 } ],
    RS: [ { format: '99999', significantFigures: 5 } ],
    RU: [ { format: '999999', significantFigures: 6 } ],
    SA: [ { format: '99999', significantFigures: 5 }, { format: '99999-9999', significantFigures: 5 } ],
    SD: [ { format: '99999', significantFigures: 5 } ],
    SE: [ { format: '999 99', significantFigures: 6 } ],
    SG: [ { format: '999999', significantFigures: 6 } ],
    SH: [ { format: 'AAAA 9AA', significantFigures: 8 } ],
    SI: [ { format: '9999', significantFigures: 4 } ],
    SK: [ { format: '999 99', significantFigures: 6 } ],
    SM: [ { format: '99999', significantFigures: 5 } ],
    SN: [ { format: '99999', significantFigures: 5 } ],
    SV: [ { format: '9999', significantFigures: 4 } ],
    SZ: [ { format: 'A999', significantFigures: 4 } ],
    TC: [ { format: 'AAAA 9AA', significantFigures: 8 } ],
    TH: [ { format: '99999', significantFigures: 5 } ],
    TJ: [ { format: '999999', significantFigures: 6 } ],
    TM: [ { format: '999999', significantFigures: 6 } ],
    TN: [ { format: '9999', significantFigures: 4 } ],
    TR: [ { format: '99999', significantFigures: 5 } ],
    TT: [ { format: '999999', significantFigures: 6 } ],
    TW: [ { format: '999', significantFigures: 3 }, { format: '99999', significantFigures: 5 } ],
    TZ: [ { format: '99999', significantFigures: 5 } ],
    UA: [ { format: '99999', significantFigures: 5 } ],
    US: [ { format: '99999', significantFigures: 5 }, { format: '99999-9999', significantFigures: 5 } ],
    UY: [ { format: '99999', significantFigures: 5 } ],
    UZ: [ { format: '999999', significantFigures: 6 } ],
    VA: [ { format: '99999', significantFigures: 5 } ],
    VE: [ { format: '9999', significantFigures: 4 } ],
    VI: [ { format: '99999', significantFigures: 5 } ],
    VN: [ { format: '999999', significantFigures: 6 } ],
    WF: [ { format: '99999', significantFigures: 5 } ],
    XY: [ { format: '99999', significantFigures: 5 } ],
    YT: [ { format: '99999', significantFigures: 5 } ],
    ZA: [ { format: '9999', significantFigures: 4 } ],
    ZM: [ { format: '99999', significantFigures: 5 } ]
  };

  // Pre-compile regex patterns
  var codes = Object.keys(POSTCODE_FORMATS);
  for (var c = 0; c < codes.length; c++) {
    var entries = POSTCODE_FORMATS[codes[c]];
    for (var e = 0; e < entries.length; e++) {
      entries[e].regex = formatToRegex(entries[e].format);
    }
  }

  // ── Public API ───────────────────────────────────────────────

  function validatePostcode(countryCode, postcode) {
    if (typeof countryCode !== 'string' || typeof postcode !== 'string') return false;
    var code    = countryCode.trim().toUpperCase();
    var trimmed = postcode.trim();
    var formats = POSTCODE_FORMATS[code];
    if (!formats) return false;
    for (var i = 0; i < formats.length; i++) {
      if (formats[i].regex.test(trimmed)) return true;
    }
    return false;
  }

  function validatePostcodeDetailed(countryCode, postcode) {
    if (typeof countryCode !== 'string' || typeof postcode !== 'string') {
      return {
        valid: false,
        postcode: typeof postcode === 'string' ? postcode : String(postcode || ''),
        countryCode: typeof countryCode === 'string' ? countryCode.trim().toUpperCase() : String(countryCode || ''),
        countryName: null,
        matchedFormat: null,
        significantFigures: null,
        acceptedFormats: null,
        totalFormats: 0,
        inputTrimmed: false,
        error: 'INVALID_INPUT'
      };
    }

    var code = countryCode.trim().toUpperCase();
    var trimmed = postcode.trim();
    var inputTrimmed = trimmed !== postcode;
    var countryName = COUNTRY_NAMES[code] || null;

    var formats = POSTCODE_FORMATS[code];
    if (!formats) {
      return {
        valid: false, postcode: trimmed, countryCode: code, countryName: countryName,
        matchedFormat: null, significantFigures: null, acceptedFormats: null,
        totalFormats: 0, inputTrimmed: inputTrimmed, error: 'UNKNOWN_COUNTRY'
      };
    }

    var acceptedFormats = [];
    for (var j = 0; j < formats.length; j++) acceptedFormats.push(formats[j].format);

    for (var i = 0; i < formats.length; i++) {
      if (formats[i].regex.test(trimmed)) {
        return {
          valid: true, postcode: trimmed, countryCode: code, countryName: countryName,
          matchedFormat: formats[i].format, significantFigures: formats[i].significantFigures,
          acceptedFormats: acceptedFormats, totalFormats: formats.length,
          inputTrimmed: inputTrimmed, error: null
        };
      }
    }

    return {
      valid: false, postcode: trimmed, countryCode: code, countryName: countryName,
      matchedFormat: null, significantFigures: null,
      acceptedFormats: acceptedFormats, totalFormats: formats.length,
      inputTrimmed: inputTrimmed, error: 'INVALID_FORMAT'
    };
  }

  function getFormats(countryCode) {
    if (typeof countryCode !== 'string') return null;
    var code = countryCode.trim().toUpperCase();
    return POSTCODE_FORMATS[code] || null;
  }

  function getCountryName(countryCode) {
    if (typeof countryCode !== 'string') return null;
    var code = countryCode.trim().toUpperCase();
    return COUNTRY_NAMES[code] || null;
  }

  function getSupportedCountries() {
    return Object.keys(POSTCODE_FORMATS).sort();
  }

  // ── Export ────────────────────────────────────────────────────
  root.PostcodeValidator = {
    validatePostcode:         validatePostcode,
    validatePostcodeDetailed: validatePostcodeDetailed,
    getFormats:               getFormats,
    getCountryName:           getCountryName,
    getSupportedCountries:    getSupportedCountries,
    POSTCODE_FORMATS:         POSTCODE_FORMATS,
    COUNTRY_NAMES:            COUNTRY_NAMES
  };

})(typeof window !== 'undefined' ? window : this);
