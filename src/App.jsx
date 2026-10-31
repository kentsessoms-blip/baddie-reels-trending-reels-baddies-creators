import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import ScrollToTop from './components/ScrollToTop';
import ProtectedRoute from '@/components/ProtectedRoute';
import { Navigate } from 'react-router-dom';
import Home from './pages/Home';
import Pricing from './pages/Pricing';
import BaddieProfile from './pages/BaddieProfile';
import BaddieVibes from './pages/BaddieVibes';
import VibesWelcome from './pages/VibesWelcome';
import VibeShare from './pages/VibeShare';
import VibesTrial from './pages/VibesTrial';
import Dashboard from './pages/Dashboard';
import CardStudio from './pages/CardStudio';
import OrderSuccess from './pages/OrderSuccess';
import AdminLayout from '@/components/admin/AdminLayout';
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import AdminMembersPage from './pages/admin/AdminMembersPage';
import AdminModerationPage from './pages/admin/AdminModerationPage';
import AdminTrialsPage from './pages/admin/AdminTrialsPage';
import AdminOrdersPage from './pages/admin/AdminOrdersPage';
import AdminSegmentsPage from './pages/admin/AdminSegmentsPage';
import AdminToolsPage from './pages/admin/AdminToolsPage';
import CardRedirect from './pages/CardRedirect';
import MemberRedirect from './pages/MemberRedirect';
import Login from '@/pages/Login';
import Register from '@/pages/Register';
import ForgotPassword from '@/pages/ForgotPassword';
import ResetPassword from '@/pages/ResetPassword';
import Onboarding from './pages/Onboarding';
import MyTap from './pages/MyTap';
import PrivacyPolicy from './pages/PrivacyPolicy';
import TermsOfUse from './pages/TermsOfUse';

import BaddieTap from './pages/BaddieTap';
import BaddiesFlorida from './pages/BaddiesFlorida';
import BaddiesVegas from './pages/BaddiesVegas';
import BaddiesNewYork from './pages/BaddiesNewYork';
import BaddiesCalifornia from './pages/BaddiesCalifornia';
import BaddiesTexas from './pages/BaddiesTexas';
import BaddiesDPW from './pages/BaddiesDPW';
import FloridaCity from './pages/FloridaCity';
import { floridaCities } from '@/components/florida/floridaCities';
import AfricaCountry from './pages/AfricaCountry';
import { launchCountries } from '@/components/africa/countryData';

import CreateShort from './pages/CreateShort';
import ShortDetail from './pages/ShortDetail';
import JosylnLauncher from '@/components/josyln/JosylnLauncher';
import Help from '@/pages/Help';
import RegisterCard from './pages/RegisterCard';
import JasmineAssistant from './pages/JasmineAssistant';
import JasmineConcierge from './pages/JasmineConcierge';
import HBCUBaddies from '@/pages/HBCUBaddies';
import BaddestBaddie from '@/pages/baddestbaddie/BaddestBaddie';
import BBEnter from '@/pages/baddestbaddie/BBEnter';
import BBVote from '@/pages/baddestbaddie/BBVote';
import BBLeaderboard from '@/pages/baddestbaddie/BBLeaderboard';
import BBEntry from '@/pages/baddestbaddie/BBEntry';
import BBAdmin from '@/pages/baddestbaddie/BBAdmin';
import LinkInBio from '@/pages/LinkInBio';
import InstagramLinkInBio from '@/pages/InstagramLinkInBio';
import TikTokLinkInBio from '@/pages/TikTokLinkInBio';
import DigitalProfile from '@/pages/DigitalProfile';
import CreatorLinkInBio from '@/pages/CreatorLinkInBio';
import LinktreeAlternative from '@/pages/LinktreeAlternative';
import BeaconsAlternative from '@/pages/BeaconsAlternative';
import Features from '@/pages/Features';
import HowItWorks from '@/pages/HowItWorks';
import FeedPageChrome from '@/components/vibes/feed/FeedPageChrome';
import PageDesigner from './pages/PageDesigner';
import NfcPairingAssistant from './pages/NfcPairingAssistant';
import BaddieVibesLanding from './pages/BaddieVibesLanding';
import BillingThankYou from './pages/BillingThankYou';
import DownloadApp from './pages/DownloadApp';
import VibesInbox from './pages/VibesInbox';
import useSystemTheme from '@/hooks/useSystemTheme';
import MobileAppEnhancements from '@/components/mobile/MobileAppEnhancements';
// Add page imports here

