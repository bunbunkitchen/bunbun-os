import { useRef, useState } from "react";

import { createProductStockOperationKey } from "../../services/productStockService";
import Button from "../ui/Button";
import Input from "../ui/Input";

export default function BatchSplitForm({ batch, onSave, onCancel }) {
  const [route, setRoute] = useState("");
  const [form, setForm] = useState({ frozenQty: "", rejectQty: "" });
  const [isSaving, setIsSaving] = useState(false);
  const operationKeyRef = useRef(null);
  const reject = Number(form.rejectQty);
  const usable = batch.target - reject;
  const frozen = route === "frozen" ? usable : route === "mixed" ? Number(form.frozenQty) : 0;
  const direct = usable - frozen;
  const allocation = { frozen, direct, reject };
  const valid = [reject, frozen, direct].every(n => Number.isInteger(n) && n >= 0)
    && batch.target > 0 && (usable === 0 || Boolean(route))
    && (route !== "mixed" || usable === 0 || (frozen > 0 && direct > 0));

  function handleChange(field, value) {
    setForm(previous => ({ ...previous, [field]: value }));
  }

  async function handleSubmit() {
    if (!valid || isSaving) return;
    const key = operationKeyRef.current || createProductStockOperationKey();
    operationKeyRef.current = key;
    setIsSaving(true);
    try {
      await onSave({ ...allocation, operationKey: key });
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <>
      <h2 className="text-xl font-bold">Hasil shaping</h2>
      <p className="mb-4 text-sm text-muted">{batch.recipe} · {batch.kode} · {batch.target} pcs</p>
      <fieldset disabled={isSaving} className="space-y-3">
        <legend className="mb-2 font-medium">Setelah dibentuk, adonan ke mana?</legend>
        <div className="grid grid-cols-2 gap-2">
          {[["frozen", "Semua Frozen"], ["direct", "Langsung Bake"], ["mixed", "Sebagian Frozen"]].map(([id, label]) => (
            <button type="button" key={id} aria-pressed={route === id} onClick={() => setRoute(id)}
              className={`rounded-xl border px-2 py-3 font-medium ${id === "mixed" ? "col-span-2" : ""} ${route === id ? "bg-espresso text-white" : "border-line"}`}>
              {label}
            </button>
          ))}
        </div>
        {route === "mixed" && usable > 0 && (
          <label className="block">Masuk frozen (pcs)
            <Input type="number" inputMode="numeric" min="1" max={usable - 1} step="1"
              value={form.frozenQty} onChange={e => handleChange("frozenQty", e.target.value)} />
          </label>
        )}
        <label className="block">Reject shaping (jika ada)
          <Input type="number" inputMode="numeric" min="0" max={batch.target} step="1" placeholder="0"
            value={form.rejectQty} onChange={e => handleChange("rejectQty", e.target.value)} />
        </label>
      </fieldset>
      <div aria-live="polite" className="mt-4 rounded-xl bg-linen p-3 text-sm font-semibold">
        {valid ? `Frozen ${frozen} · Bake ${direct} · Reject ${reject} pcs`
          : !Number.isInteger(reject) || usable < 0 || reject < 0 ? "Periksa jumlah reject."
          : route === "mixed" ? "Isi jumlah frozen. Sisanya otomatis masuk bake."
          : "Pilih tujuan adonan."}
      </div>
      <div className="mt-6 flex justify-end gap-3">
        <Button onClick={onCancel} disabled={isSaving}>Batal</Button>
        <Button onClick={handleSubmit} disabled={isSaving || !valid}>{isSaving ? "Menyimpan..." : "Simpan Hasil"}</Button>
      </div>
    </>
  );
}
