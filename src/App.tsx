import { lazy, Suspense, useEffect, type ReactNode } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AppProvider, useApp } from './state/store';
import { AppShell } from './components/layout/AppShell';
import { LoadingRows } from './components/ui';
import { HomePage } from './routes/Home';
import { OnboardingPage } from './routes/Onboarding';
import { LandingPage, SignInPage } from './routes/Landing';
import { SongbookPage } from './routes/Songbook';
import { SongPage } from './routes/Song';
import { SetlistsPage, OfficialSetlistPage, PersonalSetlistPage } from './routes/Setlists';
import { PerformancePage } from './routes/Performance';
import { AcademyPage, CoursePage, LessonPage, QuizPage, ExercisePage, EarTrainingPage, PracticeStudioPage, ReferencePage } from './routes/Academy';
import { FoundationsPage, StudyPage } from './routes/Foundations';
import { LibraryPage, DownloadsPage } from './routes/Library';
import { ToolkitPage, ChordDictionaryPage, ScaleExplorerPage, TransposePage } from './routes/Toolkit';
import { SettingsPage, AccountPage, UpdatesPage, NotFoundPage, SheetMusicPage } from './routes/Misc';
import { LeaderWorkspace, EditorWorkspace, AuthorWorkspace, AdminWorkspace } from './routes/Workspaces';

const DesignReviewPage = lazy(() => import('./routes/DesignReview'));

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}

function Shell({ children }: { children: ReactNode }) {
  return <AppShell>{children}</AppShell>;
}

function HomeGate() {
  const { state, embed } = useApp();
  if (!state.onboarded && !embed) return <Navigate to="/landing" replace />;
  return <Shell><HomePage /></Shell>;
}

export function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <ScrollToTop />
        <Suspense fallback={<div className="page"><LoadingRows /></div>}>
          <Routes>
            <Route path="/" element={<HomeGate />} />
            <Route path="/landing" element={<LandingPage />} />
            <Route path="/sign-in" element={<SignInPage />} />
            <Route path="/welcome" element={<OnboardingPage />} />
            <Route path="/songbook" element={<Shell><SongbookPage /></Shell>} />
            <Route path="/songbook/:songId" element={<Shell><SongPage /></Shell>} />
            <Route path="/sheet-music/:songId" element={<Shell><SheetMusicPage /></Shell>} />
            <Route path="/setlists" element={<Shell><SetlistsPage /></Shell>} />
            <Route path="/setlists/official/:id" element={<Shell><OfficialSetlistPage /></Shell>} />
            <Route path="/setlists/personal/:id" element={<Shell><PersonalSetlistPage /></Shell>} />
            <Route path="/perform/:kind/:id" element={<PerformancePage />} />
            <Route path="/academy" element={<Shell><AcademyPage /></Shell>} />
            <Route path="/academy/course/:id" element={<Shell><CoursePage /></Shell>} />
            <Route path="/academy/lesson/:id" element={<Shell><LessonPage /></Shell>} />
            <Route path="/academy/quiz" element={<Shell><QuizPage /></Shell>} />
            <Route path="/academy/exercise/:id" element={<Shell><ExercisePage /></Shell>} />
            <Route path="/academy/ear-training" element={<Shell><EarTrainingPage /></Shell>} />
            <Route path="/academy/practice-studio" element={<Shell><PracticeStudioPage /></Shell>} />
            <Route path="/academy/reference" element={<Shell><ReferencePage /></Shell>} />
            <Route path="/foundations" element={<Shell><FoundationsPage /></Shell>} />
            <Route path="/foundations/:id" element={<Shell><StudyPage /></Shell>} />
            <Route path="/library" element={<Shell><LibraryPage /></Shell>} />
            <Route path="/library/downloads" element={<Shell><DownloadsPage /></Shell>} />
            <Route path="/toolkit" element={<Shell><ToolkitPage /></Shell>} />
            <Route path="/toolkit/chords" element={<Shell><ChordDictionaryPage /></Shell>} />
            <Route path="/toolkit/scales" element={<Shell><ScaleExplorerPage /></Shell>} />
            <Route path="/toolkit/transpose" element={<Shell><TransposePage /></Shell>} />
            <Route path="/settings" element={<Shell><SettingsPage /></Shell>} />
            <Route path="/account" element={<Shell><AccountPage /></Shell>} />
            <Route path="/updates" element={<Shell><UpdatesPage /></Shell>} />
            <Route path="/workspace/leader" element={<Shell><LeaderWorkspace /></Shell>} />
            <Route path="/workspace/editor" element={<Shell><EditorWorkspace /></Shell>} />
            <Route path="/workspace/author" element={<Shell><AuthorWorkspace /></Shell>} />
            <Route path="/workspace/admin" element={<Shell><AdminWorkspace /></Shell>} />
            <Route path="/design-review" element={<DesignReviewPage />} />
            <Route path="*" element={<Shell><NotFoundPage /></Shell>} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </AppProvider>
  );
}
