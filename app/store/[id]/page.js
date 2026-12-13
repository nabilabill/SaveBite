import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import Badge from "@/components/Badge";
import Card from "@/components/Card";
import { toko, bags, rupiah } from "@/components/store/dummy";

export default async function DetailToko({ params }) {
  const { id } = await params;
  const data = toko.find((t) => t.id === id);
  if (!data) notFound();
  const daftarBag = bags.filter((b) => b.tokoId === id);

  return (
    <main className="min-h-screen bg-cream pb-8 text-ink">
      {/* Header Foto Toko */}
      <div className="relative h-52 w-full overflow-hidden bg-mint">
        <Image
          src={data.image}
          alt={data.nama}
          fill
          unoptimized
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-black/15 to-transparent" />
        <Link
          href="/"
          aria-label="Kembali"
          className="absolute left-5 top-5 flex h-10 w-10 items-center justify-center rounded-full bg-white/95 text-lg font-bold text-ink shadow-xs hover:bg-white"
        >
          ←
        </Link>
        <div className="absolute bottom-4 left-5 right-5 flex items-center justify-between">
          <Badge>{data.kategori}</Badge>
          <span className="rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-ink shadow-xs">
            ★ {data.rating}
          </span>
        </div>
      </div>

      <div className="space-y-4 px-5 pt-4">
        <Card>
          <h1 className="text-2xl font-bold text-ink">{data.nama}</h1>
          <p className="mt-1 text-sm text-muted">{data.alamat}</p>
          <p className="mt-2 text-xs font-semibold text-brand-dark">
            Jarak {data.jarak} dari lokasimu
          </p>
        </Card>

        <h2 className="text-base font-bold text-ink">
          Surprise Bag tersedia
        </h2>
        <div className="space-y-3">
          {daftarBag.map((bag) => (
            <Link key={bag.id} href={`/bag/${bag.id}`} className="block">
              <Card className="flex gap-3 p-3 transition hover:border-brand-light">
                <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-mint">
                  <Image
                    src={bag.image || data.image}
                    alt={bag.nama}
                    fill
                    unoptimized
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-bold text-ink">{bag.nama}</p>
                  <p className="mt-0.5 text-xs text-muted">
                    Sisa {bag.slot} bag · {bag.pickup} WIB
                  </p>
                  <p className="mt-2 font-bold text-brand-dark">
                    {rupiah(bag.harga)}{" "}
                    <s className="text-xs font-normal text-muted">
                      {rupiah(bag.hargaAsli)}
                    </s>
                  </p>
                </div>
              </Card>
            </Link>
          ))}
        </div>

        <h2 className="text-base font-bold text-ink">Ulasan Pembeli</h2>
        <div className="space-y-2.5">
          {data.ulasan.map((u) => (
            <Card key={u.id} className="p-4 text-sm">
              <p className="font-bold text-ink">{u.nama}</p>
              <p className="mt-1 text-xs leading-relaxed text-muted">
                {u.isi}
              </p>
            </Card>
          ))}
        </div>
      </div>
    </main>
  );
}
