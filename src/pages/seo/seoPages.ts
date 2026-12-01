import { lazy } from 'react';
import type { ComponentType, LazyExoticComponent } from 'react';

/**
 * The commercial pages added on 2 December 2026: alternatives to other booking tools, guides by need,
 * and one page per country. One list feeds the router (src/App.tsx) and the footer, so a page can
 * never be routed without being linked. Keep scripts/generate-routes.mjs (COMMERCIAL_ROUTES) in sync:
 * it lists the same paths for the prerender and the sitemap.
 */
export interface SeoPage { path: string; label: string; group: 'compare' | 'guides' | 'countries'; Component: LazyExoticComponent<ComponentType> }

export const SEO_PAGES: SeoPage[] = [
  { path: '/glossgenius-alternative-nail-techs', label: 'GlossGenius alternative', group: 'compare', Component: lazy(() => import('./alternatives/GlossGeniusAlternative')) },
  { path: '/vagaro-alternative-nail-techs', label: 'Vagaro alternative', group: 'compare', Component: lazy(() => import('./alternatives/VagaroAlternative')) },
  { path: '/square-appointments-alternative-nail-techs', label: 'Square Appointments alternative', group: 'compare', Component: lazy(() => import('./alternatives/SquareAppointmentsAlternative')) },
  { path: '/acuity-alternative-nail-techs', label: 'Acuity alternative', group: 'compare', Component: lazy(() => import('./alternatives/AcuityAlternative')) },
  { path: '/styleseat-alternative-nail-techs', label: 'StyleSeat alternative', group: 'compare', Component: lazy(() => import('./alternatives/StyleSeatAlternative')) },
  { path: '/setmore-alternative-nail-techs', label: 'Setmore alternative', group: 'compare', Component: lazy(() => import('./alternatives/SetmoreAlternative')) },
  { path: '/calendly-alternative-nail-techs', label: 'Calendly alternative', group: 'compare', Component: lazy(() => import('./alternatives/CalendlyAlternative')) },
  { path: '/online-booking-system-for-nail-techs', label: 'Online booking system', group: 'guides', Component: lazy(() => import('./needs/OnlineBookingSystemNailTechs')) },
  { path: '/nail-tech-scheduling-app', label: 'Scheduling app', group: 'guides', Component: lazy(() => import('./more/NailTechSchedulingApp')) },
  { path: '/no-show-protection-for-nail-techs', label: 'No-show protection', group: 'guides', Component: lazy(() => import('./needs/NoShowProtectionNailTechs')) },
  { path: '/appointment-reminders-for-nail-techs', label: 'Appointment reminders', group: 'guides', Component: lazy(() => import('./needs/AppointmentRemindersNailTechs')) },
  { path: '/card-payments-for-nail-techs', label: 'Card payments', group: 'guides', Component: lazy(() => import('./more/CardPaymentsNailTechs')) },
  { path: '/no-commission-booking-app-nail-techs', label: 'No commission booking app', group: 'guides', Component: lazy(() => import('./more/NoCommissionBookingApp')) },
  { path: '/free-booking-app-for-nail-techs', label: 'Free booking apps', group: 'guides', Component: lazy(() => import('./more/FreeBookingAppNailTechs')) },
  { path: '/link-in-bio-for-nail-techs', label: 'Link in bio for nail techs', group: 'guides', Component: lazy(() => import('./needs/LinkInBioNailTechs')) },
  { path: '/tiktok-booking-link-for-nail-techs', label: 'TikTok booking link', group: 'guides', Component: lazy(() => import('./more/TikTokBookingNailTechs')) },
  { path: '/nail-tech-website', label: 'Nail tech website', group: 'guides', Component: lazy(() => import('./needs/NailTechWebsite')) },
  { path: '/nail-service-menu-online', label: 'Service menu online', group: 'guides', Component: lazy(() => import('./more/NailServiceMenuOnline')) },
  { path: '/client-management-for-nail-techs', label: 'Client management', group: 'guides', Component: lazy(() => import('./needs/ClientManagementNailTechs')) },
  { path: '/nail-salon-booking-software', label: 'Nail salon booking software', group: 'guides', Component: lazy(() => import('./needs/NailSalonBookingSoftware')) },
  { path: '/booking-app-for-nail-techs-uk', label: 'United Kingdom', group: 'countries', Component: lazy(() => import('./countries/BookingAppNailTechsUK')) },
  { path: '/booking-app-for-nail-techs-canada', label: 'Canada', group: 'countries', Component: lazy(() => import('./countries/BookingAppNailTechsCanada')) },
  { path: '/booking-app-for-nail-techs-australia', label: 'Australia', group: 'countries', Component: lazy(() => import('./countries/BookingAppNailTechsAustralia')) },
  { path: '/booking-app-for-nail-techs-ireland', label: 'Ireland', group: 'countries', Component: lazy(() => import('./countries/BookingAppNailTechsIreland')) },
  { path: '/booking-app-for-nail-techs-south-africa', label: 'South Africa', group: 'countries', Component: lazy(() => import('./countries/BookingAppNailTechsSouthAfrica')) },
];