const AuthenticatedApp = () => {
  const { isLoadingAuth, isLoadingPublicSettings } = useAuth();

  // Show loading spinner while checking app public settings or auth
  if (isLoadingPublicSettings || isLoadingAuth) {
    return (
      <div className="fixed inset-0 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-slate-200 border-t-slate-800 rounded-full animate-spin"></div>
      </div>
    );
  }

  // Render the main app
  return (
    <Routes>
      {/* Canonical feed and legacy aliases must precede the username fallback. */}
      <Route path="/vibes" element={<BaddieVibes />} />
      <Route path="/baddievibes" element={<Navigate to="/vibes/welcome" replace />} />
      <Route path="/vibes/welcome" element={<VibesWelcome />} />
      <Route path="/vibe/:id" element={<VibeShare />} />
      <Route path="/reels" element={<Navigate to="/vibes" replace />} />
      <Route path="/shorts" element={<Navigate to="/vibes" replace />} />
      <Route path="/" element={['baddie.miami', 'www.baddie.miami'].includes(window.location.hostname) ? <Navigate to="/florida/miami" replace /> : <Home />} />
      <Route path="/hbcu-baddies" element={<HBCUBaddies />} />
      <Route path="/tap" element={<BaddieTap />} />
      <Route path="/florida" element={<BaddiesFlorida />} />
      <Route path="/vegas" element={<BaddiesVegas />} />
      <Route path="/new-york" element={<BaddiesNewYork />} />
      <Route path="/california" element={<BaddiesCalifornia />} />
      <Route path="/texas" element={<BaddiesTexas />} />
      <Route path="/dpw" element={<BaddiesDPW />} />
      {floridaCities.map(city => <Route key={city.slug} path={`/florida/${city.slug}`} element={<FloridaCity city={city} />} />)}
      {launchCountries.map(country => <Route key={country.slug} path={`/${country.slug}`} element={<AfricaCountry country={country} />} />)}
      <Route path="/pricing" element={<Pricing />} />
      <Route path="/billing/thank-you" element={<BillingThankYou />} />
      <Route path="/link-in-bio" element={<LinkInBio />} />
      <Route path="/instagram-link-in-bio" element={<InstagramLinkInBio />} />
      <Route path="/tiktok-link-in-bio" element={<TikTokLinkInBio />} />
      <Route path="/digital-profile" element={<DigitalProfile />} />
      <Route path="/creator-link-in-bio" element={<CreatorLinkInBio />} />
      <Route path="/linktree-alternative" element={<LinktreeAlternative />} />
      <Route path="/beacons-alternative" element={<BeaconsAlternative />} />
      <Route path="/features" element={<Features />} />
      <Route path="/how-it-works" element={<HowItWorks />} />
      <Route path="/help" element={<Help />} />
      <Route path="/download" element={<DownloadApp />} />
      <Route path="/privacy-policy" element={<PrivacyPolicy />} />
      <Route path="/terms-of-use" element={<TermsOfUse />} />
      <Route path="/register-card" element={<RegisterCard />} />
      <Route path="/jasmine" element={<JasmineConcierge />} />
      <Route path="/baddest-baddie" element={<BaddestBaddie />} />
      <Route path="/baddest-baddie/leaderboard/:roundId" element={<BBLeaderboard />} />
      <Route path="/baddest-baddie/entry/:entryId" element={<BBEntry />} />
      <Route path="/vibes-trial" element={<VibesTrial />} />
      <Route path="/t/:code" element={<CardRedirect />} />
      <Route path="/m/:token" element={<MemberRedirect />} />
      <Route path="/short/:code" element={<ShortDetail />} />

      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route element={<ProtectedRoute unauthenticatedElement={<Navigate to="/login" replace />} />}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/messages" element={<VibesInbox />} />
        <Route path="/page-designer" element={<PageDesigner />} />
        <Route path="/nfc-pairing" element={<NfcPairingAssistant />} />
        <Route path="/order" element={<CardStudio />} />
        <Route path="/order/success" element={<OrderSuccess />} />
        <Route element={<AdminLayout />}>
          <Route path="/admin" element={<AdminDashboardPage />} />
          <Route path="/admin/members" element={<AdminMembersPage />} />
          <Route path="/admin/moderation" element={<AdminModerationPage />} />
          <Route path="/admin/trials" element={<AdminTrialsPage />} />
          <Route path="/admin/orders" element={<AdminOrdersPage />} />
          <Route path="/admin/segments" element={<AdminSegmentsPage />} />
          <Route path="/admin/tools" element={<AdminToolsPage />} />
        </Route>
        <Route path="/onboarding" element={<Onboarding />} />
        <Route path="/my-tap" element={<MyTap />} />
        <Route path="/baddest-baddie/enter" element={<BBEnter />} />
        <Route path="/baddest-baddie/vote/:roundId" element={<BBVote />} />
        <Route path="/admin/baddest-baddie" element={<BBAdmin />} />
        <Route path="/shorts/create" element={<CreateShort />} />
      </Route>
      <Route path="/:username" element={<BaddieProfile />} />
      <Route path="*" element={<PageNotFound />} />
    </Routes>
  );
};


function App() {
  useSystemTheme();

  return (
    <AuthProvider>
      <QueryClientProvider client={queryClientInstance}>
        <Router>
          <ScrollToTop />
          <AuthenticatedApp />
          <MobileAppEnhancements />
          <FeedPageChrome><JosylnLauncher /></FeedPageChrome>
        </Router>
        <Toaster />
      </QueryClientProvider>
    </AuthProvider>
  )
}

export default App