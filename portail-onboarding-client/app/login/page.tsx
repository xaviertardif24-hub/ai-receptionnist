'use client'

import { useState, useTransition } from 'react'
import { login, signup } from './actions'

export default function LoginPage() {
  const [isLogin, setIsLogin] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError(null)
    setSuccess(null)

    const formData = new FormData(e.currentTarget)

    startTransition(async () => {
      if (isLogin) {
        const res = await login(formData)
        if (res?.error) {
          setError(res.error)
        }
      } else {
        const res = await signup(formData)
        if (res?.error) {
          setError(res.error)
        } else if (res?.success) {
          setSuccess(res.success)
        }
      }
    })
  }

  return (
    <main className="relative min-h-screen flex items-center justify-center overflow-hidden bg-[#09090b] text-zinc-100 font-sans selection:bg-[#4f46e5]/30">
      {/* Éléments de design d'arrière-plan premium */}
      <div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] rounded-full bg-[#312e81]/15 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 translate-x-1/2 translate-y-1/2 w-[350px] h-[350px] rounded-full bg-[#1e1b4b]/20 blur-[100px] pointer-events-none" />
      
      {/* Lignes de quadrillage fines pour l'esthétique studio de création */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1f293708_1px,transparent_1px),linear-gradient(to_bottom,#1f293708_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] pointer-events-none" />

      <div className="relative z-10 w-full max-w-md px-6 py-12">
        {/* En-tête / Logo d'agence */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-tr from-[#4f46e5] to-[#818cf8] shadow-[0_0_20px_rgba(79,70,229,0.3)] mb-4">
            <span className="text-xl font-bold text-white tracking-wider">U</span>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-white">
            Uprising Studio
          </h1>
          <p className="text-sm text-zinc-400 mt-2">
            Votre espace client intelligent et automatisé.
          </p>
        </div>

        {/* Formulaire en verre dépoli */}
        <div className="bg-zinc-900/40 backdrop-blur-xl border border-zinc-800/80 shadow-2xl rounded-2xl p-8 relative overflow-hidden">
          {/* Ligne lumineuse en haut de la carte */}
          <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-zinc-700/50 to-transparent" />

          {/* Onglets Connexion / Inscription */}
          <div className="flex border-b border-zinc-800/80 pb-4 mb-6">
            <button
              onClick={() => { setIsLogin(true); setError(null); setSuccess(null); }}
              className={`flex-1 text-center font-medium text-sm transition-colors py-2 rounded-lg ${
                isLogin
                  ? 'text-white bg-zinc-800/40 border border-zinc-700/30'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              Connexion
            </button>
            <button
              onClick={() => { setIsLogin(false); setError(null); setSuccess(null); }}
              className={`flex-1 text-center font-medium text-sm transition-colors py-2 rounded-lg ${
                !isLogin
                  ? 'text-white bg-zinc-800/40 border border-zinc-700/30'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              Créer un compte
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Champ Email */}
            <div className="space-y-2">
              <label htmlFor="email" className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Adresse e-mail
              </label>
              <input
                id="email"
                name="email"
                type="email"
                required
                placeholder="nom@exemple.com"
                className="w-full bg-zinc-950/50 border border-zinc-800/80 focus:border-[#4f46e5] text-zinc-100 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-[#4f46e5] transition-all placeholder:text-zinc-600"
              />
            </div>

            {/* Champ Mot de passe */}
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <label htmlFor="password" className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  Mot de passe
                </label>
                {isLogin && (
                  <a href="#" className="text-xs text-zinc-500 hover:text-zinc-300 transition-colors">
                    Oublié ?
                  </a>
                )}
              </div>
              <input
                id="password"
                name="password"
                type="password"
                required
                placeholder="••••••••"
                className="w-full bg-zinc-950/50 border border-zinc-800/80 focus:border-[#4f46e5] text-zinc-100 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-[#4f46e5] transition-all placeholder:text-zinc-600"
              />
            </div>

            {/* Messages d'erreur & de succès avec micro-animations */}
            {error && (
              <div className="text-sm bg-red-950/40 border border-red-800/50 text-red-400 px-4 py-3 rounded-xl transition-all duration-300 animate-fadeIn">
                {error}
              </div>
            )}
            {success && (
              <div className="text-sm bg-emerald-950/40 border border-emerald-800/50 text-emerald-400 px-4 py-3 rounded-xl transition-all duration-300 animate-fadeIn">
                {success}
              </div>
            )}

            {/* Bouton de soumission */}
            <button
              type="submit"
              disabled={isPending}
              className="relative w-full overflow-hidden rounded-xl bg-gradient-to-r from-[#4f46e5] to-[#6366f1] text-white font-medium py-3 text-sm transition-all hover:shadow-[0_0_20px_rgba(79,70,229,0.4)] hover:brightness-110 active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none"
            >
              {isPending ? (
                <div className="flex items-center justify-center space-x-2">
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Traitement en cours...</span>
                </div>
              ) : isLogin ? (
                'Se connecter'
              ) : (
                'Créer un compte'
              )}
            </button>
          </form>
        </div>
      </div>
    </main>
  )
}
