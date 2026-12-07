import { container } from "@/components/ui/styles";

/**
 * T1 Energy split row: a square-marked mono label on the left (columns 1–3) and the
 * statement on the right (columns 6–12). Used wherever a section opens.
 */
export function SplitRow({
  label,
  id,
  children,
  className = "",
}: {
  label: string;
  id?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`${container} grid grid-cols-12 gap-y-6 ${className}`}>
      <p id={id} className="label label-square col-span-12 md:col-span-3">
        {label}
      </p>
      <div className="col-span-12 md:col-span-7 md:col-start-6">{children}</div>
    </div>
  );
}
