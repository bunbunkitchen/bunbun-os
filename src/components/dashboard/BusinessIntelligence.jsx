import Card from "../ui/Card";
import Currency from "../ui/Currency";

function RejectBadge({ rate = 0 }) {
  let color =
    "text-espresso bg-oat";

  if (rate >= 5) {
    color =
      "text-[#B56F69] bg-[#EECFCA]";
  } else if (rate >= 2) {
    color =
      "text-[#8F6A58] bg-[#C7A491]";
  }

  return (
    <span
      className={`rounded-full px-3 py-1 text-sm font-semibold ${color}`}
    >
      {Number(rate).toFixed(2)} %
    </span>
  );
}

export default function BusinessIntelligence({
  data,
  showFinance = false,
}) {
  if (!data) {
    return null;
  }

  return (
    <div>
      <h2 className="mb-5 text-2xl font-bold text-espresso">
        Business Intelligence
      </h2>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <h3 className="mb-5 text-lg font-semibold text-espresso">
            {showFinance
              ? "Insight Bulan Ini"
              : "Insight Produksi"}
          </h3>

          <div className="space-y-4">
            {showFinance && (
              <>
                <div className="flex justify-between">
                  <span className="text-muted">
                    Income
                  </span>

                  <strong className="text-espresso">
                    <Currency
                      value={
                        data.monthlyIncome
                      }
                    />
                  </strong>
                </div>

                <div className="flex justify-between">
                  <span className="text-muted">
                    Expense
                  </span>

                  <strong className="text-[#8F6A58]">
                    <Currency
                      value={
                        data.monthlyExpense
                      }
                    />
                  </strong>
                </div>

                <div className="flex justify-between">
                  <span className="text-muted">
                    Profit
                  </span>

                  <strong className="text-espresso">
                    <Currency
                      value={
                        data.monthlyProfit
                      }
                    />
                  </strong>
                </div>
              </>
            )}

            <div className="flex justify-between">
              <span className="text-muted">
                Produksi Bulan Ini
              </span>

              <strong className="text-espresso">
                {Number(
                  data.monthlyFinished || 0
                ).toLocaleString(
                  "id-ID"
                )}{" "}
                pcs
              </strong>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-muted">
                Reject Rate Hari Ini
              </span>

              <RejectBadge
                rate={
                  data.rejectRate || 0
                }
              />
            </div>

            <div className="flex justify-between">
              <span className="text-muted">
                Stok Rendah
              </span>

              <strong className="text-espresso">
                {data.lowStockCount || 0}
              </strong>
            </div>
          </div>
        </Card>

        <Card>
          <h3 className="mb-5 text-lg font-semibold text-espresso">
            Top Produk Bulan Ini
          </h3>

          {!data.productionByRecipe ||
          data.productionByRecipe.length ===
            0 ? (
            <p className="text-muted">
              Belum ada produksi.
            </p>
          ) : (
            <div className="space-y-3">
              {data.productionByRecipe
                .slice(0, 5)
                .map((recipe) => {
                  const max =
                    data
                      .productionByRecipe[0]
                      ?.selesai || 1;

                  const percent =
                    (recipe.selesai /
                      max) *
                    100;

                  return (
                    <div
                      key={recipe.kode}
                    >
                      <div className="flex justify-between text-sm">
                        <span className="text-espresso">
                          {recipe.nama}
                        </span>

                        <strong className="text-espresso">
                          {recipe.selesai}
                        </strong>
                      </div>

                      <div className="mt-1 h-2 rounded-full bg-linen">
                        <div
                          className="h-2 rounded-full bg-[#C7A491]"
                          style={{
                            width: `${percent}%`,
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
            </div>
          )}
        </Card>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card>
          <h3 className="mb-4 text-lg font-semibold text-espresso">
            Batch Sedang Berjalan
          </h3>

          {!data.activeBatchItems ||
          data.activeBatchItems.length ===
            0 ? (
            <p className="text-espresso">
              Tidak ada batch aktif.
            </p>
          ) : (
            <div className="space-y-3">
              {data.activeBatchItems.map(
                (batch) => (
                  <div
                    key={batch.id}
                    className="rounded-lg border border-line bg-linen p-3"
                  >
                    <div className="font-semibold text-espresso">
                      {batch.kode}
                    </div>

                    <div className="text-sm text-muted">
                      {batch.recipeNama}
                    </div>

                    <div className="mt-2 flex justify-between text-sm">
                      <span className="text-muted">
                        {batch.status}
                      </span>

                      <span className="font-medium text-espresso">
                        {batch.selesai} /{" "}
                        {batch.target}
                      </span>
                    </div>
                  </div>
                )
              )}
            </div>
          )}
        </Card>

        <Card>
          <h3 className="mb-4 text-lg font-semibold text-espresso">
            Bahan Hampir Habis
          </h3>

          {data.lowStockCount ===
          0 ? (
            <p className="text-espresso">
              Semua stok aman.
            </p>
          ) : (
            <div className="space-y-3">
              {data.lowStockItems?.map(
                (item) => (
                  <div
                    key={item.id}
                    className="flex justify-between rounded-lg border border-[#EECFCA] bg-[#FAEFED] p-3"
                  >
                    <div>
                      <div className="font-semibold text-espresso">
                        {item.nama}
                      </div>

                      <div className="text-sm text-muted">
                        Minimum{" "}
                        {
                          item.minimumStok
                        }{" "}
                        {item.satuan}
                      </div>
                    </div>

                    <strong className="text-[#B56F69]">
                      {item.stok}{" "}
                      {item.satuan}
                    </strong>
                  </div>
                )
              )}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}