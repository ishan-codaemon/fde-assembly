import { useState, type FormEvent, type ReactNode } from 'react'

const DEFAULT_PASSWORD_HASH =
  '88f29539e2f3ed63faa5a7b21679c05e6e4ccaf196e19fa3c43f49eb54876f77'
const SESSION_KEY = 'fde_preview_unlocked_v1'

async function sha256Hex(text: string): Promise<string> {
  const bytes = new TextEncoder().encode(text)
  const digest = await crypto.subtle.digest('SHA-256', bytes)
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

export function PasswordGate({ children }: { children: ReactNode }) {
  const targetHash =
    import.meta.env.VITE_PREVIEW_PASSWORD_HASH || DEFAULT_PASSWORD_HASH

  const [unlocked, setUnlocked] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(SESSION_KEY) === targetHash
    } catch {
      return false
    }
  })
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [checking, setChecking] = useState(false)

  if (unlocked) {
    return <>{children}</>
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!password) return

    setChecking(true)
    setError(null)
    try {
      const hash = await sha256Hex(password)
      if (hash === targetHash) {
        try {
          sessionStorage.setItem(SESSION_KEY, targetHash)
        } catch {
          // Ignore storage errors
        }
        setUnlocked(true)
      } else {
        setError('Incorrect password. Please try again.')
      }
    } finally {
      setChecking(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#f9fafb] flex items-center justify-center p-4">
      <div className="w-full max-w-sm rounded-2xl border border-[#ddd] bg-white p-6 shadow-sm">
        <div className="flex flex-col items-center text-center mb-6">
          <img
            src={`${import.meta.env.BASE_URL}images/fde-logo.webp`}
            alt="Factory Direct Electrical"
            width={257}
            height={198}
            className="w-[120px] h-auto mb-3"
          />
          <h1 className="font-['Montserrat'] text-[18px] font-bold text-slate-800 m-0">
            Preview Access
          </h1>
          <p className="text-[13px] text-slate-800 mt-1 mb-0">
            Enter the password to view the Prefab Assembly Configurator.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label
              htmlFor="preview-password"
              className="block text-[12px] font-semibold text-slate-800 mb-1"
            >
              Password
            </label>
            <div className="relative">
              <input
                id="preview-password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value)
                  if (error) setError(null)
                }}
                placeholder="Enter password"
                autoFocus
                required
                className="w-full h-[40px] pl-3 pr-14 text-[13px] rounded-lg border border-[#ccc] bg-white text-slate-800 placeholder:text-slate-600 focus:outline-none focus:border-[#F5913B]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[11px] font-semibold text-slate-800 hover:text-[#F5913B] bg-transparent border-0 p-1 cursor-pointer"
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>

          {error && (
            <div className="rounded-lg bg-rose-50 border border-rose-200 px-3 py-2 text-[12px] font-medium text-rose-700">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={checking || !password}
            className="w-full py-2.5 px-4 rounded-lg bg-[#F5913B] hover:bg-[#e4812b] disabled:bg-slate-200 disabled:text-slate-600 text-white font-semibold text-[13px] uppercase tracking-wide transition-colors cursor-pointer disabled:cursor-not-allowed border-0"
          >
            {checking ? 'Checking...' : 'Unlock'}
          </button>
        </form>
      </div>
    </div>
  )
}
