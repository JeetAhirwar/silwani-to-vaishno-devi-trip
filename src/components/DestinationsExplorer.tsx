import { useMemo, useState } from 'react';
import { ChevronRight, Hotel, MapPin, Search, Utensils, X } from 'lucide-react';
import { DESTINATIONS, Destination, RegionKey } from '../data/tripData';
import DestinationArtwork from './DestinationArtwork';

interface DestinationsExplorerProps {
  onSelectDestination: (destination: Destination) => void;
}

const REGION_TABS: { key: RegionKey; label: string }[] = [
  { key: 'all', label: 'Sabhi 12 Jagah' },
  { key: 'jk', label: 'J&K (2)' },
  { key: 'uk', label: 'Uttarakhand (3)' },
  { key: 'up', label: 'UP & Braj (4)' },
  { key: 'mp', label: 'MP Heritage (3)' },
];

const HIGHWAY_FOOD_GEMS = [
  {
    stop: 'Sagar Bypass (86 km)',
    dish: 'MP Poha, Jalebi & Kulhad Chai',
    place: 'SH-20 / NH-44 Morning Dhabas',
    price: '₹60 – ₹120 / person',
  },
  {
    stop: 'Murthal, Sonipat (760 km)',
    dish: 'Tandoori Paratha, White Makhan & Lassi',
    place: 'Amrik Sukhdev / Garam Dharam',
    price: '₹180 – ₹300 / person',
  },
  {
    stop: 'Karnal (840 km)',
    dish: 'Punjabi Thali & Chole Bhature',
    place: 'Karnal Haveli / Vivaan Resort',
    price: '₹220 – ₹350 / person',
  },
  {
    stop: 'Jalandhar (1,085 km)',
    dish: 'Makki di Roti & Sarson da Saag (Winter)',
    place: 'Jalandhar Haveli (NH-44)',
    price: '₹250 – ₹400 / person',
  },
];

