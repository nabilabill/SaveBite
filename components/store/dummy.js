import { stores } from "@/data/stores";

export const toko = stores.map((s) => ({
  id: String(s.id),
  nama: s.name,
  kategori: s.category,
  alamat: s.location,
  rating: s.rating,
  jarak: `${String(s.distanceKm).replace(".", ",")} km`,
  image: s.image,
  ulasan: [
    {
      id: 1,
      nama: "Nabila",
      isi: `Makanan dari ${s.name} masih segar dan porsinya pas banget!`,
    },
    {
      id: 2,
      nama: "Ikhsan",
      isi: "Proses pickup cepat, tinggal scan QR di kasir.",
    },
  ],
}));

export const bags = stores.map((s) => ({
  id: String(s.id),
  tokoId: String(s.id),
  nama: s.bagName,
  isi: s.description,
  harga: s.price,
  hargaAsli: s.originalPrice,
  slot: s.slot,
  pickup: s.pickup,
  image: s.image,
  kategori: s.category,
}));

export const rupiah = (n) => "Rp" + n.toLocaleString("id-ID");
