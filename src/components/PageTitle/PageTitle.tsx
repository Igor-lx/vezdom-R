export function PageTitle({ children }: { children: string }) {
  return (
    <>
      <title>{children + " · VEZDOM"}</title>
      <h1>{children}</h1>
    </>
  );
}
