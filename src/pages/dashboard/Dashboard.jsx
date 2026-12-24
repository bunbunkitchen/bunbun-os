import { useEffect, useState } from "react";

import { MdAttachMoney, MdMoneyOff, MdAccountBalanceWallet, MdBakeryDining, MdViewKanban, MdFactory, MdShoppingCart, MdWarning } from "react-icons/md";

import PageTitle from "../../components/ui/PageTitle";
import Currency from "../../components/ui/Currency";
import LoadingState from "../../components/ui/LoadingState";
import KpiCard from "../../components/dashboard/KpiCard";
import BusinessIntelligence from "../../components/dashboard/BusinessIntelligenceDemand";
import { useAuth } from "../../context/AuthContext";
import { getBusinessIntelligence, getDashboardSummary } from "../../services/dashboardService";
import { getProductDemandInsights } from "../../services/productDemandService";

export default function Dashboard() {
  const { role } = useAuth();
  const isOwner = role === "owner";
  const isAdmin = role === "admin";
  const isCashier = role === "cashier";

  const emptySummary = { income: 0, expense: 0, profit: 0, purchaseToday: 0, productionOrders: 0, draftOrders: 0, generatedOrders: 0, activeBatch: 0, finishedBatch: 0, finishedQty: 0, rejectedQty: 0, inventoryTransactions: 0, activeBatchItems: [] };
  const [summaryState, setSummaryState] = useState(null);
  const summary = summaryState?.role === role ? summaryState.data : emptySummary;
  const [businessIntelligence, setBusinessIntelligence] = useState(null);
  const [productDemand, setProductDemand] = useState({ topProductsBySales: [], topProductsByOutgoing: [] });
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState("");

  useEffect(() => {
    let isMounted = true;
    async function loadDashboard() {
      try {
        setPageError("");
        if (isCashier || isAdmin) {
          if (isCashier) {
            const summaryData = await getDashboardSummary();
            if (!isMounted) return;
            setSummaryState({ data: summaryData, role });
          }
          setBusinessIntelligence(null);
          setProductDemand({ topProductsBySales: [], topProductsByOutgoing: [] });
          return;
        }
        const [summaryData, intelligenceData, demandData] = await Promise.all([getDashboardSummary(), getBusinessIntelligence(), getProductDemandInsights()]);
        if (!isMounted) return;
        setSummaryState({ data: summaryData, role });
        setBusinessIntelligence(intelligenceData);
        setProductDemand(demandData);
      } catch (error) {
        console.error("Gagal memuat dashboard:", error);
        if (isMounted) setPageError(error?.message || "Dashboard gagal dimuat.");
      } finally {
        if (isMounted) setLoading(false);
      }
    }
    void loadDashboard();
    return () => { isMounted = false; };
  }, [role, isAdmin, isCashier]);

  if (loading) return <LoadingState message="Memuat dashboard..." />;
  if (isCashier) {
    return (
      <div>
        <PageTitle title="Ringkasan Kasir" subtitle="Pemasukan dan pengeluaran hari ini" />
        {pageError && <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">{pageError}</div>}
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          <KpiCard title="Pemasukan Hari Ini" value={<Currency value={summary.income} />} subtitle="Setoran bersih Bunbun yang dicatat" icon={<MdAttachMoney />} tone="green" />
          <KpiCard title="Pengeluaran Hari Ini" value={<Currency value={summary.expense} />} subtitle="Pengeluaran yang dicatat" icon={<MdMoneyOff />} tone="red" />
          <KpiCard title="Selisih Hari Ini" value={<Currency value={summary.profit} />} subtitle="Belum memperhitungkan HPP aktual" icon={<MdAccountBalanceWallet />} tone={summary.profit >= 0 ? "amber" : "red"} />
        </div>
      </div>
    );
  }
  if (isAdmin) {
    return (
      <div>
        <PageTitle title="Manajemen Pengguna" subtitle="Akses Admin dibatasi untuk mengelola akun operasional Bunbun Kitchen." />
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900">
          Gunakan menu User Management untuk mengundang, mengubah role operasional, atau menonaktifkan pengguna.
        </div>
      </div>
    );
  }
  const lowStockCount = businessIntelligence?.lowStockCount ?? 0;

  return (
    <div>
      <PageTitle title="Dashboard" subtitle="Ringkasan operasional bunbun. BAKEHOUSE hari ini" />
      {pageError && <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">{pageError}</div>}
      <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
        {isOwner && <>
          <KpiCard title="Pemasukan Hari Ini" value={<Currency value={summary.income} />} subtitle="Bagian pendapatan Bunbun" icon={<MdAttachMoney />} tone="green" />
          <KpiCard title="Pengeluaran Hari Ini" value={<Currency value={summary.expense} />} subtitle="Seluruh biaya operasional" icon={<MdMoneyOff />} tone="red" />
          <KpiCard title="Saldo Hari Ini" value={<Currency value={summary.profit} />} subtitle="Pemasukan dikurangi pengeluaran" icon={<MdAccountBalanceWallet />} tone={summary.profit >= 0 ? "amber" : "red"} />
          <KpiCard title="Pembelian Hari Ini" value={<Currency value={summary.purchaseToday} />} subtitle="Pembelian bahan baku" icon={<MdShoppingCart />} tone="amber" />
        </>}
        <KpiCard title="Hasil Produksi" value={`${Number(summary.finishedQty || 0).toLocaleString("id-ID")} pcs`} subtitle="Produk selesai hari ini" icon={<MdBakeryDining />} tone="blue" />
        <KpiCard title="Batch Aktif" value={summary.activeBatch || 0} subtitle="Batch belum Finished" icon={<MdViewKanban />} tone="amber" />
        <KpiCard title="Production Order" value={summary.productionOrders || 0} subtitle={`${summary.draftOrders || 0} Draft · ${summary.generatedOrders || 0} Generated`} icon={<MdFactory />} tone="gray" />
        <KpiCard title="Stok Rendah" value={lowStockCount} subtitle={lowStockCount > 0 ? "Bahan perlu diperiksa" : "Semua stok dalam batas aman"} icon={<MdWarning />} tone={lowStockCount > 0 ? "red" : "green"} />
      </div>
      <div className="mt-8"><BusinessIntelligence data={businessIntelligence} productDemand={productDemand} showFinance={isOwner} /></div>
    </div>
  );
}
