import Navbar from '@/components/layout/Navbar'
import BottomNav from '@/components/layout/BottomNav'

export default function MainLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <>
      <Navbar />
      <main className="max-w-md mx-auto pt-14 pb-20 min-h-dvh">
        {children}
      </main>
      <BottomNav />
    </>
  )
}