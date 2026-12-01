<div className="grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-3 sm:gap-2.5">
  <div className="min-w-0">
    <label className="mb-1 block font-bold text-[#3e2723]">Visit Date</label>
    <input
      type="date"
      value={visitDate}
      onChange={(e) => setVisitDate(e.target.value)}
      className="block min-w-0 w-full rounded-xl border-2 border-[#3e2723] bg-white px-3 py-2 text-xs text-[#3e2723] focus:outline-none"
    />
  </div>

  <div className="grid min-w-0 grid-cols-2 gap-2 sm:col-span-2 sm:gap-2.5">
    <div className="min-w-0">
      <label className="mb-1 block font-bold text-[#3e2723]">Treat Type</label>
      <select
        value={itemType}
        onChange={(e) => setItemType(e.target.value)}
        className="block min-w-0 w-full rounded-xl border-2 border-[#3e2723] bg-white px-2.5 py-2 text-xs text-[#3e2723] focus:outline-none"
      >
        {ITEM_TYPES.map((type) => (
          <option key={type} value={type}>
            {type}
          </option>
        ))}
      </select>
    </div>

    <div className="min-w-0">
      <label className="mb-1 block font-bold text-[#3e2723]">Price (₱)</label>
      <input
        type="number"
        step="0.01"
        min="0"
        placeholder="0.00"
        value={price}
        onChange={(e) => setPrice(e.target.value)}
        className="block min-w-0 w-full rounded-xl border-2 border-[#3e2723] bg-white px-2.5 py-2 text-xs text-[#3e2723] focus:outline-none"
      />
    </div>
  </div>
</div>
