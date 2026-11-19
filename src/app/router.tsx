import { lazy, Suspense, type ReactNode } from 'react'
import { createBrowserRouter, Navigate } from 'react-router-dom'
import RouteLoading from '../components/shared/RouteLoading'
import AdminRoleGuard from '../components/shared/AdminRoleGuard'

const PublicLayout = lazy(() => import('../layouts/PublicLayout'))
const AdminLayout = lazy(() => import('../layouts/AdminLayout'))
const AdminAuthGuard = lazy(() => import('../components/shared/AdminAuthGuard'))

const HomePage = lazy(() => import('../pages/public/HomePage'))
const AboutPage = lazy(() => import('../pages/public/AboutPage'))
const ServicesPage = lazy(() => import('../pages/public/ServicesPage'))
const ServiceDetailPage = lazy(() => import('../pages/public/ServiceDetailPage'))
const WorkPage = lazy(() => import('../pages/public/WorkPage'))
const CaseStudyPage = lazy(() => import('../pages/public/CaseStudyPage'))
const ProcessPage = lazy(() => import('../pages/public/ProcessPage'))
const ExpertisePage = lazy(() => import('../pages/public/ExpertisePage'))
const ContactPage = lazy(() => import('../pages/public/ContactPage'))
const FAQPage = lazy(() => import('../pages/public/FAQPage'))
const PrivacyPage = lazy(() => import('../pages/public/PrivacyPage'))
const TermsPage = lazy(() => import('../pages/public/TermsPage'))
const ResumePage = lazy(() => import('../pages/public/ResumePage'))

const AdminLoginPage = lazy(() => import('../pages/admin/AdminLoginPage'))
const AdminOverviewPage = lazy(() => import('../pages/admin/AdminOverviewPage'))
const AdminInquiriesPage = lazy(() => import('../pages/admin/AdminInquiriesPage'))
const AdminContentPage = lazy(() => import('../pages/admin/AdminContentPage'))
const AdminSettingsPage = lazy(() => import('../pages/admin/AdminSettingsPage'))
const AdminProfilePage = lazy(() => import('../pages/admin/AdminProfilePage'))
const AdminResumePage = lazy(() => import('../pages/admin/AdminResumePage'))
const AdminContactsPage = lazy(() => import('../pages/admin/AdminContactsPage'))
const AdminNotificationsPage = lazy(() => import('../pages/admin/AdminNotificationsPage'))
const AdminActivityPage = lazy(() => import('../pages/admin/AdminActivityPage'))
const AdminTeamPage = lazy(() => import('../pages/admin/AdminTeamPage'))
const NotFoundPage = lazy(() => import('../pages/errors/NotFoundPage'))

function load(element: ReactNode) {
  return <Suspense fallback={<RouteLoading />}>{element}</Suspense>
}

const router = createBrowserRouter([
  {
    element: load(<PublicLayout />),
    children: [
      { index: true, element: load(<HomePage />) },
      { path: 'home', element: <Navigate to="/" replace /> },
      { path: 'about', element: load(<AboutPage />) },
      { path: 'resume', element: load(<ResumePage />) },
      { path: 'services', element: load(<ServicesPage />) },
      { path: 'services/:slug', element: load(<ServiceDetailPage />) },
      { path: 'work', element: load(<WorkPage />) },
      { path: 'work/:slug', element: load(<CaseStudyPage />) },
      { path: 'process', element: load(<ProcessPage />) },
      { path: 'expertise', element: load(<ExpertisePage />) },
      { path: 'contact', element: load(<ContactPage />) },
      { path: 'faq', element: load(<FAQPage />) },
      { path: 'privacy', element: load(<PrivacyPage />) },
      { path: 'terms', element: load(<TermsPage />) },
    ],
  },
  { path: '/admin/login', element: load(<AdminLoginPage />) },
  {
    path: '/admin',
    element: load(<AdminAuthGuard />),
    children: [
      {
        element: load(<AdminLayout />),
        children: [
          { index: true, element: load(<AdminOverviewPage />) },
          { path: 'inquiries', element: load(<AdminInquiriesPage />) },
          { path: 'projects', element: load(<AdminContentPage kind="portfolio" />) },
          { path: 'portfolio', element: load(<AdminContentPage kind="portfolio" />) },
          { path: 'services', element: load(<AdminContentPage kind="service" />) },
          { path: 'contacts', element: load(<AdminContactsPage />) },
          { path: 'notifications', element: load(<AdminNotificationsPage />) },
          { path: 'activity', element: load(<AdminActivityPage />) },
          { path: 'team', element: load(<AdminRoleGuard><AdminTeamPage /></AdminRoleGuard>) },
          { path: 'profile', element: load(<AdminRoleGuard><AdminProfilePage /></AdminRoleGuard>) },
          { path: 'resume', element: load(<AdminRoleGuard><AdminResumePage /></AdminRoleGuard>) },
          { path: 'settings', element: load(<AdminSettingsPage />) },
        ],
      },
    ],
  },
  { path: '*', element: load(<NotFoundPage />) },
])

export default router
