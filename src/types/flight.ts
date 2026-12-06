export type TripType = 'one-way' | 'round-trip';

export type ViewMode = 'mobile' | 'desktop';

export type ActiveTab = 'search' | 'tickets' | 'promo' | 'help';

export type SearchStatus =
  | 'Idle'
  | 'Validating'
  | 'Searching'
  | 'ExtendedWait'
  | 'Success'
  | 'Empty'
  | 'Error'
  | 'Timeout';

export type ErrorCause = 'offline' | 'timeout' | 'server';

export type SimulationScenario =
  | 'normal'
  | 'slow_success'
  | 'timeout'
  | 'empty'
  | 'offline'
  | 'server_error';

export type SortOption = 'cheapest' | 'earliest' | 'shortest';

export type PaymentMethod = 'qris' | 'va_bca' | 'va_mandiri' | 'gopay' | 'ovo';

export interface Airport {
  code: string;
  city: string;
  name: string;
}

export interface PassengerCount {
  adult: number;
  child: number;
  infant: number;
}

export interface SearchQuery {
  tripType: TripType;
  origin: string;
  destination: string;
  departureDate: string; // YYYY-MM-DD
  returnDate: string; // YYYY-MM-DD or ''
  passengers: PassengerCount;
  promoCode: string;
}

export interface ValidationErrors {
  origin?: string;
  destination?: string;
  departureDate?: string;
  returnDate?: string;
  passengers?: string;
}

export interface FlightItem {
  id: string;
  flightNumber: string;
  origin: string;
  destination: string;
  departureTime: string; // HH:mm
  arrivalTime: string; // HH:mm
  durationMinutes: number;
  price: number;
  seatsLeft: number;
  baggageKg: number;
  aircraft: string;
}

export interface PromoItem {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  discountType: 'fixed' | 'percent';
  discountValue: number;
  maxDiscount?: number;
  bookingPeriod: string;
  travelStart: string; // YYYY-MM-DD
  travelEnd: string; // YYYY-MM-DD
  validRoutes: string[]; // 'ALL' or ['SUB-CGK', 'CGK-SUB', ...]
  status: 'active' | 'ending_soon' | 'expired';
  terms: string[];
}

export interface PromoEvaluation {
  hasPromoInput: boolean;
  eligible: boolean;
  code: string;
  promo?: PromoItem;
  discountAmount: number;
  reason?: string;
}

export interface SearchResultPayload {
  outbound: FlightItem[];
  inbound: FlightItem[];
  promoEvaluation: PromoEvaluation;
}

export interface LastFailureContext {
  cause: ErrorCause | 'empty';
  message: string;
  querySummary: string;
  timestamp: string;
}

export interface PassengerIdentity {
  fullName: string;
  email: string;
  phone: string;
  idNumber: string;
}

export type PassengerValidationErrors = Partial<Record<keyof PassengerIdentity, string>>;

export interface BookedTicket {
  bookingCode: string;
  ticketNumber: string;
  createdAt: string;
  status: 'PAID';
  paymentMethod: PaymentMethod;
  passenger: PassengerIdentity;
  query: SearchQuery;
  outboundFlight: FlightItem;
  inboundFlight: FlightItem | null;
  promoEvaluation: PromoEvaluation;
  subtotalPrice: number;
  totalDiscount: number;
  totalPrice: number;
}
