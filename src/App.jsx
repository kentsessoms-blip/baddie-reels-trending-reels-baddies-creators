import React from 'react';
import Loader from '@/components/Loader';
import MobileRouteTransition from '@/components/mobile/MobileRouteTransition';
import MobilePageHeader from '@/components/mobile/MobilePageHeader';
import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Route, Routes, useLocation } from 'react-router-dom';
const PageNotFound = React.lazy(() => import('@/lib/PageNotFound'));
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import ScrollToTop from './components/ScrollToTop';
import ProtectedRoute from '@/components/ProtectedRoute';
import { Navigate } from 'react-router-dom';
import AdminLayout from '@/components/admin/AdminLayout';
import { floridaCities } from '@/components/florida/floridaCities';
import { launchCountries } from '@/components/africa/countryData';
import JosylnLauncher from '@/components/josyln/JosylnLauncher';
import CreatorProfileRedirect from '@/components/reelstv/CreatorProfileRedirect';
import BaddieShell from '@/components/reelstv/shell/BaddieShell';
import { BaddieMenuProvider, BaddieMenuFloatingTrigger } from '@/components/reelstv/shell/BaddieMenuContext';
import { isTruckerHost } from '@/lib/truckerHost';
import { isBaddieHomeHost } from '@/lib/baddielinkHost';
import ReservedHandleGuard from '@/components/reelstv/ReservedHandleGuard';

