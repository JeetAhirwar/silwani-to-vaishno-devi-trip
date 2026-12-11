import { useEffect, useMemo, useState } from 'react';
import {
  Calculator,
  Check,
  Fuel,
  PhoneCall,
  RotateCcw,
  ShieldCheck,
  Users,
} from 'lucide-react';
import {
  BONUS_CHECKLIST,
  EMERGENCY_NUMBERS,
  TRIP_SUMMARY,
} from '../data/tripData';

type FuelType = 'petrol' | 'cng' | 'diesel';
type StayTier = 'budget' | 'standard' | 'comfort';

const FUEL_PRESETS: Record<
  FuelType,
  { label: string; mileage: number; unit: string; defaultPrice: number }
> = {
  petrol: { label: 'Petrol Ertiga', mileage: 15.5, unit: 'km/L', defaultPrice: 105 },
  cng: { label: 'CNG Ertiga', mileage: 22.5, unit: 'km/kg', defaultPrice: 86 },
  diesel: { label: 'Diesel Ertiga', mileage: 19.5, unit: 'km/L', defaultPrice: 93 },
};

const STAY_PRESETS: Record<StayTier, { label: string; perNightFor7: number; desc: string }> = {
  budget: {
    label: 'Budget / Dharamshala',
    perNightFor7: 2600,
    desc: '2 Family Rooms / Clean Ashram',
  },
  standard: {
    label: 'Standard Family Hotel',
    perNightFor7: 3800,
    desc: '2–3 Deluxe Rooms + Parking',
  },
  comfort: {
    label: 'Comfort / Heated Stay',
    perNightFor7: 5800,
    desc: '3 Premium Rooms + Geyser/Heater',
  },
};

const CHECKLIST_STORAGE_KEY = 'silwani_katra_packing_checklist_v1';

