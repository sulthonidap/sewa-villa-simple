/**
 * Foto untuk halaman utama.
 * Taruh file foto di folder /public/foto lalu isi `src`, contoh: "/foto/kolam.jpg".
 * Selama `src` kosong, yang tampil kotak placeholder berlabel.
 *
 * Foto saat ini SEMENTARA, dari Unsplash (Unsplash License: boleh dipakai gratis,
 * termasuk komersial, tanpa wajib mencantumkan nama). Ganti dengan foto villa asli.
 *   kolam.jpg        https://unsplash.com/photos/ZkcfXySL_18
 *   ruang-santai.jpg https://unsplash.com/photos/Z85GaA1NIm8
 *   kamar.jpg        https://unsplash.com/photos/fBdlytm6Hp8
 *   dapur.jpg        https://unsplash.com/photos/z6IUJy2dnpg
 *   kamar-mandi.jpg  https://unsplash.com/photos/lGZn1emiDpo
 *   tampak-atas.jpg  https://unsplash.com/photos/UjUmHt1MIhM
 */
export type Photo = {
  src: string;
  alt: string;
  /** Titik fokus saat foto dipotong, CSS object-position. Default "center". */
  position?: string;
};

export const heroPhoto: Photo = {
  src: "/foto/kolam.jpg",
  alt: "Kolam renang di tengah taman tropis",
  position: "50% 72%",
};

export const gallery: Photo[] = [
  { src: "/foto/ruang-santai.jpg", alt: "Ruang santai dengan jendela besar" },
  { src: "/foto/kamar.jpg", alt: "Kamar tidur utama", position: "60% center" },
  { src: "/foto/dapur.jpg", alt: "Dapur dan ruang makan", position: "center 65%" },
  { src: "/foto/kamar-mandi.jpg", alt: "Kamar mandi semi terbuka" },
  { src: "/foto/tampak-atas.jpg", alt: "Tampak atas villa dan kolam" },
];
