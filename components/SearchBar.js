export default function SearchBar(props) {
  return (
    <input
      type="search"
      placeholder="Cari toko atau makanan"
      className="w-full rounded-full border border-line bg-white px-5 py-3 text-sm outline-none focus:border-brand"
      {...props}
    />
  );
}