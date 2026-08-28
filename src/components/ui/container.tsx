import { cn } from "@/lib/cn";

export function Container({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("mx-auto w-full max-w-[1320px] px-5 md:px-8 lg:px-10", className)}>
      {children}
    </div>
  );
}

/** Section standar dengan jarak vertikal yang konsisten. */
export function Section({
  children,
  className,
  id,
  labelledBy,
}: {
  children: React.ReactNode;
  className?: string;
  id?: string;
  labelledBy?: string;
}) {
  return (
    <section
      id={id}
      aria-labelledby={labelledBy}
      className={cn("border-t border-rule py-16 md:py-24 lg:py-28", className)}
    >
      <Container>{children}</Container>
    </section>
  );
}
