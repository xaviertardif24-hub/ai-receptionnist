import { redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'
import { logout } from '../login/actions'

export default async function DashboardPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  // Vérification de l'onboarding — redirection automatique si incomplet
  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  if (!profile || !profile.onboarding_completed) {
    redirect('/onboarding')
  }

  return (
    <main className="relative min-h-screen bg-[#09090b] text-zinc-100 p-8 font-sans">
      {/* Éléments de design d'arrière-plan premium */}
      <div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] rounded-full bg-[#312e81]/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 translate-x-1/2 translate-y-1/2 w-[350px] h-[350px] rounded-full bg-[#1e1b4b]/15 blur-[100px] pointer-events-none" />

      <div className="relative z-10 max-w-4xl mx-auto space-y-8">
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-zinc-800/80 pb-6 gap-4">
          <div>
            <div className="flex items-center space-x-2 text-xs font-semibold uppercase tracking-wider text-indigo-400 mb-1">
              <span>Portail Client</span>
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse" />
            </div>
            <h1 className="text-3xl font-semibold tracking-tight text-white">
              Bonjour, {profile?.full_name?.split(' ')[0] ?? 'Client'} 👋
            </h1>
            <p className="text-sm text-zinc-400 mt-1">
              {profile?.company_name ?? ''} — Votre espace de coordination est actif.
            </p>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-xs text-zinc-400 bg-zinc-900/50 border border-zinc-800/80 px-4 py-2.5 rounded-xl">
              <span className="text-indigo-400 font-medium">{user.email}</span>
            </div>
            <form action={logout}>
              <button
                type="submit"
                className="text-xs font-semibold text-zinc-400 hover:text-white bg-zinc-900/50 hover:bg-zinc-800/40 border border-zinc-800/80 px-4 py-2.5 rounded-xl transition-all"
              >
                Déconnexion
              </button>
            </form>
          </div>
        </header>

        {/* Grille de modules à venir */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { title: 'Statut du projet', desc: 'Suivez l\'avancement de votre projet en temps réel.', icon: '📊', soon: false },
            { title: 'Documents', desc: 'Accédez aux devis, contrats et rapports partagés.', icon: '📁', soon: true },
            { title: 'Messagerie', desc: 'Échangez directement avec votre équipe dédiée.', icon: '💬', soon: true },
          ].map((module) => (
            <div
              key={module.title}
              className="bg-zinc-900/30 border border-zinc-800/80 rounded-2xl p-6 backdrop-blur-xl relative overflow-hidden group hover:border-zinc-700/60 transition-all"
            >
              <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-zinc-700/30 to-transparent" />
              <div className="text-2xl mb-3">{module.icon}</div>
              <h3 className="text-sm font-semibold text-white mb-1">{module.title}</h3>
              <p className="text-xs text-zinc-500 leading-relaxed">{module.desc}</p>
              {module.soon && (
                <span className="absolute top-4 right-4 text-[10px] font-semibold uppercase tracking-wider text-indigo-400 bg-indigo-950/40 border border-indigo-800/30 px-2 py-0.5 rounded-full">
                  Bientôt
                </span>
              )}
            </div>
          ))}
        </div>

        {/* Message de bienvenue */}
        <div className="bg-zinc-900/30 border border-zinc-800/80 rounded-2xl p-8 backdrop-blur-xl relative overflow-hidden">
          <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-indigo-700/20 to-transparent" />
          <h2 className="text-lg font-semibold text-white mb-2">✅ Onboarding Complété & Validé</h2>
          <p className="text-sm text-zinc-400 leading-relaxed max-w-2xl">
            Votre espace est maintenant entièrement actif. Les modules de coordination, de documentation
            et de messagerie seront déployés progressivement. Votre équipe Uprising Studio vous contactera
            dans les prochaines 24h pour débuter votre projet.
          </p>
        </div>
      </div>
    </main>
  )
}
