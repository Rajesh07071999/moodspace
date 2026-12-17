export function WebGLFallback() {
  return (
    <div className="absolute inset-0 flex items-center justify-center bg-[var(--ms-bg)] px-6">
      <div className="max-w-sm text-center">
        <div className="mx-auto mb-6 h-36 w-36 rounded-full bg-[radial-gradient(circle_at_50%_40%,#ffd36a,#ff9ec8_55%,#ff7eb3_78%)] shadow-[0_30px_80px_rgba(255,79,154,0.2)]" />
        <h1 className="text-2xl font-semibold tracking-tight">Your world is resting</h1>
        <p className="mt-3 text-sm leading-6 text-[var(--ms-muted)]">
          This device cannot open the 3D island right now. You can still record moods, write, and
          review your history.
        </p>
      </div>
    </div>
  )
}
