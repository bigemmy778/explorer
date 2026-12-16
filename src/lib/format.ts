// "₦185,000". Built by hand because older Android engines format numbers inconsistently.
export function formatNaira(amount: number): string {
  return `₦${Math.round(amount).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",")}`;
}