const Home = React.lazy(() => import('@/pages/Home'));
const FindPeople = React.lazy(() => import('@/pages/FindPeople'));
const Pricing = React.lazy(() => import('@/pages/Pricing'));
const BaddieProfile = React.lazy(() => import('@/pages/BaddieProfile'));
const BaddieVibes = React.lazy(() => import('@/pages/BaddieVibes'));
const BaddieReels = React.lazy(() => import('@/pages/BaddieReels'));
const BaddieReelsLanding = React.lazy(() => import('@/pages/BaddieReelsLanding'));
const ReelsTvHome = React.lazy(() => import('@/pages/ReelsTvHome'));
const ReelsTvPlans = React.lazy(() => import('@/pages/ReelsTvPlans'));
const ReelsTvPlaces = React.lazy(() => import('@/pages/ReelsTvPlaces'));
const ReelsTvCreator = React.lazy(() => import('@/pages/ReelsTvCreator'));
const CommunityGuidelines = React.lazy(() => import('@/pages/CommunityGuidelines'));
const VibesWelcome = React.lazy(() => import('@/pages/VibesWelcome'));
const VibeShare = React.lazy(() => import('@/pages/VibeShare'));
const VibesTrial = React.lazy(() => import('@/pages/VibesTrial'));
const Dashboard = React.lazy(() => import('@/pages/Dashboard'));
const CreatorEarnings = React.lazy(() => import('@/pages/CreatorEarnings'));
const CardStudio = React.lazy(() => import('@/pages/CardStudio'));
const OrderSuccess = React.lazy(() => import('@/pages/OrderSuccess'));
const AdminDashboardPage = React.lazy(() => import('@/pages/admin/AdminDashboardPage'));
const AdminMembersPage = React.lazy(() => import('@/pages/admin/AdminMembersPage'));
const AdminModerationPage = React.lazy(() => import('@/pages/admin/AdminModerationPage'));
const AdminTrialsPage = React.lazy(() => import('@/pages/admin/AdminTrialsPage'));
const AdminSegmentsPage = React.lazy(() => import('@/pages/admin/AdminSegmentsPage'));
const AdminToolsPage = React.lazy(() => import('@/pages/admin/AdminToolsPage'));
const AdminFlagsPage = React.lazy(() => import('@/pages/admin/AdminFlagsPage'));
const CardRedirect = React.lazy(() => import('@/pages/CardRedirect'));
const MemberRedirect = React.lazy(() => import('@/pages/MemberRedirect'));
const Login = React.lazy(() => import('@/pages/Login'));
const Register = React.lazy(() => import('@/pages/Register'));
const ForgotPassword = React.lazy(() => import('@/pages/ForgotPassword'));
const ResetPassword = React.lazy(() => import('@/pages/ResetPassword'));
const Mfa = React.lazy(() => import('@/pages/Mfa'));
const Onboarding = React.lazy(() => import('@/pages/Onboarding'));
const MyTap = React.lazy(() => import('@/pages/MyTap'));
const PrivacyPolicy = React.lazy(() => import('@/pages/PrivacyPolicy'));
const TermsOfUse = React.lazy(() => import('@/pages/TermsOfUse'));
const BaddieTap = React.lazy(() => import('@/pages/BaddieTap'));
const BaddiesFlorida = React.lazy(() => import('@/pages/BaddiesFlorida'));
const BaddiesVegas = React.lazy(() => import('@/pages/BaddiesVegas'));
const BaddiesNewYork = React.lazy(() => import('@/pages/BaddiesNewYork'));
const BaddiesCalifornia = React.lazy(() => import('@/pages/BaddiesCalifornia'));
const BaddiesTexas = React.lazy(() => import('@/pages/BaddiesTexas'));
const BaddiesDPW = React.lazy(() => import('@/pages/BaddiesDPW'));
const FloridaCity = React.lazy(() => import('@/pages/FloridaCity'));
const AfricaCountry = React.lazy(() => import('@/pages/AfricaCountry'));
const CreateShort = React.lazy(() => import('@/pages/CreateShort'));
const ShortDetail = React.lazy(() => import('@/pages/ShortDetail'));
const Help = React.lazy(() => import('@/pages/Help'));
const RegisterCard = React.lazy(() => import('@/pages/RegisterCard'));
const JasmineConcierge = React.lazy(() => import('@/pages/JasmineConcierge'));
const HBCUBaddies = React.lazy(() => import('@/pages/HBCUBaddies'));
const BaddestBaddie = React.lazy(() => import('@/pages/baddestbaddie/BaddestBaddie'));
const BBEnter = React.lazy(() => import('@/pages/baddestbaddie/BBEnter'));
const BBVote = React.lazy(() => import('@/pages/baddestbaddie/BBVote'));
const BBLeaderboard = React.lazy(() => import('@/pages/baddestbaddie/BBLeaderboard'));
const BBEntry = React.lazy(() => import('@/pages/baddestbaddie/BBEntry'));
const BBAdmin = React.lazy(() => import('@/pages/baddestbaddie/BBAdmin'));
const LinkInBio = React.lazy(() => import('@/pages/LinkInBio'));
const InstagramLinkInBio = React.lazy(() => import('@/pages/InstagramLinkInBio'));
const TikTokLinkInBio = React.lazy(() => import('@/pages/TikTokLinkInBio'));
const DigitalProfile = React.lazy(() => import('@/pages/DigitalProfile'));
const CreatorLinkInBio = React.lazy(() => import('@/pages/CreatorLinkInBio'));
const LinktreeAlternative = React.lazy(() => import('@/pages/LinktreeAlternative'));
const BeaconsAlternative = React.lazy(() => import('@/pages/BeaconsAlternative'));
const Features = React.lazy(() => import('@/pages/Features'));
const HowItWorks = React.lazy(() => import('@/pages/HowItWorks'));
const PageDesigner = React.lazy(() => import('@/pages/PageDesigner'));
const NfcPairingAssistant = React.lazy(() => import('@/pages/NfcPairingAssistant'));
const BillingThankYou = React.lazy(() => import('@/pages/BillingThankYou'));
const DownloadApp = React.lazy(() => import('@/pages/DownloadApp'));
const VibesInbox = React.lazy(() => import('@/pages/VibesInbox'));
const PrivacyCenter = React.lazy(() => import('@/pages/PrivacyCenter'));
const AccountDeletionConfirm = React.lazy(() => import('@/pages/AccountDeletionConfirm'));
const AdminConsentRecordsPage = React.lazy(() => import('@/pages/admin/AdminConsentRecordsPage'));
import { ConsentProvider } from '@/components/privacy/ConsentProvider';
import ConsentBanner from '@/components/privacy/ConsentBanner';
import ConsentCustomize from '@/components/privacy/ConsentCustomize';
import useSystemTheme from '@/hooks/useSystemTheme';
import useDomainBranding from '@/hooks/useDomainBranding';
import useUtilityRouteSeo from '@/hooks/useUtilityRouteSeo';
import MobileAppEnhancements from '@/components/mobile/MobileAppEnhancements';
const BaddieTapIn = React.lazy(() => import('@/pages/BaddieTapIn'));
const BaddiePages = React.lazy(() => import('@/pages/BaddiePages'));
const BaddieTrucker = React.lazy(() => import('@/pages/BaddieTrucker'));
const TruckerDiscover = React.lazy(() => import('@/pages/trucker/TruckerDiscover'));
const TruckerJobs = React.lazy(() => import('@/pages/trucker/TruckerJobs'));
const TruckerBaddieLink = React.lazy(() => import('@/pages/trucker/TruckerBaddieLink'));
const TruckerSettings = React.lazy(() => import('@/pages/trucker/TruckerSettings'));
const TruckerAbout = React.lazy(() => import('@/pages/trucker/TruckerAbout'));
const TruckerResources = React.lazy(() => import('@/pages/trucker/TruckerResources'));
const TruckerContact = React.lazy(() => import('@/pages/trucker/TruckerContact'));
const LinksPage = React.lazy(() => import('@/pages/LinksPage'));
const LinksPageStudio = React.lazy(() => import('@/pages/LinksPageStudio'));
const LinksHostRoute = React.lazy(() => import('@/components/linkspage/LinksHostRoute'));
const TipThankYou = React.lazy(() => import('@/pages/TipThankYou'));
const FreeCardActivation = React.lazy(() => import('@/pages/FreeCardActivation'));
const AdminSectionPage = React.lazy(() => import('@/pages/admin/AdminSectionPage'));
const AdminPrintCardPage = React.lazy(() => import('@/pages/admin/AdminPrintCardPage'));
const AdminLeadsPage = React.lazy(() => import('@/pages/admin/AdminLeadsPage'));
const AdminCardsPage = React.lazy(() => import('@/pages/admin/AdminCardsPage'));
const AdminCardActivityPage = React.lazy(() => import('@/pages/admin/AdminCardActivityPage'));
const AdminQrSheetPage = React.lazy(() => import('@/pages/admin/AdminQrSheetPage'));
const AdminOrdersSection = React.lazy(() => import('@/pages/admin/AdminOrdersSection'));
// Add page imports here
const SavedProfiles = React.lazy(() => import('@/pages/SavedProfiles'));

