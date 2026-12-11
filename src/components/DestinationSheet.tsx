import { useEffect } from 'react';
import {
  AlertTriangle,
  Car,
  Clock,
  ExternalLink,
  Hotel,
  MapPin,
  Navigation,
  Ticket,
  Utensils,
  X,
} from 'lucide-react';
import { Destination } from '../data/tripData';
import DestinationArtwork from './DestinationArtwork';

interface DestinationSheetProps {
  destination: Destination | null;
  onClose: () => void;
}

export default function DestinationSheet({ destination, onClose }: DestinationSheetProps) {
  useEffect(() => {
    if (!destination) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [destination, onClose]);

  if (!destination) return null;

  const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    destination.mapsQuery,
  )}`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 backdrop-blur-xs sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="sheet-destination-title"
      onClick={onClose}
    >
      <div
        className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drag handle on mobile */}
        <div className="flex items-center justify-center pt-2.5 pb-1 sm:hidden">
          <div className="h-1.5 w-10 rounded-full bg-[#D0D7E2]" />
        </div>

        {/* Hero Photo / Artwork Header */}
        <div className="relative h-48 shrink-0 sm:h-60">
          <DestinationArtwork destination={destination} className="h-full w-full" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/15" />

          <button
            type="button"
            onClick={onClose}
            aria-label="Close destination details"
            className="absolute right-3 top-3 flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full bg-black/50 text-white backdrop-blur-sm transition-colors hover:bg-black/75"
          >
            <X className="h-5 w-5" />
          </button>

          <div className="absolute bottom-4 left-4 right-4 text-white sm:bottom-5 sm:left-6 sm:right-6">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-white/85">
              <span>{destination.state}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                {destination.prevStopName} se {destination.kmFromPrev.toLocaleString('en-IN')} km
              </span>
              <span aria-hidden="true">·</span>
              <span>{destination.driveTime}</span>
            </div>
            <h2
              id="sheet-destination-title"
              className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl"
            >
              {destination.name}
            </h2>
            <p className="mt-0.5 text-xs text-white/85 sm:text-sm">{destination.hindiTag}</p>
          </div>
        </div>

        {/* Scrollable Content Body */}
        <div className="flex-1 overflow-y-auto px-4 py-5 sm:px-6 sm:py-6">
          {/* Route & Detour Summary */}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#4B5563]">
            <span className="font-semibold text-[#181D24]">{destination.recommendedDays}</span>
            <span aria-hidden="true">·</span>
            <span>Highway: {destination.highwayNote}</span>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-[#374151]">
            {destination.shortSummary}
          </p>

          {destination.isDetour && destination.detourNote && (
            <div className="mt-4 flex gap-3 rounded-xl border border-[#F2C9A8] bg-[#FFF8F2] p-3.5 text-xs text-[#7C2D12]">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#D95D1E]" />
              <div>
                <span className="font-semibold">Alag Rasta / Detour Note: </span>
                {destination.detourNote}
              </div>
            </div>
          )}

          {/* 1. Famous Places & Entry Fees */}
          <div className="mt-6 border-t border-[#ECEFF3] pt-5">
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-[#D95D1E]" />
              <h3 className="text-base font-bold text-[#181D24]">
                Ghumne ki Famous Jagah &amp; Ticket Prices
              </h3>
            </div>

            <div className="mt-3 divide-y divide-[#ECEFF3]">
              {destination.places.map((place) => (
                <div key={place.name} className="py-3 first:pt-1 last:pb-0">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h4 className="text-sm font-semibold text-[#181D24]">{place.name}</h4>
                    <span className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-[#15614B] tabular-nums">
                      <Ticket className="h-3.5 w-3.5 shrink-0" />
                      {place.entryFee}
                    </span>
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-x-2 text-xs text-[#5B6675]">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {place.timing}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>Samay: {place.duration}</span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#4B5563]">{place.note}</p>
                </div>
              ))}
            </div>
          </div>

          {/* 2. Famous Food & Prices */}
          <div className="mt-6 border-t border-[#ECEFF3] pt-5">
            <div className="flex items-center gap-2">
              <Utensils className="h-4 w-4 text-[#15614B]" />
              <h3 className="text-base font-bold text-[#181D24]">
                Khane ke Liye Famous (Must-Try Food &amp; Prices)
              </h3>
            </div>

            <div className="mt-3 space-y-3">
              {destination.famousFood.map((food) => (
                <div
                  key={food.dish}
                  className="rounded-xl border border-[#E5EAF0] bg-[#FAFBFD] p-3.5"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h4 className="text-sm font-semibold text-[#181D24]">{food.dish}</h4>
                    <span className="font-mono text-xs font-semibold text-[#D95D1E] tabular-nums">
                      {food.priceRange}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs font-medium text-[#15614B]">
                    Famous Jagah: {food.famousSpot}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#4B5563]">
                    {food.mustTryNote}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* 3. Stay & Parking for 7 People (Ertiga) */}
          <div className="mt-6 border-t border-[#ECEFF3] pt-5">
            <div className="flex items-center gap-2">
              <Hotel className="h-4 w-4 text-[#181D24]" />
              <h3 className="text-base font-bold text-[#181D24]">
                Kahan Rukein (7 Logo + Ertiga Parking Guide)
              </h3>
            </div>

            <div className="mt-3 grid grid-cols-1 gap-3 rounded-xl border border-[#E5EAF0] bg-[#F7F9FB] p-4 sm:grid-cols-2">
              <div>
                <p className="text-xs text-[#5B6675]">Best Area</p>
                <p className="mt-0.5 text-sm font-semibold text-[#181D24]">
                  {destination.stay.area}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#5B6675]">7 Logo ka Room Setup</p>
                <p className="mt-0.5 text-sm font-medium text-[#181D24]">
                  {destination.stay.setupFor7}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#5B6675]">Budget Stay (Total 7 Log)</p>
                <p className="mt-0.5 font-mono text-sm font-semibold text-[#15614B] tabular-nums">
                  {destination.stay.budgetPrice}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#5B6675]">Comfort Hotel (Total 7 Log)</p>
                <p className="mt-0.5 font-mono text-sm font-semibold text-[#181D24] tabular-nums">
                  {destination.stay.comfortPrice}
                </p>
              </div>
              <div className="border-t border-[#E5EAF0] pt-3 sm:col-span-2">
                <p className="inline-flex items-start gap-2 text-xs leading-relaxed text-[#374151]">
                  <Car className="mt-0.5 h-4 w-4 shrink-0 text-[#D95D1E]" />
                  <span>
                    <strong className="font-semibold text-[#181D24]">Ertiga Parking Tip: </strong>
                    {destination.stay.parkingNote}
                  </span>
                </p>
              </div>
            </div>
          </div>

          {/* 4. Pro Tips */}
          <div className="mt-6 border-t border-[#ECEFF3] pt-5">
            <h3 className="text-base font-bold text-[#181D24]">Zaroori Local Tips</h3>
            <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-[#374151] sm:text-sm">
              {destination.proTips.map((tip) => (
                <li key={tip} className="flex gap-2.5">
                  <span aria-hidden="true" className="font-bold text-[#D95D1E]">
                    •
                  </span>
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Fixed Bottom Action Bar inside Sheet */}
        <div className="flex items-center justify-between gap-3 border-t border-[#ECEFF3] bg-white px-4 py-3 sm:px-6">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] rounded-xl border border-[#DCE2E8] px-4 py-2 text-sm font-semibold text-[#374151] transition-colors hover:bg-[#F3F5F8]"
          >
            Band Karein
          </button>
          <a
            href={googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#D95D1E] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#B84B14] sm:flex-none"
          >
            <Navigation className="h-4 w-4 shrink-0" />
            <span>Google Maps mein Kholein</span>
            <ExternalLink className="h-3.5 w-3.5 shrink-0 opacity-85" />
          </a>
        </div>
      </div>
    </div>
  );
}
