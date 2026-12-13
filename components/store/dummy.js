// Data contoh. Nanti diganti dengan data/stores.js atau Supabase.
export const toko = [
  {
    id: "1",
    nama: "Artisan Bakery Co.",
    alamat: "Kebayoran Baru, Jakarta Selatan",
    rating: 4.8,
    jarak: "1,2 km",
    ulasan: [{ id: 1, nama: "Pembeli contoh", isi: "Rotinya masih enak dan porsinya banyak." }],
  },
];

export const bags = [
  {
    id: "1",
    tokoId: "1",
    nama: "Surprise Bag Roti",
    isi: "Roti dan pastry yang belum terjual hari ini. Isi bisa berbeda-beda.",
    harga: 25000,
    hargaAsli: 75000,
    slot: 4,
    pickup: "17.00–20.00",
  },
];

export const rupiah = (n) => "Rp" + n.toLocaleString("id-ID");
