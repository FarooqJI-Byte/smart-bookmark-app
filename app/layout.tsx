import './globals.css'

export const metadata = {
  title: 'Smart Bookmark App',
  description: 'A simple real-time bookmark manager built with Next.js and Supabase',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-gradient-to-br from-indigo-100 via-sky-100 to-blue-200">
        <div className="flex justify-center px-4 py-12">
          {children}
        </div>
      </body>
    </html>
  )
}
