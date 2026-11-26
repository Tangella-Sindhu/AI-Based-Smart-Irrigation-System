"use client";
import Link from 'next/link';

export default function OfflinePage(){
  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--color-background)] p-6">
      <div className="max-w-xl text-center">
        <img src="/icons/icon-192x192.png" alt="App logo" className="mx-auto mb-6 h-24 w-24" />
        <h1 className="text-3xl font-bold mb-2">You're offline</h1>
        <p className="text-gray-700 mb-4">Some pages may be available from cache. Field and weather data previously viewed may still be visible.</p>
        <p className="text-gray-600 mb-6">Try reloading the page or check your network connection. You can still view cached content from other pages you visited earlier.</p>
        <Link href="/" className="rounded-lg bg-emerald-600 px-4 py-2 text-white">Go home</Link>
      </div>
    </div>
  )
}
