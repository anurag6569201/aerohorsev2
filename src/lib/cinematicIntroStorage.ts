const STORAGE_KEY = 'aerohorse:cinematic-intro-played'
const TTL_MS = 24 * 60 * 60 * 1000

export function hasCinematicIntroPlayed(): boolean {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return false

    const playedAt = Number(raw)
    if (!Number.isFinite(playedAt)) {
      localStorage.removeItem(STORAGE_KEY)
      return false
    }

    if (Date.now() - playedAt > TTL_MS) {
      localStorage.removeItem(STORAGE_KEY)
      return false
    }

    return true
  } catch {
    return false
  }
}

export function markCinematicIntroPlayed(): void {
  try {
    localStorage.setItem(STORAGE_KEY, String(Date.now()))
  } catch {
    // Storage may be unavailable (private mode, quota, etc.)
  }
}
