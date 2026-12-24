export default function KpiCard({
  title,
  value,
  subtitle,
  icon,
  tone = "amber",
}) {
  const selectedTone = {
    card: "border-line bg-white",
    icon: tone === "green" ? "bg-espresso text-white" : "bg-linen text-espresso",
    value: "text-espresso tabular-nums",
  };

  return (
    <div
      className={`
        rounded-2xl
        border
        p-5
        shadow-sm
        transition-all
        duration-200

        hover:shadow-md
        ${selectedTone.card}
      `}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-sm font-medium text-muted">
            {title}
          </p>

          <p
            className={`
              mt-2
              text-2xl
              font-bold
              ${selectedTone.value}
            `}
          >
            {value}
          </p>

          {subtitle && (
            <p className="mt-2 text-xs text-muted">
              {subtitle}
            </p>
          )}
        </div>

        {icon && (
          <div
            className={`
              flex
              h-11
              w-11
              shrink-0
              items-center
              justify-center
              rounded-xl
              text-2xl
              ${selectedTone.icon}
            `}
          >
            {icon}
          </div>
        )}
      </div>
    </div>
  );
}