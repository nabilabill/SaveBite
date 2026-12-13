import Link from "next/link";
import { notFound } from "next/navigation";
import { toko, bags, rupiah } from "@/components/store/dummy";

export default async function DetailToko({ params }) {
  const { id } = await params; // ambil id dari alamat, mis. /store/1
  const data = toko.find((t) => t.id === id);
  if (!data) notFound();
  const daftarBag = bags.filter((b) => b.tokoId === id);

  return (
    <main className="mx-auto min-h-screen max-w-md bg-[#F7F5EE] pb-24 text-[#1C2B20]">
      <div className="h-48 bg-[#CFE3CF] p-5">
        <Link href="/" aria-label="Kembali" className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-xl">←</Link>
      </div>

      <div className="space-y-4 p-5">
        <section className="rounded-2xl bg-white p-4">
          <h1 className="text-2xl font-bold">{data.nama}</h1>
          <p className="text-sm text-gray-600">{data.alamat}</p>
          <p className="mt-1 text-sm font-semibold text-[#1B5E20]">★ {data.rating} · {data.jarak}</p>
        </section>

        <h2 className="text-lg font-bold">Surprise Bag tersedia</h2>
        {daftarBag.map((bag) => (
          <Link key={bag.id} href={`/bag/${bag.id}`} className="flex gap-3 rounded-2xl bg-white p-3">
            <div className="h-20 w-20 rounded-xl bg-[#CFE3CF]" />
            <div>
              <p className="font-bold">{bag.nama}</p>
              <p className="text-sm text-gray-600">Sisa {bag.slot} · {bag.pickup}</p>
              <p className="font-bold text-[#1B5E20]">
                {rupiah(bag.harga)} <s className="text-xs font-normal text-gray-600">{rupiah(bag.hargaAsli)}</s>
              </p>
            </div>
          </Link>
        ))}

        <h2 className="text-lg font-bold">Ulasan</h2>
        {data.ulasan.map((u) => (
          <div key={u.id} className="rounded-2xl bg-white p-4 text-sm">
            <p className="font-bold">{u.nama}</p>
            <p className="text-gray-600">{u.isi}</p>
          </div>
        ))}
      </div>
    </main>
  );
}
