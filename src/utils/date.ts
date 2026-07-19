type VietnameseDateSeparator = "/" | ".";

const ISO_DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

export function formatVietnameseDate(
  isoDate: string,
  separator: VietnameseDateSeparator = "/",
) {
  const match = ISO_DATE_PATTERN.exec(isoDate);

  if (!match) {
    return isoDate;
  }

  const [, year, month, day] = match;
  return [day, month, year].join(separator);
}

export function formatVietnameseDateRange(
  startDate: string,
  endDate: string,
  separator: VietnameseDateSeparator = "/",
) {
  return `${formatVietnameseDate(startDate, separator)} — ${formatVietnameseDate(
    endDate,
    separator,
  )}`;
}

export function formatVietnameseShortDate(isoDate: string) {
  const match = ISO_DATE_PATTERN.exec(isoDate);

  if (!match) {
    return isoDate;
  }

  const [, , month, day] = match;
  return `${day}/${month}`;
}
