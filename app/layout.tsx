import type { Metadata } from 'next'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { logout } from './actions'
import './globals.css'

export const metadata: Metadata = {
  title: 'Assessment Portal',
  description: 'Student exam results',
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  return (
    <html lang="en">
      <body>
        {user && (
          <header className="topbar">
            <div className="topbar-inner">
              <Link href="/students" className="brand">
                Assessment Portal
              </Link>
              <nav>
                <Link href="/students">Students</Link>
                <Link href="/exams">Exams</Link>
              </nav>
              <form action={logout} className="user">
                <span>{user.email}</span>
                <button type="submit" className="link-button">
                  Sign out
                </button>
              </form>
            </div>
          </header>
        )}
        <main className="container">{children}</main>
      </body>
    </html>
  )
}
