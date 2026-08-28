/* Penundaan yang tidak bisa nyangkut.
   requestAnimationFrame berhenti total kalau tab dipindah ke belakang, jadi
   sequence transisi TIDAK boleh bergantung pada rAF saja. Di sini setTimeout
   dan rAF dijalankan bersamaan, mana yang duluan selesai itu yang dipakai.
   Perhitungan waktu memakai jam sungguhan (performance.now), bukan hitungan
   frame, supaya tetap benar setelah tab ditinggal lama. */

export function raceDelay(ms: number): Promise<void> {
  return new Promise<void>((resolve) => {
    if (typeof window === "undefined") {
      resolve();
      return;
    }

    let settled = false;
    const state: { timer: ReturnType<typeof setTimeout> | null } = { timer: null };

    const finish = () => {
      if (settled) return;
      settled = true;
      if (state.timer !== null) clearTimeout(state.timer);
      resolve();
    };

    state.timer = setTimeout(finish, ms);

    const start = performance.now();
    const step = () => {
      if (settled) return;
      if (performance.now() - start >= ms) finish();
      else requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
}
