import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import Badge from "@/components/Badge";
import Card from "@/components/Card";
import { toko, bags, rupiah } from "@/components/store/dummy";

export default async function DetailBag({ params }) {
  const { id } = await params;
  const bag = bags.find((b) => b.id === id);
  if (!bag) notFound();
  const penjual = toko.find((t) => t.id === bag.tokoId);

  return (
    <main className="min-h-screen bg-cream pb-36 text-ink">
      {/* Header Foto Bag */}
      <div className="relative h-60 w-full overflow-hidden bg-mint">
        <Image
          src={bag.image || penjual?.image || "/images/stores/artisan-bakery.jpg"}
          alt={bag.nama}
          fill
          unoptimized
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
        <Link
          href={`/store/${bag.tokoId}`}
          aria-label="Kembali"
          className="absolute left-5 top-5 flex h-10 w-10 items-center justify-center rounded-full bg-white/95 text-lg font-bold text-ink shadow-xs hover:bg-white"
        >
          ←
        </Link>
        {bag.kategori && (
          <div className="absolute bottom-4 left-5">
            <Badge>{bag.kategori}</Badge>
          </div>
        )}
      </div>

      <div className="space-y-4 px-5 pt-4">
        <Card>
          <h1 className="text-xl font-bold text-ink">{bag.nama}</h1>
          <p className="mt-0.5 text-sm text-muted">
            {penjual?.nama} · {penjual?.alamat}
          </p>
          <p className="mt-2.5 text-2xl font-bold text-brand-dark">
            {rupiah(bag.harga)}{" "}
            <s className="text-sm font-normal text-muted">
              {rupiah(bag.hargaAsli)}
            </s>
          </p>
        </Card>

        <Card>
          <h2 className="text-sm font-bold text-ink">Perkiraan Isi</h2>
          <p className="mt-1 text-sm leading-relaxed text-muted">{bag.isi}</p>
        </Card>

        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-2xl border border-brand-light bg-mint p-4">
            <p className="text-xs text-brand-dark">Jam Pickup</p>
            <p className="mt-0.5 font-bold text-brand-dark">
              {bag.pickup} WIB
            </p>
          </div>
          <div className="rounded-2xl border border-brand-light bg-mint p-4">
            <p className="text-xs text-brand-dark">Sisa Slot</p>
            <p className="mt-0.5 font-bold text-brand-dark">{bag.slot} bag</p>
          </div>
        </div>
      </div>

      {/* Tombol CTA di atas BottomNav */}
      <div className="fixed inset-x-0 bottom-20 z-20 mx-auto max-w-md px-5">
        <Link
          href={`/checkout?bag=${bag.id}`}
          className="block rounded-xl bg-brand-dark py-3.5 text-center text-sm font-bold text-white shadow-md transition hover:bg-brand"
        >
          Pesan Sekarang
        </Link>
      </div>
    </main>
  );
}
