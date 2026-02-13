'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'

type Bookmark = {
  id: string
  title: string
  url: string
  user_id: string
  created_at: string
}

export default function Home() {
  const [user, setUser] = useState<any>(null)
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([])
  const [title, setTitle] = useState('')
  const [url, setUrl] = useState('')
  const [loading, setLoading] = useState(false)

  // 🔹 Get session + listen for auth changes
  useEffect(() => {
    const fetchSession = async () => {
      const { data } = await supabase.auth.getSession()
      setUser(data.session?.user ?? null)
    }

    fetchSession()

    const { data: authListener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setUser(session?.user ?? null)
      }
    )

    return () => {
      authListener.subscription.unsubscribe()
    }
  }, [])

  // 🔹 Fetch bookmarks + subscribe realtime
  useEffect(() => {
    if (!user) {
      setBookmarks([])
      return
    }

    fetchBookmarks()

    const channel = supabase
      .channel('bookmarks-realtime')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'bookmarks',
          filter: `user_id=eq.${user.id}`,
        },
        () => fetchBookmarks()
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [user])

  // 🔹 Fetch bookmarks
  const fetchBookmarks = async () => {
    if (!user) return

    const { data, error } = await supabase
      .from('bookmarks')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })

    if (!error && data) {
      setBookmarks(data)
    }
  }

  // 🔹 Auth
  const signIn = async () => {
    await supabase.auth.signInWithOAuth({
      provider: 'google',
    })
  }

  const signOut = async () => {
    await supabase.auth.signOut()
  }

  // 🔹 Add bookmark
 const addBookmark = async (e: React.FormEvent) => {
  e.preventDefault()

  if (!user) return

  const trimmedTitle = title.trim()
  let trimmedUrl = url.trim()

  if (!trimmedTitle || !trimmedUrl) {
    alert("Title and URL are required")
    return
  }

  // Auto-add protocol if missing
  if (!/^https?:\/\//i.test(trimmedUrl)) {
    trimmedUrl = `https://${trimmedUrl}`
  }

  try {
    const parsedUrl = new URL(trimmedUrl)

    // Require hostname to contain at least one dot
    if (!parsedUrl.hostname.includes('.')) {
      throw new Error("Invalid domain")
    }

  } catch {
    alert("Please enter a valid URL (example: google.com)")
    return
  }

  const { data, error } = await supabase
    .from('bookmarks')
    .insert({
      user_id: user.id,
      title: trimmedTitle,
      url: trimmedUrl,
    })
    .select()

  if (error) {
    console.error(error)
    return
  }

  if (data) {
    setBookmarks((prev) => [data[0], ...prev])
  }

  setTitle('')
  setUrl('')
}


  // 🔹 Delete bookmark
  const deleteBookmark = async (id: string) => {
    const { error } = await supabase
      .from('bookmarks')
      .delete()
      .eq('id', id)

    if (!error) {
      // Immediately update UI
      setBookmarks((prev) => prev.filter((b) => b.id !== id))
    }
  }
  return (
    <main className="w-full max-w-2xl bg-white shadow-xl rounded-xl p-8">

      <header className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-slate-800">
          Smart Bookmark
        </h1>

        {user ? (
          <div className="flex items-center gap-4">
            <span className="text-sm text-slate-600">
              {user.email}
            </span>
            <button
              onClick={signOut}
              className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg transition"
            >
              Sign out
            </button>
          </div>
        ) : (
          <button
            onClick={signIn}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition"
          >
            Sign in with Google
          </button>
        )}
      </header>

      {user && (
        <form onSubmit={addBookmark} className="mb-8 space-y-4">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Bookmark title"
            className="w-full p-3 border border-slate-300 rounded-lg text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />

          <input
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://example.com"
            className="w-full p-3 border border-slate-300 rounded-lg text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />


          <button
            disabled={loading}
            className="w-full bg-green-600 hover:bg-green-700 text-white py-3 rounded-lg transition"
          >
            {loading ? 'Adding...' : 'Add Bookmark'}
          </button>
        </form>
      )}

      <section>
        {bookmarks.length === 0 ? (
          <div className="text-center text-slate-500 py-8">
            No bookmarks yet.
          </div>
        ) : (
          <ul className="space-y-4">
            {bookmarks.map((b) => (
              <li
                key={b.id}
                className="p-4 border border-slate-200 rounded-lg flex justify-between items-start hover:shadow-md transition"
              >
                <div>
                  <a
                    href={b.url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-blue-600 font-semibold hover:underline"
                  >
                    {b.title}
                  </a>
                  <div className="text-sm text-slate-500 break-all">
                    {b.url}
                  </div>
                </div>

                <button
                  onClick={() => deleteBookmark(b.id)}
                  className="text-sm text-red-500 hover:text-red-700"
                >
                  Delete
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

    </main>
  )
}