"use client";
import { useState } from "react";
import Link from "next/link";
import Card from "@/components/Card";
import Badge from "@/components/Badge";
import SearchBar from "@/components/SearchBar";
import { stores } from "@/data/stores";

const rupiah = (n) => "Rp" + n.toLocaleString("id-ID");

const kategoriList = [
  { label: "Semua", value: "Semua" },
  { label: "Roti & Kue", value: "Roti & Kue" },
  { label: "Makanan", value: "Makanan" },
  { label: "Minuman", value: "Minuman" },
];
const jarakList = [
  { label: "Semua", value: Infinity },
  { label: "Maks 1 km", value: 1 },
  { label: "Maks 3 km", value: 3 },
  { label: "Maks 5 km", value: 5 },
];
const hargaList = [
  { label: "Semua", value: Infinity },
  { label: "Maks Rp15rb", value: 15000 },
  { label: "Maks Rp20rb", value: 20000 },
  { label: "Maks Rp25rb", value: 25000 },
];
const ratingList = [
  { label: "Semua", value: 0 },
  { label: "4,5 ke atas", value: 4.5 },
  { label: "4,8 ke atas", value: 4.8 },
];

function Chips({ options, value, onChange }) {
  return (
    <div className="flex gap-2 overflow-x-auto pb-1">
      {options.map((o) => (
        <button
          key={o.label}
          onClick={() => onChange(o)}
          className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium ${
            value.label === o.label ? "bg-brand text-white" : "border border-line bg-white text-muted"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export default function Explore() {
  const [q, setQ] = useState("");
  const [kategori, setKategori] = useState(kategoriList[0]);
  const [jarak, setJarak] = useState(jarakList[0]);
  const [harga, setHarga] = useState(hargaList[0]);
  const [rating, setRating] = useState(ratingList[0]);

  const hasil = stores.filter(
    (s) =>
      s.name.toLowerCase().includes(q.toLowerCase()) &&
      (kategori.value === "Semua" || s.category === kategori.value) &&
      s.distanceKm <= jarak.value &&
      s.price <= harga.value &&
      s.rating >= rating.value
  );

  return (
    <main className="px-5 pt-6">
      <h1 className="text-2xl font-bold text-brand">Explore</h1>

      <div className="mt-4">
        <SearchBar value={q} onChange={(e) => setQ(e.target.value)} />
      </div>

      <p className="mb-2 mt-5 text-sm font-semibold">Kategori</p>
      <Chips options={kategoriList} value={kategori} onChange={setKategori} />
      <p className="mb-2 mt-3 text-sm font-semibold">Jarak</p>
      <Chips options={jarakList} value={jarak} onChange={setJarak} />
      <p className="mb-2 mt-3 text-sm font-semibold">Harga</p>
      <Chips options={hargaList} value={harga} onChange={setHarga} />
      <p className="mb-2 mt-3 text-sm font-semibold">Rating</p>
      <Chips options={ratingList} value={rating} onChange={setRating} />

      <p className="mb-3 mt-6 text-sm text-muted">{hasil.length} toko ditemukan</p>
      <div className="space-y-3">
        {hasil.map((s) => (
          <Link key={s.id} href={`/store/${s.id}`} className="block">
            <Card className="flex items-center gap-3 p-3">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-mint text-xs text-muted">Foto</div>
              <div className="flex-1">
                <h3 className="text-sm font-semibold">{s.name}</h3>
                <p className="text-xs text-muted">
                  {s.category} | {String(s.distanceKm).replace(".", ",")} km | {s.pickup}
                </p>
                <p className="mt-1 text-sm">
                  <span className="font-bold text-brand">{rupiah(s.price)}</span>{" "}
                  <span className="text-xs text-muted line-through">{rupiah(s.originalPrice)}</span>
                </p>
              </div>
              <Badge>{"\u2605"} {s.rating}</Badge>
            </Card>
          </Link>
        ))}
        {hasil.length === 0 && (
          <p className="py-8 text-center text-sm text-muted">Toko tidak ditemukan. Coba ubah pencarian atau filter.</p>
        )}
      </div>
    </main>
  );
}