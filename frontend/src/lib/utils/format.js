export function formatNumberWithCommas(number) {
  if (number === undefined || number === null || Number.isNaN(Number(number))) {
    return "0";
  }
  return Number(number)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}