export default function BudgetAndChecklistView() {
  const [fuelType, setFuelType] = useState<FuelType>('petrol');
  const [totalRunningKm, setTotalRunningKm] = useState<number>(3600);
  const [fuelPrice, setFuelPrice] = useState<number>(FUEL_PRESETS.petrol.defaultPrice);
  const [mileage, setMileage] = useState<number>(FUEL_PRESETS.petrol.mileage);
  const [stayTier, setStayTier] = useState<StayTier>('standard');
  const [nights, setNights] = useState<number>(12);
  const [mealPerPersonDay, setMealPerPersonDay] = useState<number>(450);
  const [tollsAndParking, setTollsAndParking] = useState<number>(5200);
  const [ticketsAndDarshan, setTicketsAndDarshan] = useState<number>(8500);

  const [checkedIds, setCheckedIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(CHECKLIST_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as string[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(CHECKLIST_STORAGE_KEY, JSON.stringify(checkedIds));
    } catch {
      // Ignore storage errors
    }
  }, [checkedIds]);

  const handleFuelSwitch = (type: FuelType) => {
    setFuelType(type);
    setFuelPrice(FUEL_PRESETS[type].defaultPrice);
    setMileage(FUEL_PRESETS[type].mileage);
  };

  const resetCalculator = () => {
    handleFuelSwitch('petrol');
    setTotalRunningKm(3600);
    setStayTier('standard');
    setNights(12);
    setMealPerPersonDay(450);
    setTollsAndParking(5200);
    setTicketsAndDarshan(8500);
  };

  const toggleChecklistItem = (id: string) => {
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const costs = useMemo(() => {
    const fuelUnitsNeeded = totalRunningKm / Math.max(mileage, 5);
    const fuelCost = Math.round(fuelUnitsNeeded * fuelPrice);
    const stayCost = nights * STAY_PRESETS[stayTier].perNightFor7;
    const foodCost = TRIP_SUMMARY.passengers * 13 * mealPerPersonDay;
    const total = fuelCost + stayCost + foodCost + tollsAndParking + ticketsAndDarshan;
    const perPerson = Math.round(total / TRIP_SUMMARY.passengers);
    return {
      fuelUnitsNeeded: Math.round(fuelUnitsNeeded),
      fuelCost,
      stayCost,
      foodCost,
      total,
      perPerson,
    };
  }, [
    totalRunningKm,
    mileage,
    fuelPrice,
    nights,
    stayTier,
    mealPerPersonDay,
    tollsAndParking,
    ticketsAndDarshan,
  ]);

  const formatINR = (n: number) => `₹${n.toLocaleString('en-IN')}`;

  const categories = Array.from(new Set(BONUS_CHECKLIST.map((c) => c.category)));

  return (
    <section className="space-y-10">
      {/* PART 1: 7-PERSON ERTIGA BUDGET CALCULATOR */}
      <div className="space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-medium text-[#15614B]">
              Live Cost Estimator · 7 Log Maruti Ertiga
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#181D24] sm:text-3xl">
              Poori Yatra ka Budget Calculator
            </h2>
            <p className="mt-1 text-sm text-[#4B5563]">
              Apni Ertiga ke fuel type, hotel category aur khane ke hisaab se exact total kharcha aur per-person hissa dekhein.
            </p>
          </div>
          <button
            type="button"
            onClick={resetCalculator}
            className="inline-flex min-h-[44px] items-center gap-2 self-start whitespace-nowrap rounded-xl border border-[#DCE2E8] bg-white px-4 py-2 text-xs font-semibold text-[#374151] transition-colors hover:bg-[#F3F5F8] sm:self-auto"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset Defaults</span>
          </button>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Controls Panel */}
          <div className="space-y-5 rounded-2xl border border-[#DCE2E8] bg-white p-5 sm:p-6 lg:col-span-7">
            {/* Fuel Type Selector */}
            <div>
              <label className="text-xs font-semibold text-[#181D24]">
                1. Ertiga Fuel Type Chunein
              </label>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {(Object.keys(FUEL_PRESETS) as FuelType[]).map((key) => {
                  const active = fuelType === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => handleFuelSwitch(key)}
                      className={`min-h-[44px] rounded-xl px-3 py-2 text-xs font-semibold transition-colors ${
                        active
                          ? 'bg-[#181D24] text-white'
                          : 'border border-[#DCE2E8] bg-[#FAFBFD] text-[#4B5563] hover:text-[#181D24]'
                      }`}
                    >
                      {FUEL_PRESETS[key].label}
                    </button>
                  );
                })}
              </div>

              <div className="mt-3 grid grid-cols-3 gap-3">
                <div>
                  <label htmlFor="total-km" className="block text-[11px] text-[#5B6675]">
                    Total Running (km)
                  </label>
                  <input
                    id="total-km"
                    type="number"
                    min={3000}
                    max={4500}
                    step={50}
                    value={totalRunningKm}
                    onChange={(e) => setTotalRunningKm(Number(e.target.value) || 3354)}
                    className="mt-1 min-h-[44px] w-full rounded-xl border border-[#D4DCE4] px-3 font-mono text-sm font-semibold text-[#181D24] tabular-nums focus:border-[#D95D1E] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="mileage-input" className="block text-[11px] text-[#5B6675]">
                    Average ({FUEL_PRESETS[fuelType].unit})
                  </label>
                  <input
                    id="mileage-input"
                    type="number"
                    min={8}
                    max={32}
                    step={0.5}
                    value={mileage}
                    onChange={(e) => setMileage(Number(e.target.value) || 15)}
                    className="mt-1 min-h-[44px] w-full rounded-xl border border-[#D4DCE4] px-3 font-mono text-sm font-semibold text-[#181D24] tabular-nums focus:border-[#D95D1E] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="fuel-rate" className="block text-[11px] text-[#5B6675]">
                    Rate (₹/unit)
                  </label>
                  <input
                    id="fuel-rate"
                    type="number"
                    min={50}
                    max={140}
                    value={fuelPrice}
                    onChange={(e) => setFuelPrice(Number(e.target.value) || 100)}
                    className="mt-1 min-h-[44px] w-full rounded-xl border border-[#D4DCE4] px-3 font-mono text-sm font-semibold text-[#181D24] tabular-nums focus:border-[#D95D1E] focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Stay Tier Selector */}
            <div className="border-t border-[#ECEFF3] pt-5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-[#181D24]">
                  2. Hotel / Dharamshala Stay ({nights} Raat · 7 Logo ke liye)
                </label>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setNights((n) => Math.max(8, n - 1))}
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#DCE2E8] font-mono text-sm font-bold text-[#181D24]"
                    aria-label="Decrease nights"
                  >
                    −
                  </button>
                  <span className="w-12 text-center font-mono text-xs font-semibold tabular-nums">
                    {nights} N
                  </span>
                  <button
                    type="button"
                    onClick={() => setNights((n) => Math.min(16, n + 1))}
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#DCE2E8] font-mono text-sm font-bold text-[#181D24]"
                    aria-label="Increase nights"
                  >
                    +
                  </button>
                </div>
              </div>
              <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-3">
                {(Object.keys(STAY_PRESETS) as StayTier[]).map((tier) => {
                  const active = stayTier === tier;
                  const info = STAY_PRESETS[tier];
                  return (
                    <button
                      key={tier}
                      type="button"
                      onClick={() => setStayTier(tier)}
                      className={`rounded-xl border p-3 text-left transition-colors ${
                        active
                          ? 'border-[#D95D1E] bg-[#FFF8F4]'
                          : 'border-[#DCE2E8] bg-[#FAFBFD] hover:border-[#B6C2CE]'
                      }`}
                    >
                      <p className="text-xs font-bold text-[#181D24]">{info.label}</p>
                      <p className="mt-0.5 font-mono text-xs font-semibold text-[#15614B] tabular-nums">
                        {formatINR(info.perNightFor7)} / raat
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#5B6675]">{info.desc}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Sliders for Food, Tolls, Tickets */}
            <div className="space-y-4 border-t border-[#ECEFF3] pt-5">
              <div>
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="meal-slider" className="font-semibold text-[#181D24]">
                    3. Khana-Peena (Per Person / Din · 13 Din)
                  </label>
                  <span className="font-mono font-semibold text-[#D95D1E] tabular-nums">
                    {formatINR(mealPerPersonDay)} / din
                  </span>
                </div>
                <input
                  id="meal-slider"
                  type="range"
                  min={250}
                  max={850}
                  step={50}
                  value={mealPerPersonDay}
                  onChange={(e) => setMealPerPersonDay(Number(e.target.value))}
                  className="mt-2 h-2 w-full cursor-pointer accent-[#D95D1E]"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <div className="flex items-center justify-between text-xs">
                    <label htmlFor="toll-slider" className="font-semibold text-[#181D24]">
                      4. FASTag Toll + Parking
                    </label>
                    <span className="font-mono font-semibold text-[#181D24] tabular-nums">
                      {formatINR(tollsAndParking)}
                    </span>
                  </div>
                  <input
                    id="toll-slider"
                    type="range"
                    min={3500}
                    max={8000}
                    step={200}
                    value={tollsAndParking}
                    onChange={(e) => setTollsAndParking(Number(e.target.value))}
                    className="mt-2 h-2 w-full cursor-pointer accent-[#181D24]"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs">
                    <label htmlFor="tickets-slider" className="font-semibold text-[#181D24]">
                      5. Tickets, Ropeway &amp; E-Rickshaw
                    </label>
                    <span className="font-mono font-semibold text-[#181D24] tabular-nums">
                      {formatINR(ticketsAndDarshan)}
                    </span>
                  </div>
                  <input
                    id="tickets-slider"
                    type="range"
                    min={3000}
                    max={25000}
                    step={500}
                    value={ticketsAndDarshan}
                    onChange={(e) => setTicketsAndDarshan(Number(e.target.value))}
                    className="mt-2 h-2 w-full cursor-pointer accent-[#181D24]"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Live Total Summary Card */}
          <div className="flex flex-col justify-between rounded-2xl border border-[#181D24] bg-[#181D24] p-5 text-white sm:p-6 lg:col-span-5">
            <div>
              <div className="flex items-center gap-2 text-xs font-medium text-[#F5B076]">
                <Calculator className="h-4 w-4" />
                <span>Estimated Trip Summary · 7 Passengers</span>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-4 border-b border-white/15 pb-5">
                <div>
                  <p className="text-xs text-[#A9B4C2]">Total Group Kharcha</p>
                  <p className="mt-1 font-mono text-2xl font-bold text-white tabular-nums sm:text-3xl">
                    {formatINR(costs.total)}
                  </p>
                </div>
                <div className="border-l border-white/15 pl-4">
                  <p className="inline-flex items-center gap-1 text-xs text-[#F5B076]">
                    <Users className="h-3.5 w-3.5" />
                    Per Person (÷ 7)
                  </p>
                  <p className="mt-1 font-mono text-2xl font-bold text-[#F5B076] tabular-nums sm:text-3xl">
                    {formatINR(costs.perPerson)}
                  </p>
                </div>
              </div>

              {/* Line-by-line breakdown */}
              <dl className="mt-5 space-y-3 text-xs sm:text-sm">
                <div className="flex items-center justify-between">
                  <dt className="flex items-center gap-2 text-[#CBD5E1]">
                    <Fuel className="h-4 w-4 text-[#F5B076]" />
                    <span>
                      Fuel (~{costs.fuelUnitsNeeded} {fuelType === 'cng' ? 'kg' : 'L'}{' '}
                      {fuelType.toUpperCase()})
                    </span>
                  </dt>
                  <dd className="font-mono font-semibold tabular-nums">
                    {formatINR(costs.fuelCost)}
                  </dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-[#CBD5E1]">
                    Stay ({nights} raat × {formatINR(STAY_PRESETS[stayTier].perNightFor7)})
                  </dt>
                  <dd className="font-mono font-semibold tabular-nums">
                    {formatINR(costs.stayCost)}
                  </dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-[#CBD5E1]">
                    Khana-Peena (7 log × 13 din)
                  </dt>
                  <dd className="font-mono font-semibold tabular-nums">
                    {formatINR(costs.foodCost)}
                  </dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-[#CBD5E1]">FASTag Tolls + City Parking</dt>
                  <dd className="font-mono font-semibold tabular-nums">
                    {formatINR(tollsAndParking)}
                  </dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-[#CBD5E1]">Tickets, Ropeway, Auto/Battery Car</dt>
                  <dd className="font-mono font-semibold tabular-nums">
                    {formatINR(ticketsAndDarshan)}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="mt-6 rounded-xl bg-white/10 p-3.5 text-xs leading-relaxed text-[#E2E8F0]">
              <strong className="text-white">Pro Money Tip: </strong>
              Vaishno Devi Helicopter (~₹4,400/person return) ya Palki/Ghoda alag se add hoga agar buzurg use karein. Kam se kam{' '}
              <span className="font-mono font-semibold text-[#F5B076]">₹10,000</span> emergency cash + FASTag buffer rakhein.
            </div>
          </div>
        </div>
      </div>

      {/* PART 2: BONUS CHECKLIST ("JO AAPNE CHHOD DIYA THA") */}
      <div className="space-y-5 border-t border-[#DCE2E8] pt-8">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-medium text-[#D95D1E]">
              Extra Zaroori Baatein · Jo Plan Me Add Karni Chahiye
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#181D24]">
              7-Seater Ertiga &amp; Winter Yatra Checklist
            </h2>
          </div>
          <p className="font-mono text-xs font-semibold text-[#15614B] tabular-nums">
            {checkedIds.length} / {BONUS_CHECKLIST.length} Ready
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {categories.map((cat) => (
            <div key={cat} className="rounded-2xl border border-[#DCE2E8] bg-white p-5">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-[#15614B]" />
                <h3 className="text-base font-bold text-[#181D24]">{cat}</h3>
              </div>

              <ul className="mt-3 divide-y divide-[#F0F2F5]">
                {BONUS_CHECKLIST.filter((i) => i.category === cat).map((item) => {
                  const checked = checkedIds.includes(item.id);
                  return (
                    <li key={item.id} className="py-3 first:pt-1 last:pb-0">
                      <button
                        type="button"
                        onClick={() => toggleChecklistItem(item.id)}
                        className="flex min-h-[44px] w-full items-start gap-3 text-left"
                      >
                        <span
                          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                            checked
                              ? 'border-[#15614B] bg-[#15614B] text-white'
                              : 'border-[#B8C4D0] bg-white'
                          }`}
                        >
                          {checked && <Check className="h-3.5 w-3.5" />}
                        </span>
                        <div>
                          <p
                            className={`text-sm font-semibold ${
                              checked ? 'text-[#6B7280] line-through' : 'text-[#181D24]'
                            }`}
                          >
                            {item.text}
                          </p>
                          <p className="mt-0.5 text-xs leading-relaxed text-[#5B6675]">
                            {item.detail}
                          </p>
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* PART 3: EMERGENCY NUMBERS */}
      <div className="rounded-2xl border border-[#DCE2E8] bg-white p-5 sm:p-6">
        <div className="flex items-center gap-2">
          <PhoneCall className="h-4 w-4 text-[#D95D1E]" />
          <h3 className="text-lg font-bold text-[#181D24]">
            Important Emergency &amp; Highway Helplines (Save Kar Lein)
          </h3>
        </div>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {EMERGENCY_NUMBERS.map((em) => (
            <a
              key={em.number}
              href={`tel:${em.number.replace(/[^0-9]/g, '')}`}
              className="flex min-h-[68px] flex-col justify-between rounded-xl border border-[#E5EAF0] bg-[#FAFBFD] p-3.5 transition-colors hover:border-[#D95D1E]"
            >
              <span className="text-xs font-semibold text-[#181D24]">{em.label}</span>
              <div className="mt-1.5 flex items-baseline justify-between gap-2">
                <span className="font-mono text-lg font-bold text-[#D95D1E] tabular-nums">
                  {em.number}
                </span>
              </div>
              <span className="mt-1 text-[11px] text-[#5B6675]">{em.note}</span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
