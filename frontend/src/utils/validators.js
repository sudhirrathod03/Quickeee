
export function validateUpiId(upiId) {
  const cleaned = upiId.trim();
  if (!cleaned) return 'Enter your UPI ID (e.g. name@okaxis).';

  const upiPattern = /^[a-zA-Z0-9._-]{2,}@[a-zA-Z0-9]{2,}$/;
  if (!upiPattern.test(cleaned)) {
    return 'Enter a valid UPI ID (e.g. name@okhdfcbank).';
  }
  return '';
}


export function formatCardNumber(value) {
  const digits = value.replace(/\D/g, '').slice(0, 16);
  const groups = digits.match(/.{1,4}/g);
  return groups ? groups.join(' ') : '';
}


export function detectCardNetwork(value) {
  const digits = value.replace(/\D/g, '');
  if (!digits) return '';

  if (digits.startsWith('4')) return 'Visa';

  const firstTwo = Number(digits.slice(0, 2));
  const firstFour = Number(digits.slice(0, 4));
  if (
    (firstTwo >= 51 && firstTwo <= 55) ||
    (digits.length >= 4 && firstFour >= 2221 && firstFour <= 2720)
  ) {
    return 'Mastercard';
  }

  if (
    digits.startsWith('60') ||
    digits.startsWith('65') ||
    digits.startsWith('81') ||
    digits.startsWith('82') ||
    digits.startsWith('508') ||
    digits.startsWith('353') ||
    digits.startsWith('356')
  ) {
    return 'RuPay';
  }

  return '';
}


export function formatExpiry(value) {
  const digits = value.replace(/\D/g, '').slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}


export function validateCard({ number, expiry, cvv, name }) {
  const errors = {};
  const digits = number.replace(/\D/g, '');

  if (digits.length !== 16) {
    errors.number = 'Enter a 16-digit card number.';
  }

  if (!/^\d{2}\/\d{2}$/.test(expiry)) {
    errors.expiry = 'Use MM/YY format.';
  } else {
    const [month, year] = expiry.split('/').map(Number);
    const now = new Date();
    const currentYear = now.getFullYear() % 100;
    const currentMonth = now.getMonth() + 1;

    if (month < 1 || month > 12) {
      errors.expiry = 'Month must be between 01 and 12.';
    } else if (
      year < currentYear ||
      (year === currentYear && month < currentMonth)
    ) {
      errors.expiry = 'This card has expired.';
    }
  }

  if (!/^\d{3}$/.test(cvv)) {
    errors.cvv = 'Enter the 3-digit CVV.';
  }

  if (name.trim().length < 2) {
    errors.name = 'Enter the name printed on the card.';
  }

  return errors;
}

export function validateAddress({ name, phone, line1, city, pincode }) {
  const errors = {};
  const cleanPhone = phone.replace(/\D/g, '');
  const cleanPin = pincode.replace(/\D/g, '');

  if (name.trim().length < 2) {
    errors.name = 'Enter the recipient name.';
  }
  if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
    errors.phone = 'Enter a valid 10-digit Indian mobile number.';
  }
  if (line1.trim().length < 5) {
    errors.line1 = 'Enter house number, building, or street.';
  }
  if (city.trim().length < 2) {
    errors.city = 'Enter your city.';
  }
  if (!/^\d{6}$/.test(cleanPin)) {
    errors.pincode = 'Enter a 6-digit pincode.';
  }

  return errors;
}