export default function DestinationsExplorer({ onSelectDestination }: DestinationsExplorerProps) {
  const [region, setRegion] = useState<RegionKey>('all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return DESTINATIONS.filter((d) => {
      const regionMatch = region === 'all' || d.region === region;
      if (!regionMatch) return false;
      if (!q) return true;
      return (
        d.name.toLowerCase().includes(q) ||
        d.hindiTag.toLowerCase().includes(q) ||
        d.state.toLowerCase().includes(q) ||
        d.places.some((p) => p.name.toLowerCase().includes(q)) ||
        d.famousFood.some(
          (f) => f.dish.toLowerCase().includes(q) || f.famousSpot.toLowerCase().includes(q),
        )
      );
    });
  }, [region, query]);

  return (
    <section className="space-y-8">
      {/* Header + Search */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-xs font-medium text-[#15614B]">
            Complete Sightseeing, Food &amp; Stay Directory
          </p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#181D24] sm:text-3xl">
            Ghumne ki Jagah, Famous Khana &amp; Stay Prices
          </h2>
          <p className="mt-1.5 max-w-2xl text-sm text-[#4B5563]">
            Kisi bhi shehar par tap karein — entry ticket rates, timings, famous dukaan ka khana, 7 logo ke room ka kharcha aur Ertiga parking tips sab milega.
          </p>
        </div>

        {/* Search Input */}
        <div className="relative w-full lg:w-80">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7280]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Shehar, mandir ya khana search karein..."
            aria-label="Search destinations, temples, or food"
            className="min-h-[44px] w-full rounded-xl border border-[#D4DCE4] bg-white pl-10 pr-10 text-sm text-[#181D24] placeholder:text-[#7A8594] focus:border-[#D95D1E] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-[#6B7280] hover:bg-[#F3F5F8]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Region Filter Bar */}
      <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-1">
        {REGION_TABS.map((tab) => {
          const active = region === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setRegion(tab.key)}
              className={`min-h-[44px] shrink-0 whitespace-nowrap rounded-xl px-4 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                active
                  ? 'bg-[#181D24] text-white'
                  : 'border border-[#DCE2E8] bg-white text-[#4B5563] hover:border-[#B6C2CE] hover:text-[#181D24]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Destination Cards Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-[#DCE2E8] bg-white p-8 text-center">
          <p className="text-sm font-semibold text-[#181D24]">
            &ldquo;{query}&rdquo; ke liye koi jagah nahi mili.
          </p>
          <p className="mt-1 text-xs text-[#5B6675]">
            Taj Mahal, Petha, Kaladi, Prem Mandir ya Rishikesh try karein.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setRegion('all');
            }}
            className="mt-4 min-h-[44px] rounded-xl bg-[#181D24] px-4 py-2 text-xs font-semibold text-white"
          >
            Sabhi Jagah Dekhein
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((dest) => (
            <button
              key={dest.id}
              type="button"
              onClick={() => onSelectDestination(dest)}
              className="group flex flex-col overflow-hidden rounded-2xl border border-[#DCE2E8] bg-white text-left transition-colors hover:border-[#D95D1E]"
            >
              <div className="relative">
                <DestinationArtwork destination={dest} className="h-48 w-full" />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent px-4 pb-3 pt-10 text-white">
                  <p className="text-[11px] font-medium text-white/85">
                    Stop {dest.order} · {dest.state} ·{' '}
                    <span className="font-mono tabular-nums">
                      {dest.kmFromPrev.toLocaleString('en-IN')} km
                    </span>
                  </p>
                  <h3 className="mt-0.5 text-lg font-bold leading-snug">{dest.name}</h3>
                </div>
              </div>

              <div className="flex flex-1 flex-col justify-between p-4">
                <div>
                  <p className="text-xs font-medium text-[#15614B]">{dest.hindiTag}</p>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#4B5563]">
                    {dest.shortSummary}
                  </p>

                  {/* Unboxed structured highlights */}
                  <div className="mt-3.5 space-y-2 border-t border-[#F0F2F5] pt-3 text-xs text-[#374151]">
                    <div className="flex items-start gap-2">
                      <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#D95D1E]" />
                      <span className="line-clamp-1">
                        {dest.places.map((p) => p.name.split('(')[0].trim()).join(', ')}
                      </span>
                    </div>
                    <div className="flex items-start gap-2">
                      <Utensils className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#15614B]" />
                      <span className="line-clamp-1">
                        {dest.famousFood[0].dish} ({dest.famousFood[0].priceRange})
                      </span>
                    </div>
                    <div className="flex items-start gap-2">
                      <Hotel className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#5B6675]" />
                      <span className="line-clamp-1 font-mono text-[11px] tabular-nums">
                        {dest.stay.budgetPrice}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-[#F0F2F5] pt-3 text-xs font-semibold text-[#D95D1E]">
                  <span>Tickets, Khana &amp; Stay Dekhein</span>
                  <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </div>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Highway Food Gems Strip (Bonus for Going Route) */}
      <div className="rounded-2xl border border-[#DCE2E8] bg-white p-5 sm:p-6">
        <p className="text-xs font-medium text-[#D95D1E]">
          Jaate Waqt NH-44 Highway Specials · 7 Logo Ke Liye Best Stops
        </p>
        <h3 className="mt-1 text-xl font-bold text-[#181D24]">
          Highway Dhabas Jahan Rukna Must Hai
        </h3>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {HIGHWAY_FOOD_GEMS.map((gem) => (
            <div
              key={gem.stop}
              className="rounded-xl border border-[#E6EBF0] bg-[#FAFBFD] p-4"
            >
              <p className="font-mono text-xs font-semibold text-[#15614B] tabular-nums">
                {gem.stop}
              </p>
              <h4 className="mt-1 text-sm font-bold text-[#181D24]">{gem.dish}</h4>
              <p className="mt-1 text-xs text-[#4B5563]">{gem.place}</p>
              <p className="mt-2 font-mono text-xs font-semibold text-[#D95D1E] tabular-nums">
                {gem.price}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
