/** "45000.00" → "Rp45.000"; "45000.50" → "Rp45.000,50" (desimal hanya bila bukan .00). */
export function formatRupiah(harga: string): string {
  const [bulat = '0', desimal = ''] = harga.split('.');
  const ribuan = bulat.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const adaSen = /[1-9]/.test(desimal);
  return `Rp${ribuan}${adaSen ? `,${desimal.padEnd(2, '0').slice(0, 2)}` : ''}`;
}
