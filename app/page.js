import Link from "next/link";
import Card from "@/components/Card";
import Badge from "@/components/Badge";
import SearchBar from "@/components/SearchBar";
import { categories, bags, popular } from "@/data/stores";

const rupiah = (n) => "Rp" + n.toLocaleString("id-ID");

export default function Home() {
  return (
    <main className="px-5 pt-6">
      <p className="text-sm text-muted">Mau selamatkan makanan apa hari ini?</p>
      <h1 className="text-2xl font-bold text-brand">Hai, Nabila</h1>

      <div className="mt-4">
        <SearchBar />
      </div>

      <h2 className="mb-3 mt-6 text-lg font-semibold">Kategori</h2>
      <div className="flex gap-2 overflow-x-auto pb-1">
        {categories.map((c, i) => (
          <span
            key={c}
            className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium ${
              i === 0 ? "bg-brand text-white" : "border border-line bg-white text-muted"
            }`}
          >
            {c}
          </span>
        ))}
      </div>

      <div className="mb-3 mt-6 flex items-center justify-between">
        <h2 className="text-lg font-semibold">Surprise Bag Terdekat</h2>
        <span className="text-sm font-medium text-brand">Lihat Semua</span>
      </div>
      <div className="-mx-5 flex gap-3 overflow-x-auto px-5 pb-2">
        {bags.map((b) => (
          <Link key={b.id} href={`/store/${b.id}`} className="shrink-0">
            <Card className="w-44 p-3">
              <div className="mb-2 flex h-24 items-center justify-center rounded-xl bg-mint text-xs text-muted">Foto</div>
              <h3 className="text-sm font-semibold leading-tight">{b.name}</h3>
              <p className="mt-1 text-xs text-muted">{b.distance} | {b.pickup}</p>
              <p className="mt-2 text-sm">
                <span className="font-bold text-brand">{rupiah(b.price)}</span>{" "}
                <span className="text-xs text-muted line-through">{rupiah(b.originalPrice)}</span>
              </p>
            </Card>
          </Link>
        ))}
      </div>

      <div className="mb-3 mt-6 flex items-center justify-between">
        <h2 className="text-lg font-semibold">Toko Populer</h2>
        <span className="text-sm font-medium text-brand">Lihat Semua</span>
      </div>
      <div className="space-y-3">
        {popular.map((s) => (
          <Link key={s.id} href={`/store/${s.id}`} className="block">
            <Card className="flex items-center gap-3 p-3">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-mint text-xs text-muted">Foto</div>
              <div className="flex-1">
                <h3 className="text-sm font-semibold">{s.name}</h3>
                <p className="text-xs text-muted">{s.distance} | {s.pickup}</p>
              </div>
              <Badge>{"\u2605"} {s.rating}</Badge>
            </Card>
          </Link>
        ))}
      </div>
    </main>
  );
}