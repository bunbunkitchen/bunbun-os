import { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { supabase } from "../../lib/supabase";
import Currency from "../ui/Currency";

const labels = ["Gaji baker / bulan", "Gaji helper / bulan", "Target terjual / bulan (pcs)", "Gas / pcs", "Listrik & air / pcs", "Kebersihan / pcs", "Perawatan / pcs", "Penyusutan / pcs", "Kemasan / pcs", "Kurir / perjalanan", "Perjalanan / minggu", "Bonus tim / pcs"];

function overhead(values) {
  if (!Array.isArray(values) || values.length !== labels.length ||
    values.some(x => x === "" || x == null || !Number.isSafeInteger(Number(x)) || Number(x)<0 || Number(x)>1e9) || !Number(values[2])) return null;
  const [baker, helper, qty, gas, power, cleaning, maintenance, depreciation, bag, trip, weekly, bonus] = values.map(Number);
  const raw = (baker + helper + trip * weekly * 52 / 12) / qty +
    gas + power + cleaning + maintenance + depreciation + bag + bonus;
  return Math.ceil(raw / 50) * 50;
}

export default function RecipeCostSummary({
  kategori = "",
  totalCost = 0,
  yieldQty = 0,
  yieldUnit = "pcs",
  costPerYield = 0,
}) {
  const { role, user } = useAuth();
  const filling = String(kategori).trim().toLowerCase() === "filling";
  const pcs = !filling && String(yieldUnit).trim().toLowerCase() === "pcs";
  const [budget, setBudget] = useState(null);
  const [draft, setDraft] = useState([]);
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    let active = true;
    async function read() {
      try {
        const { data, error } = await supabase.from("application_settings")
          .select("hpp_budget").eq("id", 1).eq("is_deleted", false).single();
        if (error || overhead(data?.hpp_budget) === null) throw new Error();
        if (active) {
          setBudget(data.hpp_budget);
          setDraft(data.hpp_budget);
        }
      } catch {
        if (active) setMessage("Pengaturan HPP gagal dimuat. Muat ulang halaman.");
      }
    }
    if (pcs) read();
    return () => { active = false; };
  }, [pcs]);

  const cost = pcs ? overhead(budget) : 0;
  const preview = overhead(draft);
  async function save() {
    if (saving || role !== "owner" || preview === null || !user) return;
    setSaving(true);
    try {
      const { data, error } = await supabase.from("application_settings")
        .update({ hpp_budget: draft.map(Number), updated_by: user.id, updated_at: new Date().toISOString() })
        .eq("id", 1).eq("is_deleted", false).eq("hpp_budget", JSON.stringify(budget))
        .select("hpp_budget").single();
      if (error || !data) throw new Error();
      setBudget(data.hpp_budget);
      setDraft(data.hpp_budget);
      setMessage("Tersimpan untuk seluruh resep per pcs selain isian.");
    } catch {
      setMessage("Gagal menyimpan atau data sudah berubah. Muat ulang halaman sebelum mencoba lagi.");
    } finally {
      setSaving(false);
    }
  }
  return <>
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
      <div className="rounded-xl border border-gray-200 bg-white p-5">
        <p className="text-sm text-gray-500">
          Total Biaya Resep
        </p>

        <p className="mt-2 text-2xl font-bold text-gray-900">
          <Currency value={totalCost} />
        </p>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-5">
        <p className="text-sm text-gray-500">
          Yield
        </p>

        <p className="mt-2 text-2xl font-bold text-gray-900">
          {yieldQty} {yieldUnit}
        </p>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-5">
        <p className="text-sm text-gray-500">
          HPP Bahan Baku per {yieldUnit}
        </p>

        <p className="mt-2 text-2xl font-bold text-amber-700">
          <Currency value={costPerYield} />
        </p>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-5">
        <p className="text-sm text-gray-500">
          Biaya Operasional per {yieldUnit}
        </p>

        <p className="mt-2 text-2xl font-bold text-gray-700">
          {cost === null ? "…" : <Currency value={cost} />}
        </p>
      </div>

      <div className="rounded-xl border border-amber-300 bg-amber-50 p-5">
        <p className="text-sm text-amber-700">
          Total HPP per {yieldUnit}
        </p>

        <p className="mt-2 text-2xl font-bold text-amber-800">
          {cost === null ? "…" : <Currency value={Number(costPerYield || 0) + cost} />}
        </p>
      </div>
    </div>
    {filling && <p className="mt-3 text-sm">Subresep isian · Biaya bahan per {yieldUnit} dihitung dari biaya satu batch dibagi hasilnya. Biaya operasional ditambahkan pada produk jadi.</p>}
    {!pcs && !filling && <p>Biaya operasional hanya berlaku untuk resep per pcs.</p>}
    {pcs && budget && role === "owner" && (
      <details className="mt-4 rounded-xl border p-4">
        <summary className="cursor-pointer font-semibold">Atur biaya HPP 2027</summary>
        <p className="my-3 text-sm">Perubahan langsung berlaku untuk semua resep per pcs selain isian. Kurir dibagi ke seluruh penjualan dengan asumsi 52 minggu per tahun. Total biaya tambahan dibulatkan ke atas ke kelipatan Rp50.</p>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {labels.map((label, i) => <label key={label} className="text-sm">{label}
            <input type="number" min={i === 2 ? 1 : 0} step="1" disabled={saving}
              className="block w-full rounded-lg border bg-white p-2 text-gray-900"
              value={draft[i]} onChange={e => {
                setMessage("");
                setDraft(draft.map((x,j) => i === j ? e.target.value : x));
              }} />
          </label>)}
        </div>
        <p className="my-3">{preview === null ? "Gunakan bilangan bulat positif atau nol. Target minimal 1 pcs." :
          <>Tambahan per pcs <Currency value={preview} /> · Total HPP <Currency value={Number(costPerYield || 0) + preview} /></>}</p>
        <button type="button" disabled={saving || preview === null}
          className="rounded-lg bg-stone-900 px-4 py-2 text-white disabled:opacity-50"
          onClick={save}>{saving ? "Menyimpan…" : "Simpan untuk semua resep per pcs selain isian"}</button>
      </details>
    )}
    {pcs && message && <p role="status" className="mt-2">{message}</p>}
  </>;
}
