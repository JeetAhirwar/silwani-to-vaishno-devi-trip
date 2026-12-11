import { useEffect, useState } from 'react';
import {
  Calculator,
  CalendarDays,
  ChevronRight,
  Compass,
  ExternalLink,
  MapPin,
  Route,
  Utensils,
} from 'lucide-react';
import { DESTINATIONS, Destination, TRIP_SUMMARY } from './data/tripData';
import InteractiveRoadMap from './components/InteractiveRoadMap';
import DestinationsExplorer from './components/DestinationsExplorer';
import ItineraryView from './components/ItineraryView';
import BudgetAndChecklistView from './components/BudgetAndChecklistView';
import DestinationSheet from './components/DestinationSheet';

type AppTab = 'road' | 'places' | 'plan' | 'budget';

const NAV_ITEMS: { key: AppTab; label: string; mobileLabel: string; icon: typeof Route }[] = [
  { key: 'road', label: 'Road Map', mobileLabel: 'Rasta', icon: Route },
  { key: 'places', label: 'Jagah & Khana', mobileLabel: 'Jagah', icon: MapPin },
  { key: 'plan', label: '13-Din Plan', mobileLabel: '13-Din', icon: CalendarDays },
  { key: 'budget', label: 'Budget & Tips', mobileLabel: 'Budget', icon: Calculator },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('road');
  const [selectedDestination, setSelectedDestination] = useState<Destination | null>(null);
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);

  useEffect(() => {
    const onQuotaExceeded = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
  }, []);

  const switchTab = (tab: AppTab) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#F7F8FA] pb-20 text-[#181D24] md:pb-12">
      {mapsQuotaExceeded && (
        <div className="sticky top-0 z-50 border-b border-amber-200 bg-amber-50 px-4 py-2.5 text-center text-xs text-amber-900 shadow-sm md:text-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-amber-950 underline hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}
      {/* Top Bar — Strict 3-Zone Contract on Desktop, Non-Sticky Compact Header on Mobile (keeps sticky cap < 10%) */}
      <header className="border-b border-[#DCE2E8] bg-white/95 backdrop-blur-md md:sticky md:top-0 md:z-30">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6 lg:px-8">
          {/* Zone 1: Single-element Brand Wordmark */}
          <button
            type="button"
            onClick={() => switchTab('road')}
            className="font-display shrink-0 whitespace-nowrap text-lg font-bold tracking-tight text-[#181D24] sm:text-xl"
          >
            Silwani–Katra Yatra
          </button>

          {/* Zone 2: 4 Clean Single-Line Nav Links (Desktop) */}
          <nav
            aria-label="Primary Navigation"
            className="hidden items-center gap-7 text-sm font-medium text-[#4B5563] md:flex"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => switchTab(item.key)}
                  className={`shrink-0 whitespace-nowrap border-b-2 py-1 transition-colors ${
                    isActive
                      ? 'border-[#D95D1E] font-semibold text-[#181D24]'
                      : 'border-transparent hover:border-[#CBD5E1] hover:text-[#181D24]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary CTA Action */}
          <div className="flex shrink-0 items-center">
            <a
              href={TRIP_SUMMARY.googleMapsOnwardUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[40px] shrink-0 items-center gap-2 whitespace-nowrap rounded-xl bg-[#D95D1E] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#B84B14] sm:text-sm"
            >
              <Compass className="h-4 w-4 shrink-0" />
              <span>Google Maps</span>
            </a>
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        {activeTab === 'road' && (
          <div className="space-y-10">
            {/* Editorial Split Hero (2-column balanced stretch on desktop + crisp 4-KPI strip below) */}
            <section className="space-y-4">
              <div className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-12">
                {/* Left Editorial Copy */}
                <div className="flex flex-col justify-between rounded-3xl border border-[#DCE2E8] bg-white p-5 sm:p-8 lg:col-span-6">
                  <div>
                    <p className="text-xs font-medium text-[#15614B]">
                      7 Log · Maruti Ertiga · 13 Din Road Trip Guide
                    </p>
                    <h1 className="mt-2.5 text-3xl font-bold leading-[1.12] tracking-tight text-[#181D24] sm:text-4xl lg:text-[2.65rem]">
                      Silwani se Vaishno Devi — aur Wapsi me Poora North India Circuit
                    </h1>
                    <p className="mt-3.5 max-w-xl text-sm leading-relaxed text-[#4B5563] sm:text-[15px]">
                      Jaate waqt seedha sabse chhota <strong className="font-semibold text-[#181D24]">1,406 km</strong> NH-44 rasta (Bhopal bypass karke 160 km ki bachat) — aur wapsi me Jammu, Rishikesh, Neelkanth, Haridwar, Fatehpur Sikri, Agra, Mathura, Vrindavan, Gwalior, Datia aur Orchha ghumkar Silwani wapsi.
                    </p>
                  </div>

                  <div className="mt-6 flex flex-wrap items-center gap-3 pt-2">
                    <a
                      href="#road-map"
                      className="inline-flex min-h-[48px] items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-[#181D24] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#2B333D]"
                    >
                      <Route className="h-4 w-4 shrink-0" />
                      <span>Road Map Dekhein</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => switchTab('budget')}
                      className="inline-flex min-h-[48px] items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-[#DCE2E8] bg-white px-5 py-2.5 text-sm font-semibold text-[#181D24] transition-colors hover:border-[#D95D1E] hover:text-[#D95D1E]"
                    >
                      <Calculator className="h-4 w-4 shrink-0" />
                      <span>7-Log Budget Calculate</span>
                    </button>
                  </div>
                </div>

                {/* Right Hero Photo — Katra Vaishno Devi Twilight */}
                <div className="relative min-h-[240px] overflow-hidden rounded-3xl border border-[#DCE2E8] bg-[#181D24] lg:col-span-6 lg:min-h-[340px]">
                  <img
                    src="/src/assets/images/katra_vaishno_devi_1796969415635.jpg"
                    alt="Mata Vaishno Devi Bhawan and Trikuta Mountains at twilight"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
                  <div className="absolute bottom-4 left-4 right-4 text-white sm:bottom-6 sm:left-6 sm:right-6">
                    <p className="text-xs font-medium text-[#F7C58B]">
                      Main Destination · Trikuta Hills, J&amp;K
                    </p>
                    <p className="mt-0.5 font-display text-xl font-bold sm:text-2xl">
                      Mata Vaishno Devi Bhawan, Katra
                    </p>
                    <p className="mt-1 text-xs text-white/85">
                      Silwani se 1,406 km · NH-44 Direct Highway · Day 3 Darshan
                    </p>
                  </div>
                </div>
              </div>

              {/* 4-Column Full-Width Trip Summary KPI Strip */}
              <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
                <div className="rounded-2xl border border-[#DCE2E8] bg-white p-4">
                  <p className="text-xs text-[#5B6675]">Jaane ka Shortest Rasta</p>
                  <p className="mt-1 font-mono text-xl font-bold text-[#15614B] tabular-nums sm:text-2xl">
                    1,406 km
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#5B6675]">
                    160 km bachat · 22h 39m drive
                  </p>
                </div>

                <div className="rounded-2xl border border-[#DCE2E8] bg-white p-4">
                  <p className="text-xs text-[#5B6675]">Wapsi Ghumne ka Circuit</p>
                  <p className="mt-1 font-mono text-xl font-bold text-[#D95D1E] tabular-nums sm:text-2xl">
                    1,948 km
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#5B6675]">
                    12 famous dharmik &amp; heritage stops
                  </p>
                </div>

                <div className="rounded-2xl border border-[#DCE2E8] bg-white p-4">
                  <p className="text-xs text-[#5B6675]">Total Round Trip</p>
                  <p className="mt-1 font-mono text-xl font-bold text-[#181D24] tabular-nums sm:text-2xl">
                    3,354 km
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#5B6675]">
                    Bhopal route se 3,537 km padta
                  </p>
                </div>

                <div className="rounded-2xl border border-[#DCE2E8] bg-white p-4">
                  <p className="text-xs text-[#5B6675]">Ideal Plan &amp; Vehicle</p>
                  <p className="mt-1 font-mono text-xl font-bold text-[#181D24] tabular-nums sm:text-2xl">
                    13 Din · 7 Log
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#5B6675]">
                    Maruti Ertiga + Roof Carrier advised
                  </p>
                </div>
              </div>
            </section>

            {/* Core Interactive Asphalt Road Map */}
            <InteractiveRoadMap onSelectDestination={setSelectedDestination} />

            {/* Quick Spotlight Strip to Explore All 12 Cities, Food & 13-Day Plan */}
            <section className="rounded-2xl border border-[#DCE2E8] bg-white p-5 sm:p-6">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="text-xs font-medium text-[#D95D1E]">
                    Quick Highlights · Tap for Photos, Food &amp; Prices
                  </p>
                  <h2 className="mt-0.5 text-xl font-bold text-[#181D24]">
                    Sabse Popular Stops Ek Nazar Mein
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => switchTab('places')}
                  className="inline-flex min-h-[40px] items-center gap-1 self-start text-xs font-semibold text-[#D95D1E] hover:underline sm:self-auto"
                >
                  <span>Saari 12 Jagah Dekhein</span>
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {DESTINATIONS.filter((d) => Boolean(d.image)).slice(0, 6).map((dest) => (
                  <button
                    key={dest.id}
                    type="button"
                    onClick={() => setSelectedDestination(dest)}
                    className="group flex items-center gap-3.5 rounded-xl border border-[#E6EBF0] bg-[#FAFBFD] p-2.5 text-left transition-colors hover:border-[#D95D1E]"
                  >
                    <img
                      src={dest.image}
                      alt={dest.name}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      className="h-16 w-20 shrink-0 rounded-lg object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold text-[#181D24] group-hover:text-[#D95D1E]">
                        {dest.name}
                      </p>
                      <p className="mt-0.5 truncate text-xs text-[#5B6675]">{dest.hindiTag}</p>
                      <p className="mt-1 inline-flex items-center gap-1 truncate text-[11px] font-medium text-[#15614B]">
                        <Utensils className="h-3 w-3 shrink-0" />
                        <span className="truncate">{dest.famousFood[0].dish.split(',')[0]}</span>
                      </p>
                    </div>
                  </button>
                ))}
              </div>

              <div className="mt-5 grid grid-cols-1 gap-3 border-t border-[#ECEFF3] pt-5 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => switchTab('plan')}
                  className="flex min-h-[56px] items-center justify-between rounded-xl border border-[#DCE2E8] bg-white px-4 py-3 text-left transition-colors hover:border-[#181D24]"
                >
                  <div>
                    <p className="text-sm font-bold text-[#181D24]">
                      13-Din ka Day-by-Day Schedule
                    </p>
                    <p className="text-xs text-[#5B6675]">
                      Morning, afternoon, evening plan + interactive progress tracker
                    </p>
                  </div>
                  <ChevronRight className="h-5 w-5 shrink-0 text-[#5B6675]" />
                </button>

                <button
                  type="button"
                  onClick={() => switchTab('budget')}
                  className="flex min-h-[56px] items-center justify-between rounded-xl border border-[#DCE2E8] bg-white px-4 py-3 text-left transition-colors hover:border-[#181D24]"
                >
                  <div>
                    <p className="text-sm font-bold text-[#181D24]">
                      Ertiga Budget Calculator &amp; Packing List
                    </p>
                    <p className="text-xs text-[#5B6675]">
                      Petrol/CNG fuel cost, 7 logo ka hissa, roof carrier &amp; winter checklist
                    </p>
                  </div>
                  <ChevronRight className="h-5 w-5 shrink-0 text-[#5B6675]" />
                </button>
              </div>
            </section>
          </div>
        )}

        {activeTab === 'places' && (
          <DestinationsExplorer onSelectDestination={setSelectedDestination} />
        )}

        {activeTab === 'plan' && <ItineraryView />}

        {activeTab === 'budget' && <BudgetAndChecklistView />}
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="mt-8 border-t border-[#DCE2E8] bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-6 text-xs text-[#5B6675] sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>
            Silwani–Katra Yatra Guide · 7-Seater Maruti Ertiga Road Trip · Nikalne se pehle live traffic &amp; weather Google Maps par zaroor check karein.
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <a
              href={TRIP_SUMMARY.googleMapsOnwardUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-medium text-[#181D24] hover:text-[#D95D1E]"
            >
              <span>Jaane ka Map</span>
              <ExternalLink className="h-3 w-3" />
            </a>
            <a
              href={TRIP_SUMMARY.googleMapsReturnUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-medium text-[#181D24] hover:text-[#D95D1E]"
            >
              <span>Wapsi Circuit Map</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </div>
      </footer>

      {/* Mobile Fixed Bottom Tab Bar (Thumb-zone navigation, 64px height = ~8% of mobile viewport) */}
      <nav
        aria-label="Mobile Navigation"
        className="fixed bottom-0 left-0 right-0 z-40 border-t border-[#DCE2E8] bg-white/95 backdrop-blur-md md:hidden"
      >
        <div className="grid h-16 grid-cols-4 items-center pb-safe">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => switchTab(item.key)}
                className={`flex min-h-[48px] flex-col items-center justify-center gap-1 transition-colors ${
                  isActive ? 'text-[#D95D1E]' : 'text-[#5B6675] hover:text-[#181D24]'
                }`}
              >
                <Icon className={`h-5 w-5 ${isActive ? 'stroke-[2.4]' : 'stroke-[1.9]'}`} />
                <span className="text-[11px] font-semibold tracking-tight">
                  {item.mobileLabel}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Destination Details Bottom Sheet / Modal */}
      <DestinationSheet
        destination={selectedDestination}
        onClose={() => setSelectedDestination(null)}
      />
    </div>
  );
}