const AuthenticatedApp = () => {
  const { isLoadingAuth, isLoadingPublicSettings } = useAuth();
  const location = useLocation();
  useDomainBranding();
  useUtilityRouteSeo();

  // Show loading spinner while checking app public settings or auth
  if (isLoadingPublicSettings || isLoadingAuth) {
    return <Loader />;
  }

  // Render the main app
  return (
    <React.Suspense fallback={<Loader />}>
      <MobilePageHeader />
      <MobileRouteTransition>
    <Routes location={location}>
      {/* Canonical feed and legacy aliases must precede the username fallback. */}
      <Route path="/vibes" element={<BaddieVibes />} />
      <Route path="/baddievibes" element={<Navigate to="/vibes/welcome" replace />} />
      <Route path="/vibes/welcome" element={<VibesWelcome />} />
      <Route path="/vibe/:id" element={<VibeShare />} />
      <Route path="/reels" element={<BaddieReels />} />
      <Route path="/baddiereels" element={<BaddieReelsLanding />} />
      <Route path="/reels-tv" element={<ReelsTvHome />} />
      <Route path="/reels-tv/plans" element={<ReelsTvPlans />} />
      <Route path="/reels-tv/places" element={<ReelsTvPlaces />} />
      <Route path="/reels-tv/creator/:username" element={<CreatorProfileRedirect />} />
      <Route path="/community-guidelines" element={<CommunityGuidelines />} />
      <Route path="/shorts" element={<Navigate to="/vibes" replace />} />
      {/* The BaddieLink homepage is the root everywhere — baddie.id, baddielink.me,
          the builder preview and any other attached host. BaddieTrucker's domain
          keeps its own home; the Reels brand domains keep the Reels front door. */}
      <Route path="/" element={isTruckerHost() ? <BaddieTrucker /> : isBaddieHomeHost() ? <Home /> : <ReelsTvHome />} />
      {/* /Home (any casing) opens that same homepage, never a creator named @Home. */}
      <Route path="/home" element={isTruckerHost() ? <Navigate to="/" replace /> : isBaddieHomeHost() ? <Home /> : <ReelsTvHome />} />
      {/* BaddieReels is the front door on every host; the BaddieLink homepage
          lives at /baddielink, ahead of the username fallback. */}
      <Route path="/baddielink" element={isTruckerHost() ? <TruckerBaddieLink /> : <Home />} />
      {/* The Links directory is the network's main navigation hub. */}
      <Route path="/links" element={<LinksPage />} />
      <Route path="/people/find" element={<FindPeople />} />
      <Route path="/shop" element={<FindPeople destination="shop" />} />
      <Route path="/media-kit" element={<FindPeople destination="media-kit" />} />
      <Route path="/destinations" element={<Navigate to="/links" replace />} />
      {/* /baddie-id duplicated the homepage: it now resolves to it. */}
      <Route path="/baddie-id" element={<Navigate to="/" replace />} />
      <Route path="/tap-in" element={<BaddieTapIn />} />
      <Route path="/baddietrucker" element={<BaddieTrucker />} />
      <Route path="/trucker/discover" element={<TruckerDiscover />} />
      <Route path="/trucker/jobs" element={<TruckerJobs />} />
      <Route path="/trucker/resources" element={<TruckerResources />} />
      <Route path="/trucker/about" element={<TruckerAbout />} />
      <Route path="/trucker/contact" element={<TruckerContact />} />
      <Route path="/trucker/baddielink" element={<TruckerBaddieLink />} />
      {/* BaddiePages hub. /baddiepage stays a working alias of the same hub. */}
      <Route path="/baddiepages" element={<BaddiePages />} />
      <Route path="/baddiepage" element={<BaddiePages />} />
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
      {/* Free giveaway cards print this address: activation only, no PIN. */}
      <Route path="/d/:code" element={<FreeCardActivation />} />
      <Route path="/m/:token" element={<MemberRedirect />} />
      <Route path="/short/:code" element={<ShortDetail />} />
      <Route path="/tip/thank-you" element={<TipThankYou />} />
      {/* The emailed deletion link must work signed out: the token is the proof. */}
      <Route path="/account-deletion/confirm" element={<AccountDeletionConfirm />} />

      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route path="/mfa" element={<Mfa />} />
      <Route element={<ProtectedRoute unauthenticatedElement={<Navigate to="/login" replace />} />}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/creator/earnings" element={<CreatorEarnings />} />
        <Route path="/messages" element={<VibesInbox />} />
        <Route path="/saved-profiles" element={<SavedProfiles />} />
        <Route path="/page-designer" element={<PageDesigner />} />
        <Route path="/links-studio" element={<LinksPageStudio />} />
        <Route path="/privacy-center" element={<PrivacyCenter />} />
        <Route path="/nfc-pairing" element={<NfcPairingAssistant />} />
        <Route path="/order" element={<CardStudio />} />
        <Route path="/order/success" element={<OrderSuccess />} />
      </Route>
        <Route element={<AdminLayout />}>
          <Route path="/admin" element={<AdminDashboardPage />} />
          <Route path="/admin/users" element={<AdminSectionPage section="users" />} />
          <Route path="/admin/verification" element={<AdminSectionPage section="verification" />} />
          <Route path="/admin/badges" element={<AdminSectionPage section="badges" />} />
          <Route path="/admin/discovery" element={<AdminSectionPage section="discovery" />} />
          <Route path="/admin/support" element={<AdminSectionPage section="support" />} />
          <Route path="/admin/leads" element={<AdminLeadsPage />} />
          <Route path="/admin/nfc" element={<AdminSectionPage section="nfc" />} />
          <Route path="/admin/nfc-registry" element={<AdminSectionPage section="nfc" />} />
          <Route path="/admin/print-card" element={<AdminPrintCardPage />} />
          <Route path="/admin/qr-sheet" element={<AdminQrSheetPage />} />
          <Route path="/admin/cards" element={<AdminCardsPage />} />
          <Route path="/admin/card-activity" element={<AdminCardActivityPage />} />
          <Route path="/admin/fulfillment" element={<AdminSectionPage section="fulfillment" />} />
          <Route path="/admin/digital-tap" element={<AdminSectionPage section="digital-tap" />} />
          <Route path="/admin/memberships" element={<AdminSectionPage section="memberships" />} />
          <Route path="/admin/profiles" element={<AdminSectionPage section="profiles" />} />
          <Route path="/admin/card-links" element={<AdminSectionPage section="card-links" />} />
          <Route path="/admin/wallet" element={<AdminSectionPage section="wallet" />} />
          <Route path="/admin/analytics" element={<AdminSectionPage section="analytics" />} />
          <Route path="/admin/audit" element={<AdminSectionPage section="audit" />} />
          <Route path="/admin/consent-records" element={<AdminConsentRecordsPage />} />
          <Route path="/admin/members" element={<AdminMembersPage />} />
          <Route path="/admin/moderation" element={<AdminModerationPage />} />
          <Route path="/admin/flags" element={<AdminFlagsPage />} />
          <Route path="/admin/trials" element={<AdminTrialsPage />} />
          <Route path="/admin/orders" element={<AdminOrdersSection />} />
          <Route path="/admin/segments" element={<AdminSegmentsPage />} />
          <Route path="/admin/tools" element={<AdminToolsPage />} />
          <Route path="/admin/baddest-baddie" element={<BBAdmin />} />
        </Route>
      <Route element={<ProtectedRoute unauthenticatedElement={<Navigate to="/login" replace />} />}>
        <Route path="/onboarding" element={<Onboarding />} />
        <Route path="/my-tap" element={<MyTap />} />
        <Route path="/trucker/settings" element={<TruckerSettings />} />
        <Route path="/baddest-baddie/enter" element={<BBEnter />} />
        <Route path="/baddest-baddie/vote/:roundId" element={<BBVote />} />
        <Route path="/shorts/create" element={<CreateShort />} />
      </Route>
      {/* One canonical creator profile. /:username below stays as the legacy
          short-link alias so cards and QR codes already in the world keep working. */}
      <Route path="/profile/:username" element={<ReelsTvCreator />} />
      <Route path="/baddiepages/:username" element={<BaddieProfile expanded />} />
      <Route path="/page/:username" element={<BaddieProfile expanded />} />
      <Route path="/link/:username" element={<BaddieProfile />} />
      <Route path="/:username" element={<LinksHostRoute expanded={["baddiepage.com", "baddiepage.base44.app"].includes(window.location.hostname.toLowerCase().replace(/^www\./, ""))} />} />
      <Route path="*" element={<PageNotFound />} />
    </Routes>
      </MobileRouteTransition>
    </React.Suspense>
  );
};


function App() {
  useSystemTheme();

  return (
    <AuthProvider>
      <QueryClientProvider client={queryClientInstance}>
        <Router>
          <ScrollToTop />
          {/* One consent store for the whole app: the banner, the customize
              dialog and every optional script read the same saved choice. */}
          <ConsentProvider>
            {/* One Baddie menu for every route: the drawer is mounted here once
                and each header's own button opens this same one. */}
            <BaddieMenuProvider>
              <AuthenticatedApp />
              <BaddieShell />
              <BaddieMenuFloatingTrigger />
              <MobileAppEnhancements />
              <JosylnLauncher />
              <ConsentBanner />
              <ConsentCustomize />
            </BaddieMenuProvider>
          </ConsentProvider>
        </Router>
        <Toaster />
      </QueryClientProvider>
    </AuthProvider>
  )
}

export default App