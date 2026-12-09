function formatPhoneNumber(value: any) {
  if (!value) return value;

  const countryCode = value.substring(0, value.length - 10);
  const phoneNumber = value.substring(value.length - 10);

  return `+${countryCode}-${phoneNumber}`;
}

export default formatPhoneNumber;
