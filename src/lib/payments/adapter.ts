/* =============================================================================
   LAPISAN ADAPTER PEMBAYARAN — SENGAJA KOSONG
   -----------------------------------------------------------------------------
   Website ini TIDAK memakai payment gateway. Pembayaran diurus langsung di
   bengkel atau lewat WhatsApp.

   Lapisan ini disediakan supaya penambahan pembayaran online nanti tidak perlu
   mengubah alur booking. Kalau suatu saat dibutuhkan:
     1. Buat implementasi PaymentAdapter untuk penyedia yang dipilih.
     2. Ganti nilai `payments` di bawah.
     3. Panggil payments.createCharge() setelah booking berhasil dibuat.

   Selama isActive bernilai false, tidak ada bagian UI yang menampilkan harga,
   tombol bayar, atau apa pun yang berhubungan dengan pembayaran.
   ========================================================================== */

export interface ChargeRequest {
  bookingId: string;
  /** Dalam rupiah, bilangan bulat. */
  amount: number;
  description: string;
}

export interface ChargeResult {
  /** URL halaman pembayaran yang harus dibuka pelanggan. */
  redirectUrl: string;
  reference: string;
}

export interface PaymentAdapter {
  readonly isActive: boolean;
  createCharge(req: ChargeRequest): Promise<ChargeResult>;
  getStatus(reference: string): Promise<"pending" | "paid" | "failed">;
}

export const noopPayments: PaymentAdapter = {
  isActive: false,
  async createCharge() {
    throw new Error(
      "Pembayaran online belum diaktifkan. Lihat src/lib/payments/adapter.ts"
    );
  },
  async getStatus() {
    throw new Error(
      "Pembayaran online belum diaktifkan. Lihat src/lib/payments/adapter.ts"
    );
  },
};

export const payments: PaymentAdapter = noopPayments;
