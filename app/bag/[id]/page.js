import Link from "next/link";
import { notFound } from "next/navigation";
import { toko, bags, rupiah } from "@/components/store/dummy";

export default async function DetailBag({ params }) {
  const { id } = await params;
  const bag = bags.find((b) => b.id === id);
  if (!bag) notFound();
  const penjual = toko.find((t) => t.id === bag.tokoId);

  return (
    <main className="mx-auto min-h-screen max-w-md bg-[#F7F5EE] pb-40 text-[#1C2B20]">
      <div className="h-64 bg-[#CFE3CF] p-5">
        <Link href={`/store/${bag.tokoId}`} aria-label="Kembali" className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-xl">←</Link>
      </div>

      <div className="space-y-4 p-5">
        <section className="rounded-2xl bg-white p-4">
          <h1 className="text-2xl font-bold">{bag.nama}</h1>
          <p className="text-sm text-gray-600">{penjual?.nama}</p>
          <p className="mt-1 text-2xl font-bold text-[#1B5E20]">
            {rupiah(bag.harga)} <s className="text-sm font-normal text-gray-600">{rupiah(bag.hargaAsli)}</s>
          </p>
        </section>

        <section className="rounded-2xl bg-white p-4">
          <h2 className="font-bold">Perkiraan isi</h2>
          <p className="text-sm text-gray-600">{bag.isi}</p>
        </section>

        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-2xl bg-[#DDEEDB] p-4">
            <p className="text-xs">Jam pickup</p>
            <p className="font-bold">{bag.pickup}</p>
          </div>
          <div className="rounded-2xl bg-[#DDEEDB] p-4">
            <p className="text-xs">Sisa slot</p>
            <p className="font-bold">{bag.slot} bag</p>
          </div>
        </div>
      </div>

      {/* bottom-20 memberi ruang untuk bottom navigation */}
      <div className="fixed inset-x-0 bottom-20 mx-auto max-w-md px-5">
        <Link href={`/checkout?bag=${bag.id}`} className="block rounded-xl bg-[#1B5E20] py-4 text-center font-bold text-white">
          Pesan sekarang
        </Link>
      </div>
    </main>
  );
}
