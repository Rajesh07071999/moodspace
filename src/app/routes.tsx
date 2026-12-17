import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { AppShell } from '../components/layout/AppShell'
import { CollectionPage } from '../features/collection/CollectionPage'
import { InstallPage } from '../features/collection/InstallPage'
import { HistoryPage } from '../features/history/HistoryPage'
import { HomePage } from '../features/home/HomePage'
import { JournalEditorPage } from '../features/journal/JournalEditorPage'
import { JournalPage } from '../features/journal/JournalPage'
import { MoodPage } from '../features/mood/MoodPage'

const AiHubPage = lazy(() => import('../features/ai/AiHubPage').then((module) => ({ default: module.AiHubPage })))
const CompanionPage = lazy(() => import('../features/ai/CompanionPage').then((module) => ({ default: module.CompanionPage })))
const JournalAssistantPage = lazy(() =>
  import('../features/ai/JournalAssistantPage').then((module) => ({ default: module.JournalAssistantPage })),
)
const InsightsPage = lazy(() => import('../features/ai/InsightsPage').then((module) => ({ default: module.InsightsPage })))
const StoryPage = lazy(() => import('../features/ai/StoryPage').then((module) => ({ default: module.StoryPage })))
const DreamscapePage = lazy(() => import('../features/ai/DreamscapePage').then((module) => ({ default: module.DreamscapePage })))
const VoiceJournalPage = lazy(() =>
  import('../features/ai/VoiceJournalPage').then((module) => ({ default: module.VoiceJournalPage })),
)
const ModelManagerPage = lazy(() =>
  import('../features/ai/ModelManagerPage').then((module) => ({ default: module.ModelManagerPage })),
)

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/mood" element={<MoodPage />} />
        <Route path="/journal" element={<JournalPage />} />
        <Route path="/journal/:id" element={<JournalEditorPage />} />
        <Route path="/history" element={<HistoryPage />} />
        <Route path="/you" element={<CollectionPage />} />
        <Route path="/install" element={<InstallPage />} />
        <Route
          path="/ai"
          element={
            <Suspense fallback={<div className="pointer-events-auto px-4 pt-24 text-sm text-[var(--ms-muted)]">Opening local AI…</div>}>
              <AiHubPage />
            </Suspense>
          }
        />
        <Route
          path="/ai/companion"
          element={
            <Suspense fallback={<div className="pointer-events-auto px-4 pt-24 text-sm text-[var(--ms-muted)]">Opening companion…</div>}>
              <CompanionPage />
            </Suspense>
          }
        />
        <Route
          path="/ai/journal"
          element={
            <Suspense fallback={<div className="pointer-events-auto px-4 pt-24 text-sm text-[var(--ms-muted)]">Opening journal assistant…</div>}>
              <JournalAssistantPage />
            </Suspense>
          }
        />
        <Route
          path="/ai/insights"
          element={
            <Suspense fallback={<div className="pointer-events-auto px-4 pt-24 text-sm text-[var(--ms-muted)]">Opening insights…</div>}>
              <InsightsPage />
            </Suspense>
          }
        />
        <Route
          path="/ai/story"
          element={
            <Suspense fallback={<div className="pointer-events-auto px-4 pt-24 text-sm text-[var(--ms-muted)]">Opening story…</div>}>
              <StoryPage />
            </Suspense>
          }
        />
        <Route
          path="/ai/dreamscape"
          element={
            <Suspense fallback={<div className="pointer-events-auto px-4 pt-24 text-sm text-[var(--ms-muted)]">Opening Dreamscape…</div>}>
              <DreamscapePage />
            </Suspense>
          }
        />
        <Route
          path="/ai/voice"
          element={
            <Suspense fallback={<div className="pointer-events-auto px-4 pt-24 text-sm text-[var(--ms-muted)]">Opening voice journal…</div>}>
              <VoiceJournalPage />
            </Suspense>
          }
        />
        <Route
          path="/ai/models"
          element={
            <Suspense fallback={<div className="pointer-events-auto px-4 pt-24 text-sm text-[var(--ms-muted)]">Opening model manager…</div>}>
              <ModelManagerPage />
            </Suspense>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
