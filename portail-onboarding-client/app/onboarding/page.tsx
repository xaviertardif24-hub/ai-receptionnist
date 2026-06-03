'use client'

import { useState, useTransition } from 'react'
import { updateProfileStep, completeOnboarding } from './actions'

const STEPS = [
  { id: 'personal', label: 'Informations personnelles', number: 1 },
  { id: 'company', label: 'Votre entreprise', number: 2 },
  { id: 'welcome', label: 'Activation de l\'espace', number: 3 },
]

export default function OnboardingPage() {
  const [currentStep, setCurrentStep] = useState(0)
  const [fullName, setFullName] = useState('')
  const [companyName, setCompanyName] = useState('')
  const [phone, setPhone] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  const progress = ((currentStep) / (STEPS.length - 1)) * 100

  const handleNextStep = () => {
    setError(null)
    const formData = new FormData()

    if (currentStep === 0) {
      if (!fullName.trim()) {
        setError('Veuillez entrer votre nom complet.')
        return
      }
      formData.append('step', 'company')
      formData.append('full_name', fullName)
    } else if (currentStep === 1) {
      if (!companyName.trim() || !phone.trim()) {
        setError('Veuillez remplir tous les champs.')
        return
      }
      formData.append('step', 'welcome')
      formData.append('company_name', companyName)
      formData.append('phone', phone)
    }

    startTransition(async () => {
      const res = await updateProfileStep(formData)
      if (res?.error) {
        setError(res.error)
      } else {
        setCurrentStep((prev) => prev + 1)
      }
    })
  }

  const handleComplete = () => {
    startTransition(async () => {
      await completeOnboarding()
    })
  }

  return (
    <main className="relative min-h-screen flex items-center justify-center bg-[#09090b] text-zinc-100 font-sans overflow-hidden">
      {/* Fonds lumineux */}
      <div className="absolute top-1/4 left-1/3 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full bg-[#312e81]/10 blur-[130px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/3 translate-x-1/2 translate-y-1/2 w-[400px] h-[400px] rounded-full bg-[#1e1b4b]/15 blur-[100px] pointer-events-none" />
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1f293708_1px,transparent_1px),linear-gradient(to_bottom,#1f293708_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] pointer-events-none" />

      <div className="relative z-10 w-full max-w-lg px-6 py-16">

        {/* En-tête */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-tr from-[#4f46e5] to-[#818cf8] shadow-[0_0_20px_rgba(79,70,229,0.3)] mb-4">
            <span className="text-xl font-bold text-white">U</span>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-white">Bienvenue chez Uprising Studio</h1>
          <p className="text-sm text-zinc-400 mt-2">Configurons votre espace client en quelques étapes.</p>
        </div>

        {/* Indicateur de progression */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-3">
            {STEPS.map((step, index) => (
              <div key={step.id} className="flex flex-col items-center flex-1">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-all duration-300 ${
                  index < currentStep
                    ? 'bg-[#4f46e5] border-[#4f46e5] text-white shadow-[0_0_10px_rgba(79,70,229,0.4)]'
                    : index === currentStep
                    ? 'border-[#4f46e5] text-[#818cf8] bg-[#4f46e5]/10'
                    : 'border-zinc-700 text-zinc-600'
                }`}>
                  {index < currentStep ? (
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" /></svg>
                  ) : (
                    step.number
                  )}
                </div>
                <span className={`text-xs mt-1.5 hidden sm:block transition-colors ${index <= currentStep ? 'text-zinc-300' : 'text-zinc-600'}`}>
                  {step.label}
                </span>
              </div>
            ))}
          </div>
          {/* Barre de progression */}
          <div className="h-1 bg-zinc-800 rounded-full overflow-hidden mt-2">
            <div
              className="h-full bg-gradient-to-r from-[#4f46e5] to-[#818cf8] rounded-full transition-all duration-500 ease-out shadow-[0_0_8px_rgba(79,70,229,0.5)]"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Carte de l'étape actuelle */}
        <div className="bg-zinc-900/40 backdrop-blur-xl border border-zinc-800/80 shadow-2xl rounded-2xl p-8 relative overflow-hidden">
          <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-zinc-700/50 to-transparent" />

          {/* Étape 1 : Informations personnelles */}
          {currentStep === 0 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-semibold text-white mb-1">Qui êtes-vous ?</h2>
                <p className="text-sm text-zinc-400">Votre nom tel qu'il apparaîtra sur vos projets.</p>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Nom complet</label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Jean-Philippe Tremblay"
                  className="w-full bg-zinc-950/50 border border-zinc-800/80 focus:border-[#4f46e5] text-zinc-100 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-[#4f46e5] transition-all placeholder:text-zinc-600"
                />
              </div>
            </div>
          )}

          {/* Étape 2 : Informations entreprise */}
          {currentStep === 1 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-semibold text-white mb-1">Votre entreprise</h2>
                <p className="text-sm text-zinc-400">Ces informations nous permettent de personnaliser votre espace.</p>
              </div>
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Nom de l&apos;entreprise</label>
                  <input
                    type="text"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="Constructions XYZ inc."
                    className="w-full bg-zinc-950/50 border border-zinc-800/80 focus:border-[#4f46e5] text-zinc-100 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-[#4f46e5] transition-all placeholder:text-zinc-600"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Numéro de téléphone</label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+1 (514) 555-0123"
                    className="w-full bg-zinc-950/50 border border-zinc-800/80 focus:border-[#4f46e5] text-zinc-100 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-[#4f46e5] transition-all placeholder:text-zinc-600"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Étape 3 : Activation */}
          {currentStep === 2 && (
            <div className="space-y-6 text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-tr from-[#4f46e5] to-[#818cf8] shadow-[0_0_30px_rgba(79,70,229,0.4)] mb-2">
                <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <div>
                <h2 className="text-xl font-semibold text-white mb-2">Votre espace est prêt, {fullName.split(' ')[0]} !</h2>
                <p className="text-sm text-zinc-400 leading-relaxed">
                  Nous avons configuré votre espace client pour <span className="text-indigo-400 font-medium">{companyName}</span>. 
                  Vous pouvez maintenant accéder à votre tableau de bord et suivre l'avancement de vos projets.
                </p>
              </div>
              <div className="bg-zinc-800/30 border border-zinc-700/30 rounded-xl p-4 text-left space-y-2">
                <p className="text-xs text-zinc-500 uppercase tracking-wider font-semibold mb-3">Résumé du profil</p>
                <div className="flex justify-between text-sm">
                  <span className="text-zinc-400">Nom</span>
                  <span className="text-zinc-200 font-medium">{fullName}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-zinc-400">Entreprise</span>
                  <span className="text-zinc-200 font-medium">{companyName}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-zinc-400">Téléphone</span>
                  <span className="text-zinc-200 font-medium">{phone}</span>
                </div>
              </div>
            </div>
          )}

          {/* Message d'erreur */}
          {error && (
            <div className="mt-4 text-sm bg-red-950/40 border border-red-800/50 text-red-400 px-4 py-3 rounded-xl">
              {error}
            </div>
          )}

          {/* Boutons de navigation */}
          <div className="flex justify-between items-center mt-8">
            {currentStep > 0 && currentStep < 2 ? (
              <button
                onClick={() => { setCurrentStep((p) => p - 1); setError(null) }}
                className="text-sm text-zinc-400 hover:text-zinc-200 transition-colors"
              >
                ← Retour
              </button>
            ) : (
              <span />
            )}

            {currentStep < 2 ? (
              <button
                onClick={handleNextStep}
                disabled={isPending}
                className="ml-auto relative overflow-hidden rounded-xl bg-gradient-to-r from-[#4f46e5] to-[#6366f1] text-white font-medium py-3 px-6 text-sm transition-all hover:shadow-[0_0_20px_rgba(79,70,229,0.4)] hover:brightness-110 active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none"
              >
                {isPending ? (
                  <div className="flex items-center space-x-2">
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>Sauvegarde...</span>
                  </div>
                ) : 'Continuer →'}
              </button>
            ) : (
              <button
                onClick={handleComplete}
                disabled={isPending}
                className="w-full relative overflow-hidden rounded-xl bg-gradient-to-r from-[#4f46e5] to-[#6366f1] text-white font-medium py-3 px-6 text-sm transition-all hover:shadow-[0_0_20px_rgba(79,70,229,0.4)] hover:brightness-110 active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none"
              >
                {isPending ? (
                  <div className="flex items-center justify-center space-x-2">
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>Activation en cours...</span>
                  </div>
                ) : '🚀 Accéder à mon espace'}
              </button>
            )}
          </div>
        </div>
      </div>
    </main>
  )
}
