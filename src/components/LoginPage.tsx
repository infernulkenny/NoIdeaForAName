import React, { useCallback, useState } from 'react';
import { useTheme } from '../themes/ThemeContext';
import { GlitchText, MagneticButton, PageWarp, SectionWipe, GlowOrb } from './CrazyTransitions';
import { SquashToggle, ProgressActionButton, ElasticSearchBar, LiquidHeartButton, StackingActionMenu, GlidingTabs, HoldToDeleteButton } from './MotionPrimitives';
import { MountainBackground } from './MountainBackground';
import { SparkleTrail } from './SparkleTrail';

interface LoginPageProps {
  onEnterHome: () => void;
  onOpenAuth: () => void;
  mode: 'light' | 'dark';
  toggleMode: () => void;
}

const LIBRARY_STATS = [
  { label: 'Volumes', value: '100+' },
  { label: 'Distractions', value: '0̸' },
  { label: 'Archive', value: '24/7' },
];

export const LoginPage: React.FC<LoginPageProps> = ({
  onEnterHome,
  onOpenAuth,
  mode,
  toggleMode,
}) => {
  const [authMode, setAuthMode] = useState<'signin' | 'create'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const { theme } = useTheme();

  const handleGuestContinue = useCallback(() => {
    onEnterHome();
  }, [onEnterHome]);

  const handleSubmit = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setTimeout(() => {
      setIsSaving(false);
      onEnterHome();
    }, 1000);
  }, [onEnterHome]);

  const glowColor = mode === 'dark'
    ? 'radial-gradient(600px 400px at 20% 20%, rgba(104,82,235,0.35), transparent 60%)'
    : 'radial-gradient(600px 400px at 20% 20%, rgba(139,92,246,0.25), transparent 60%)';

  return (
    <PageWarp>
      <MountainBackground />
      <GlowOrb />
      <SparkleTrail />
      <div
        className="min-h-screen w-full overflow-x-hidden relative"
        style={{
          backgroundColor: mode === 'dark' ? '#070609' : '#F4F2ED',
          color: mode === 'dark' ? '#F8F9F4' : '#141318',
        }}
      >
        {/* Aurora glow layer */}
        <div
          className="fixed inset-0 z-[-10] pointer-events-none"
          style={{ background: glowColor }}
          aria-hidden="true"
        />

        <section className="flex flex-col items-center justify-center min-h-screen px-6 pt-20 pb-12 min-w-0 overflow-x-hidden">
          <GlidingTabs
            tabs={[
              { id: 'signin', label: 'Sign In' },
              { id: 'create', label: 'Create Reader Pass' },
            ]}
            activeId={authMode}
            onChange={(id) => setAuthMode(id === 'signin' ? 'signin' : 'create')}
            className="w-full max-w-md"
          />

          {/* Athenaeum Entry Card */}
          <SectionWipe className="w-full max-w-md mt-8 min-w-0">
            <div
              className="rounded-[28px] p-8 shadow-[0_24px_48px_-12px_rgba(0,0,0,0.5)] border"
              style={{
                backgroundColor: mode === 'dark' ? '#111015' : '#FFFFFF',
                borderColor: mode === 'dark' ? 'rgba(255,255,255,0.10)' : '#DCD8CC',
                color: mode === 'dark' ? '#F8F9F4' : '#141318',
              }}
            >
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-2">
                  <div className="w-9 h-9 rounded-full bg-[#6852EB] flex items-center justify-center shrink-0 pulse-glow">
                    <span className="text-xs font-bold text-white">Ω</span>
                  </div>
                  <div className="min-w-0">
                    <h2 className="font-display text-xl font-bold tracking-tight leading-none">
                      THE OBSIDIAN<br/>ATHENAEUM
                    </h2>
                    <p className="text-[var(--text-meta-size)] mt-0.5 leading-none" style={{ color: mode === 'dark' ? '#B2B0C2' : '#474552' }}>
                      The Obsidian Athenaeum
                    </p>
                  </div>
                </div>
                <SquashToggle
                  onClick={toggleMode}
                  className="text-xs font-medium whitespace-nowrap"
                >
                  {mode === 'dark' ? 'Light' : 'Dark'}
                </SquashToggle>
              </div>

              <h3 className="font-display text-2xl font-bold mb-1 tracking-tight">
                {authMode === 'signin' ? 'Enter the Athenaeum' : 'Create Reader Pass'}
              </h3>
              <p className="text-[var(--text-meta-size)] mb-6">
                {authMode === 'signin'
                  ? 'Sign in to your reader account to continue.'
                  : 'Create your reader identity to enter the archive.'}
              </p>

              <form onSubmit={handleSubmit} className="space-y-4 min-w-0">
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-medium uppercase tracking-wider whitespace-nowrap">
                    {authMode === 'signin' ? 'Scholar Username / Email' : 'New Username'}
                  </label>
                  <input
                    type="text"
                    autoCapitalize="none"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter username or email"
                    className="w-full px-4 py-3 rounded-xl border text-sm whitespace-nowrap min-w-0 focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]"
                    style={{
                      backgroundColor: mode === 'dark' ? '#070609' : '#F4F2ED',
                      borderColor: mode === 'dark' ? 'rgba(255,255,255,0.10)' : '#DCD8CC',
                      color: mode === 'dark' ? '#F8F9F4' : '#141318',
                    }}
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-xs font-medium uppercase tracking-wider whitespace-nowrap">
                    Secret Password
                  </label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-4 py-3 rounded-xl border text-sm whitespace-nowrap min-w-0 focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]"
                    style={{
                      backgroundColor: mode === 'dark' ? '#070609' : '#F4F2ED',
                      borderColor: mode === 'dark' ? 'rgba(255,255,255,0.10)' : '#DCD8CC',
                      color: mode === 'dark' ? '#F8F9F4' : '#141318',
                    }}
                  />
                </div>

                <ProgressActionButton
                  label={authMode === 'signin' ? 'Enter The Athenaeum' : 'Create Reader Pass'}
                  savingLabel='Authenticating…'
                  savedLabel='✓ Entered'
                  onSave={handleSubmit}
                  className="w-full py-3.5 text-xs font-bold uppercase tracking-wider whitespace-nowrap"
                />
              </form>

              <div className="mt-6 pt-4 border-t">
                <p className="text-[var(--text-meta-size)] mb-3">
                  {mode === 'dark' ? '#B2B0C2' : '#474552'}
                </p>
                <MagneticButton
                  strength={0.3}
                  className="w-full py-3 rounded-xl border"
                  style={{
                    backgroundColor: mode === 'dark' ? '#1A1821' : '#FFFFFF',
                    borderColor: mode === 'dark' ? 'rgba(255,255,255,0.10)' : '#DCD8CC',
                    color: mode === 'dark' ? '#F8F9F4' : '#141318',
                  }}
                >
                  <button
                    type="button"
                    onClick={handleGuestContinue}
                    className="flex items-center justify-center gap-2 w-full"
                  >
                    <span className="text-xs font-bold whitespace-nowrap">Continue as Guest Reader</span>
                  </button>
                </MagneticButton>
              </div>
            </div>
          </SectionWipe>

          {/* Slashed-zero library pulse stats */}
          <div className="mt-10 w-full max-w-md min-w-0">
            <div className="flex items-center justify-between gap-3 px-3">
              {LIBRARY_STATS.map((stat) => (
                <div key={stat.label} className="flex-1 flex flex-col items-center gap-1 min-w-0">
                  <span className="font-mono text-xs font-bold whitespace-nowrap numeric">
                    {stat.value}
                  </span>
                  <span className="text-[10px] uppercase tracking-wider text-center whitespace-nowrap">
                    {stat.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </PageWarp>
  );
};
