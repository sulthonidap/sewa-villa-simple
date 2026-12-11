/** Dirender ulang setiap pindah halaman dashboard → transisi fade lembut. */
export default function DashboardTemplate({ children }: { children: React.ReactNode }) {
  return <div className="page-enter">{children}</div>;
}
