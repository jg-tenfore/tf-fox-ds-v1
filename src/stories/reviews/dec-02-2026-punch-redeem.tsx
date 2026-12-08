import { type ReactNode, useMemo, useState } from "react";
import { Calendar, CheckCircle, Clock, GraduationHat01, InfoCircle, Lock01, Monitor01, Users01 } from "@untitledui/icons";
import { Badge } from "@/components/base/badges/badges";
import { Button } from "@/components/base/buttons/button";
import { Checkbox } from "@/components/base/checkbox/checkbox";
import { course } from "@/components/booking/sagamore-data";
import { cx } from "@/utils/cx";
import { CartHeader } from "../explorations/cart-shared";
import { FLOGOLF_CLUB, SiteFooter, cancelWindowHours as courseCancelWindow } from "../explorations/tenfore-chrome";
import { ProfileShell } from "../profile/profile-shell";
import { Panel } from "../profile/profile-ui";
import { MiniDots, SavedCard, Stepper } from "./dec-01-2026-punch-several-items";
import {
    BUYER,
    Card,
    Detail,
    DoneCard,
    Fact,
    FloHeader,
    PunchDots,
    type PunchEntry,
    PunchIcon,
    PunchLedger,
    RegisterCode,
    Row,
    inFours,
    money,
    punches,
    registerCode,
} from "./nov-30-2026-punch-checkout";

/**
 * Dec 2 – Redeem punch cards at checkout (WEB-1577, MOB-227, MOB-228), in sync with Crane's
 * folder of the same name.
 *
 * Punch cards can now cover activities, clinics and products, and checkout spends them.
 * Decided with Justin (Dec 8):
 * - Dec 1 option 2, "Choose at payment": the punch card is a payment method with a
 *   checklist of the lines it covers. Covered lines start checked (MOB-227/228's
 *   auto-apply); unchecking a line pays for it instead (WEB-1577's explicit choice).
 * - Activities are punched when reserved, and round up by length: on a "60 min each" line,
 *   60 min = 1 punch and 90 min = 2. A line with no length takes 1 punch per booking.
 * - A line comes off one card line: the specific line before "Any", then the soonest
 *   expiry. Expired and empty cards are skipped.
 * - No lessons yet (no lesson item type in Buck).
 * - Behind `course-punch-card-items`: with it off, checkout has no punch UI at all.
 */

/* ------------------------------------------------------------------ */
/* Model                                                               */
/* ------------------------------------------------------------------ */

type Kind = "activity" | "clinic" | "product";

export interface CardLine {
    id: string;
    kind: Kind;
    label: string;
    /** "any" covers every item of its kind; "specific" only the listed product ids. */
    target: "any" | "specific";
    covers?: string[];
    /** Activities: minutes one punch covers. Longer bookings round up. */
    minutesEach?: number;
    total: number;
    used: number;
}

export interface PunchCardData {
    id: string;
    name: string;
    number: string;
    /** "Jan 15, 2027" */
    expires: string;
    /** Sortable, e.g. 20270115. */
    expiresOn: number;
    lines: CardLine[];
}

export interface Item {
    id: string;
    kind: Kind;
    productId: string;
    title: string;
    detail: string;
    price: number;
    qty: number;
    /** Activities: booking length. */
    minutes?: number;
    image?: string;
}

/** Simulator Membership #20417: Simulator Bay · 60 min each, 3 of 5 left. Expires first. */
export const SIM_CARD: PunchCardData = {
    id: "sim",
    name: "Simulator Membership",
    number: "20417",
    expires: "Jan 15, 2027",
    expiresOn: 20270115,
    lines: [
        { id: "sim-bay", kind: "activity", label: "Simulator Bay · 60 min each", target: "specific", covers: ["sim-bay"], minutesEach: 60, total: 5, used: 2 },
    ],
};

/** Golf & Range Card #19581: Any activity · 60 min each (4 of 5), Large Range Bucket (8 of 10), Short Game Clinic (1 of 2). */
export const GOLF_RANGE: PunchCardData = {
    id: "golf-range",
    name: "Golf & Range Card",
    number: "19581",
    expires: "Mar 31, 2027",
    expiresOn: 20270331,
    lines: [
        { id: "gr-activity", kind: "activity", label: "Any activity · 60 min each", target: "any", minutesEach: 60, total: 5, used: 1 },
        { id: "gr-bucket", kind: "product", label: "Large Range Bucket", target: "specific", covers: ["range-bucket-large"], total: 10, used: 2 },
        { id: "gr-clinic", kind: "clinic", label: "Short Game Clinic", target: "specific", covers: ["clinic-short-game"], total: 2, used: 1 },
    ],
};

export const CARDS: PunchCardData[] = [SIM_CARD, GOLF_RANGE];

export const BAY_PRICE: Record<number, number> = { 60: 40, 90: 60 };

/** "6:00 PM" + 90 → "7:30 PM". */
const addMinutes = (start: string, minutes: number) => {
    const [, h, m, ap] = start.match(/(\d+):(\d+) (AM|PM)/)!;
    const total = ((Number(h) % 12) + (ap === "PM" ? 12 : 0)) * 60 + Number(m) + minutes;
    const hh = Math.floor(total / 60) % 24;
    return `${hh % 12 || 12}:${String(total % 60).padStart(2, "0")} ${hh >= 12 ? "PM" : "AM"}`;
};

/** "6:00 – 7:30 PM" (the start's AM/PM is dropped when it matches the end's). */
export const timeRange = (start: string, minutes: number) => {
    const end = addMinutes(start, minutes);
    return `${start.slice(-2) === end.slice(-2) ? start.slice(0, -3) : start} – ${end}`;
};

export const bayItem = (minutes: 60 | 90, bay = 3, start = "6:00 PM"): Item => ({
    id: "bay",
    kind: "activity",
    productId: "sim-bay",
    title: `Bay ${bay} · ${minutes === 60 ? "1 hour" : "1.5 hours"}`,
    detail: `Sun, Dec 13 · ${timeRange(start, minutes)}`,
    price: BAY_PRICE[minutes],
    qty: 1,
    minutes,
});

export const CLINIC: Item = {
    id: "clinic",
    kind: "clinic",
    productId: "clinic-short-game",
    title: "Short Game Clinic",
    detail: "Mon, Dec 14 · 10:00 AM · with Sam Rivera",
    price: 45,
    qty: 1,
};

export const BUCKETS: Item = {
    id: "bucket",
    kind: "product",
    productId: "range-bucket-large",
    title: "Large Range Bucket",
    detail: "100–110 balls · Pick up at the Pro Shop",
    price: 14,
    qty: 2,
    image: "mcg-shop-images/balls/range-bucket-large-1.jpg",
};

export const SLEEVE: Item = {
    id: "sleeve",
    kind: "product",
    productId: "titleist-pro-v1-sleeve",
    title: "Titleist Pro V1 Sleeve",
    detail: "3 balls",
    price: 17.99,
    qty: 1,
    image: "mcg-shop-images/balls/titleist-pro-v1-sleeve-1.jpg",
};

/* ------------------------------------------------------------------ */
/* Rules                                                               */
/* ------------------------------------------------------------------ */

const left = (l: CardLine) => l.total - l.used;
const coversItem = (l: CardLine, item: Item) => l.kind === item.kind && (l.target === "any" || !!l.covers?.includes(item.productId));

/** Punches one unit of the item takes on this line (activities round up by length). */
export const punchesPerUnit = (l: CardLine, item: Item) => (l.minutesEach && item.minutes ? Math.ceil(item.minutes / l.minutesEach) : 1);

/** Every card line that covers the item, in the order they're used: specific first, then soonest expiry. */
const candidates = (cards: PunchCardData[], item: Item) =>
    cards
        .flatMap((card) => card.lines.filter((l) => coversItem(l, item)).map((line) => ({ card, line })))
        .sort((a, b) => (a.line.target === b.line.target ? a.card.expiresOn - b.card.expiresOn : a.line.target === "specific" ? -1 : 1));

export interface Redeemed {
    item: Item;
    card?: PunchCardData;
    line?: CardLine;
    /** Punches per unit on the chosen line. */
    per: number;
    /** Most units the chosen line can pay for. */
    max: number;
    /** Units paid with punches. */
    units: number;
    punches: number;
    credit: number;
    charged: number;
    leftAfter: number;
    /** Other cards that also cover the item, used after this one. */
    others: { card: PunchCardData; line: CardLine }[];
    /** Covered, but no line has enough punches for one unit. */
    short?: { card: PunchCardData; line: CardLine; need: number; left: number };
}

/** Punches the golfer chose per item (units). Missing = as many as the card covers. */
export type Choice = Record<string, number>;

export const redeem = (items: Item[], cards: PunchCardData[], choice: Choice = {}): Redeemed[] => {
    const remaining = new Map<string, number>();
    const rows = items.map((item): Redeemed => {
        const all = candidates(cards, item);
        const leftOn = (l: CardLine) => remaining.get(l.id) ?? left(l);
        const pick = all.find(({ line }) => leftOn(line) >= punchesPerUnit(line, item));
        const plain = { item, per: 0, max: 0, units: 0, punches: 0, credit: 0, charged: item.price * item.qty, leftAfter: 0, others: [] };
        if (!pick) {
            const first = all[0];
            return first
                ? { ...plain, short: { card: first.card, line: first.line, need: punchesPerUnit(first.line, item), left: leftOn(first.line) } }
                : plain;
        }
        const per = punchesPerUnit(pick.line, item);
        const max = Math.min(item.qty, Math.floor(leftOn(pick.line) / per));
        const units = Math.max(0, Math.min(choice[item.id] ?? max, max));
        remaining.set(pick.line.id, leftOn(pick.line) - units * per);
        const credit = units * item.price;
        return {
            ...plain,
            card: pick.card,
            line: pick.line,
            per,
            max,
            units,
            punches: units * per,
            credit,
            charged: item.price * item.qty - credit,
            others: all.filter((c) => c.line.id !== pick.line.id),
        };
    });
    return rows.map((r) => (r.line ? { ...r, leftAfter: remaining.get(r.line.id) ?? left(r.line) } : r));
};

/** Tax on what's paid for products; activities and clinics aren't taxed here. */
export const totalsOf = (rows: Redeemed[], taxRate = 0.0625) => {
    const subtotal = rows.reduce((s, r) => s + r.item.price * r.item.qty, 0);
    const credit = rows.reduce((s, r) => s + r.credit, 0);
    const used = rows.reduce((n, r) => n + r.punches, 0);
    const tax = Math.round(rows.filter((r) => r.item.kind === "product").reduce((s, r) => s + r.charged, 0) * taxRate * 100) / 100;
    return { subtotal, credit, punches: used, tax, total: Math.round((subtotal - credit + tax) * 100) / 100 };
};

/* ------------------------------------------------------------------ */
/* Pay with: the punch card as a payment method (Dec 1 option 2)       */
/* ------------------------------------------------------------------ */

export const PayWithPunchCards = ({ rows, onChange }: { rows: Redeemed[]; onChange: (id: string, units: number) => void }) => {
    const covered = rows.filter((r) => r.card);
    const cards = [...new Map(covered.map((r) => [r.card!.id, r.card!])).values()];
    const short = rows.filter((r) => r.short);
    return (
        <>
            {cards.map((card) => {
                const mine = covered.filter((r) => r.card!.id === card.id);
                const used = mine.reduce((n, r) => n + r.punches, 0);
                const credit = mine.reduce((s, r) => s + r.credit, 0);
                return (
                    <div key={card.id} className="rounded-xl ring-1 ring-secondary ring-inset">
                        <div className="flex items-center gap-3 border-b border-secondary px-4 py-3">
                            <PunchIcon size="sm" />
                            <div className="min-w-0">
                                <p className="text-sm font-semibold text-primary">
                                    {card.name} #{card.number}
                                </p>
                                <p className="text-xs text-tertiary">Pick what it pays for</p>
                            </div>
                        </div>
                        <ul className="divide-y divide-secondary px-4">
                            {mine.map((r) => {
                                const line = r.line!;
                                const on = r.units > 0;
                                const leftBefore = r.leftAfter + r.punches;
                                return (
                                    <li key={r.item.id} className="flex flex-col gap-2 py-3">
                                        <div className="flex items-start gap-3">
                                            <Checkbox
                                                size="md"
                                                isSelected={on}
                                                onChange={(v) => onChange(r.item.id, v ? r.max : 0)}
                                                label={`${r.item.qty > 1 ? `${r.item.qty}× ` : ""}${r.item.title}`}
                                                hint={
                                                    on
                                                        ? `${line.label} · ${r.leftAfter} of ${line.total} left after this`
                                                        : `Paying ${money(r.item.price * r.item.qty)} · ${leftBefore} of ${line.total} stay on the card`
                                                }
                                                className="flex-1"
                                            />
                                            {on && <span className="shrink-0 text-sm font-medium text-success-primary tabular-nums">−{money(r.credit)}</span>}
                                        </div>
                                        {on && r.max > 1 && (
                                            <div className="ml-8 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-secondary">
                                                Punches
                                                <Stepper
                                                    value={r.units}
                                                    max={r.max}
                                                    onChange={(n) => onChange(r.item.id, n)}
                                                    label={`Punches on ${r.item.title}`}
                                                />
                                                {r.item.qty - r.units > 0 && <span className="text-xs text-tertiary">Paying for {r.item.qty - r.units}</span>}
                                            </div>
                                        )}
                                        {on && (
                                            <div className="ml-8">
                                                <MiniDots item={line} pending={r.punches} />
                                            </div>
                                        )}
                                        {r.others.map((o) => (
                                            <p key={o.line.id} className="ml-8 text-xs text-tertiary">
                                                {o.card.name} is used after this card
                                            </p>
                                        ))}
                                        {r.item.kind === "activity" && r.per > 1 && (
                                            <p className="ml-8 text-xs text-tertiary">
                                                {r.item.minutes} min on a {line.minutesEach}-min line rounds up to {punches(r.per)}.
                                            </p>
                                        )}
                                    </li>
                                );
                            })}
                        </ul>
                        <div className="border-t border-secondary px-4 py-3 text-sm font-semibold text-primary">
                            {used > 0 ? `${punches(used)} ${used === 1 ? "covers" : "cover"} ${money(credit)}` : "Not using this card"}
                        </div>
                    </div>
                );
            })}

            {/* Covered, but not enough punches */}
            {short.map((r) => (
                <div key={r.item.id} className="flex items-start gap-3 rounded-xl bg-secondary px-4 py-3">
                    <PunchIcon size="sm" />
                    <div className="min-w-0">
                        <p className="text-sm font-semibold text-primary">
                            {r.short!.card.name} #{r.short!.card.number}
                        </p>
                        <p className="text-xs text-tertiary">
                            Needs {punches(r.short!.need)} · {r.short!.left} left
                        </p>
                    </div>
                </div>
            ))}
        </>
    );
};

/* ------------------------------------------------------------------ */
/* a · Activity search                                                 */
/* ------------------------------------------------------------------ */

const SLOT = "flex min-h-14 w-32 shrink-0 flex-col justify-center gap-1 rounded-lg px-3 py-2 text-left transition duration-100 ease-linear";
const dollars = (n: number) => `$${n}`;
export const TIMES = ["5:00 PM", "5:30 PM", "6:00 PM", "6:30 PM", "7:00 PM", "7:30 PM", "8:00 PM"];
export const SEARCH_BAYS = [
    { bay: 1, booked: [0, 1, 2] },
    { bay: 2, booked: [4, 5] },
    { bay: 3, booked: [] as number[] },
    { bay: 4, booked: [1, 2, 3, 4] },
];

export interface BayPick {
    bay: number;
    start: string;
    minutes: 60 | 90;
}

export const Chip = ({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) => (
    <button
        type="button"
        onClick={onClick}
        aria-pressed={active}
        className={cx(
            "flex items-center gap-2 rounded-full px-3.5 py-2 text-sm font-semibold transition duration-100 ease-linear ring-inset",
            active ? "bg-brand-primary text-primary ring-2 ring-brand" : "bg-primary text-secondary ring-1 ring-secondary hover:bg-primary_hover",
        )}
    >
        {children}
    </button>
);

interface ActivitySearchProps {
    cards?: PunchCardData[];
    initialMinutes?: 60 | 90;
    /** Where the bays are. */
    venue?: string;
    /** A free time was picked. */
    onPick?: (pick: BayPick) => void;
}

/** The bay search without the site chrome, so the prototype can put it in its own. */
export const ActivitySearchBody = ({ cards = CARDS, initialMinutes = 60, venue = FLOGOLF_CLUB.name, onPick }: ActivitySearchProps) => {
    const [minutes, setMinutes] = useState<60 | 90>(initialMinutes);
    const [row] = redeem([bayItem(minutes)], cards);
    const covered = row.units > 0;

    return (
        <>
            <h1 className="text-display-sm font-semibold text-primary">Book a bay</h1>
            <p className="mt-2 text-md text-tertiary">Pick a start time at {venue}.</p>

            <div className="mt-6 flex flex-wrap items-center gap-2">
                <span className="mr-2 flex items-center gap-1.5 text-sm font-semibold text-secondary">
                    <Calendar className="size-4 text-fg-quaternary" aria-hidden="true" /> Sun, Dec 13
                </span>
                <Chip active={minutes === 60} onClick={() => setMinutes(60)}>
                    1 hour
                </Chip>
                <Chip active={minutes === 90} onClick={() => setMinutes(90)}>
                    1.5 hours
                </Chip>
                <span className="ml-2 flex items-center gap-1.5 text-sm text-tertiary">
                    <Users01 className="size-4 text-fg-quaternary" aria-hidden="true" /> 4 players
                </span>
            </div>

            {/* What the golfer's punch card does for this search */}
            {(row.card || row.short) && (
                <Card className="mt-6 flex items-start gap-3 px-5 py-4">
                    <PunchIcon size="sm" />
                    <div className="min-w-0 flex-1">
                        {row.card ? (
                            <>
                                <p className="text-sm font-semibold text-primary">
                                    Your {row.card.name} covers these bays: {punches(row.punches)} each
                                </p>
                                <p className="text-sm text-tertiary">
                                    {row.line!.label} · {row.leftAfter + row.punches} of {row.line!.total} left · Expires {row.card.expires}. Taken when you
                                    reserve.
                                </p>
                            </>
                        ) : (
                            <>
                                <p className="text-sm font-semibold text-primary">
                                    Needs {punches(row.short!.need)} · {row.short!.left} left
                                </p>
                                <p className="text-sm text-tertiary">
                                    A {minutes}-minute bay takes {punches(row.short!.need)} on your {row.short!.card.name}. These bays are paid by card; pick 1
                                    hour to use your punch.
                                </p>
                            </>
                        )}
                    </div>
                </Card>
            )}

            <Card className="mt-4 flex flex-col divide-y divide-secondary">
                {SEARCH_BAYS.map((bay) => (
                    <div key={bay.bay} className="flex items-center gap-4 px-5 py-4">
                        <span className="flex w-20 shrink-0 items-center gap-2 text-sm font-semibold text-primary">
                            <Monitor01 className="size-4 text-fg-quaternary" aria-hidden="true" />
                            Bay {bay.bay}
                        </span>
                        <div className="flex gap-2 overflow-x-auto">
                            {TIMES.map((t, i) =>
                                bay.booked.includes(i) ? (
                                    <div key={t} className={cx(SLOT, "cursor-not-allowed bg-quaternary ring-1 ring-secondary ring-inset")}>
                                        <span className="text-sm font-medium text-tertiary tabular-nums line-through">{t}</span>
                                        <span className="flex items-center gap-1 text-xs font-medium text-tertiary">
                                            <Lock01 className="size-3" aria-hidden="true" /> Booked
                                        </span>
                                    </div>
                                ) : (
                                    <button
                                        key={t}
                                        type="button"
                                        onClick={() => onPick?.({ bay: bay.bay, start: t, minutes })}
                                        aria-label={`Bay ${bay.bay} at ${t}`}
                                        className={cx(SLOT, "bg-primary ring-1 ring-secondary ring-inset hover:ring-brand")}
                                    >
                                        <span className="text-sm font-semibold text-primary tabular-nums">{t}</span>
                                        {covered ? (
                                            <span className="flex items-center gap-1.5 text-xs tabular-nums">
                                                <span className="font-semibold text-success-primary">$0</span>
                                                <span className="text-tertiary line-through">{dollars(BAY_PRICE[minutes])}</span>
                                            </span>
                                        ) : (
                                            <span className="text-xs font-semibold text-secondary tabular-nums">{dollars(BAY_PRICE[minutes])}</span>
                                        )}
                                        {covered && (
                                            <Badge type="pill-color" color="success" size="sm" className="self-start">
                                                {punches(row.punches)}
                                            </Badge>
                                        )}
                                        {row.short && (
                                            <span className="text-[11px] leading-tight text-tertiary">
                                                Needs {punches(row.short.need)} · {row.short.left} left
                                            </span>
                                        )}
                                    </button>
                                ),
                            )}
                        </div>
                    </div>
                ))}
            </Card>
        </>
    );
};

export const ActivitySearch = (props: ActivitySearchProps) => (
    <div className="flex min-h-dvh flex-col bg-secondary">
        <FloHeader />
        <main className="mx-auto w-full max-w-[1080px] flex-1 px-6 pt-10 pb-20">
            <ActivitySearchBody {...props} />
        </main>
        <SiteFooter club={FLOGOLF_CLUB} />
    </div>
);

/* ------------------------------------------------------------------ */
/* b · Activity booking (simulator bay), punched on reserve            */
/* ------------------------------------------------------------------ */

interface ActivityBookingProps {
    minutes?: 60 | 90;
    bay?: number;
    start?: string;
    cards?: PunchCardData[];
    /** The golfer unchecked the punch card. */
    payInstead?: boolean;
    /** `course-punch-card-items`; off = no punch UI at all. */
    flagOn?: boolean;
    venue?: string;
    /** The course's cancellation window in hours (a course setting). Defaults to FloGolf's. */
    cancelWindowHours?: number;
    /** Reserve was pressed, with the punch card row and what's due. */
    onReserve?: (row: Redeemed, due: number) => void;
}

/** The bay review without the site chrome, so the prototype can put it in its own. */
export const ActivityBookingBody = ({
    minutes = 90,
    bay = 3,
    start = "6:00 PM",
    cards = CARDS,
    payInstead = false,
    flagOn = true,
    venue = FLOGOLF_CLUB.name,
    cancelWindowHours = courseCancelWindow(FLOGOLF_CLUB),
    onReserve,
}: ActivityBookingProps) => {
    const item = useMemo(() => bayItem(minutes, bay, start), [minutes, bay, start]);
    const [choice, setChoice] = useState<Choice>(payInstead ? { bay: 0 } : {});
    const rows = useMemo(() => (flagOn ? redeem([item], cards, choice) : redeem([item], [])), [item, cards, choice, flagOn]);
    const r = rows[0];
    const totals = totalsOf(rows);
    const usingPunch = r.units > 0;

    return (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
            <div className="flex flex-col gap-4">
                <div>
                    <h1 className="text-display-sm font-semibold text-primary">Review your bay</h1>
                    <p className="mt-2 text-md text-tertiary">Confirm your session at {venue}.</p>
                </div>
                <div className="flex flex-col divide-y divide-secondary rounded-xl bg-primary ring-1 ring-secondary sm:grid sm:grid-cols-3 sm:divide-x sm:divide-y-0">
                    <Fact label="Date" value="Sun, Dec 13" />
                    <Fact label="Time" value={item.detail.split(" · ")[1]} />
                    <Fact label="Players" value="4 Players" />
                </div>

                <Card className="flex flex-col gap-3 px-5 py-4">
                    <span className="text-sm text-tertiary">Pay with</span>
                    {flagOn && <PayWithPunchCards rows={rows} onChange={(id, n) => setChoice((c) => ({ ...c, [id]: n }))} />}
                    {totals.total > 0 ? (
                        <SavedCard note={`Card on file pays ${money(totals.total)}`} />
                    ) : (
                        <div className="flex items-start gap-3 rounded-xl bg-success-primary px-4 py-3.5">
                            <CheckCircle className="mt-0.5 size-5 shrink-0 text-fg-success-primary" aria-hidden="true" />
                            <div>
                                <p className="text-sm font-semibold text-primary">Nothing to pay</p>
                                <p className="text-sm text-tertiary">Your punch card covers this order.</p>
                            </div>
                        </div>
                    )}
                </Card>

                {usingPunch && (
                    <Card className="flex items-start gap-2.5 px-5 py-4">
                        <InfoCircle className="mt-0.5 size-5 shrink-0 text-fg-brand-primary" aria-hidden="true" />
                        <div>
                            <p className="text-sm font-semibold text-primary">
                                {punches(r.punches)} held for this booking. {r.punches === 1 ? "It's" : "They're"} used when you check in.
                            </p>
                            <p className="mt-1 text-sm text-tertiary">
                                Cancel at least {cancelWindowHours} hours ahead and {r.punches === 1 ? "your punch comes" : "your punches come"} back.
                            </p>
                        </div>
                    </Card>
                )}
            </div>

            <aside className="flex flex-col gap-4">
                <section aria-label="Booking summary" className="flex flex-col rounded-xl bg-primary ring-1 ring-secondary ring-inset">
                    <header className="border-b border-secondary px-5 py-4">
                        <h3 className="text-md font-semibold text-primary">Booking Summary</h3>
                    </header>
                    <div className="flex flex-col gap-2 border-b border-secondary px-5 py-4">
                        <div className="flex flex-wrap justify-between gap-2">
                            <Detail icon={Calendar}>Sunday, December 13</Detail>
                            <Detail icon={Clock}>{item.detail.split(" · ")[1]}</Detail>
                        </div>
                        <div className="flex flex-wrap justify-between gap-2">
                            <Detail icon={Monitor01}>{`Bay ${bay} · 6-seat sectional`}</Detail>
                            <Detail icon={Users01}>4 Players</Detail>
                        </div>
                    </div>
                    <div className="flex flex-col gap-2.5 px-5 py-4 text-sm">
                        <Row label={item.title.replace(`Bay ${bay}`, "Bay")} value={money(item.price)} />
                        {usingPunch && <Row label={`Punch card · ${punches(r.punches)}`} value={`−${money(r.credit)}`} tone="credit" />}
                        <Row label="Due today" value={money(totals.total)} strong />
                    </div>
                </section>
                <Button color="primary" size="lg" className="w-full" onClick={() => onReserve?.(r, totals.total)}>
                    {usingPunch ? `Reserve with ${punches(r.punches)}` : `Reserve & pay ${money(totals.total)}`}
                </Button>
                <p className="text-center text-xs text-tertiary">Food and drinks are paid at the bay.</p>
            </aside>
        </div>
    );
};

export const ActivityBooking = (props: ActivityBookingProps) => (
    <div className="flex min-h-dvh flex-col bg-secondary">
        <FloHeader />
        <main className="mx-auto w-full max-w-[1080px] flex-1 px-6 pt-10 pb-20">
            <ActivityBookingBody {...props} />
        </main>
        <SiteFooter club={FLOGOLF_CLUB} />
    </div>
);

/* ------------------------------------------------------------------ */
/* c, d · Clinic and product checkout (Shop checkout)                  */
/* ------------------------------------------------------------------ */

const Thumb = ({ item }: { item: Item }) => (
    <div className="relative size-14 shrink-0">
        {item.image ? (
            <div className="size-full overflow-hidden rounded-lg bg-secondary ring-1 ring-secondary ring-inset">
                <img src={item.image} alt="" className="size-full object-contain p-1.5" />
            </div>
        ) : (
            <span className="flex size-full items-center justify-center rounded-lg bg-brand-primary ring-1 ring-secondary ring-inset">
                <GraduationHat01 className="size-6 text-fg-brand-primary" aria-hidden="true" />
            </span>
        )}
        {item.qty > 1 && (
            <span className="absolute -top-2 -right-2 flex size-5 items-center justify-center rounded-full bg-primary-solid text-[10px] font-semibold text-white tabular-nums">
                {item.qty}
            </span>
        )}
    </div>
);

export const PunchCheckout = ({ items, cards = CARDS }: { items: Item[]; cards?: PunchCardData[] }) => {
    const [choice, setChoice] = useState<Choice>({});
    const rows = useMemo(() => redeem(items, cards, choice), [items, cards, choice]);
    const totals = totalsOf(rows);
    const count = items.reduce((n, i) => n + i.qty, 0);
    const isFree = totals.total < 0.005;
    const hasPickup = items.some((i) => i.kind === "product");

    return (
        <div className="flex min-h-dvh flex-col bg-secondary">
            <CartHeader />
            <main className="mx-auto w-full max-w-[1080px] flex-1 px-6 pt-10 pb-20">
                <div className="grid grid-cols-1 gap-10 lg:grid-cols-2">
                    <div className="flex flex-col gap-4">
                        <span className="text-sm text-secondary">{BUYER.email}</span>
                        <Card className="flex flex-col divide-y divide-secondary">
                            {hasPickup && (
                                <div className="flex flex-col gap-3 px-5 py-4">
                                    <span className="text-sm text-tertiary">Pickup</span>
                                    <div className="flex items-center justify-between rounded-xl bg-secondary px-4 py-3">
                                        <div>
                                            <p className="text-sm font-semibold text-primary">{course.shortName} Pro Shop</p>
                                            <p className="text-sm text-tertiary">Ready today</p>
                                        </div>
                                        <span className="text-sm font-semibold text-primary">Free</span>
                                    </div>
                                </div>
                            )}
                            <div className="flex flex-col gap-3 px-5 py-4">
                                <span className="text-sm text-tertiary">Pay with</span>
                                <PayWithPunchCards rows={rows} onChange={(id, n) => setChoice((c) => ({ ...c, [id]: n }))} />
                                {isFree ? (
                                    <div className="flex items-start gap-3 rounded-xl bg-success-primary px-4 py-3.5">
                                        <CheckCircle className="mt-0.5 size-5 shrink-0 text-fg-success-primary" aria-hidden="true" />
                                        <div>
                                            <p className="text-sm font-semibold text-primary">Nothing to pay</p>
                                            <p className="text-sm text-tertiary">Your punch card covers this order.</p>
                                        </div>
                                    </div>
                                ) : (
                                    <SavedCard note={`Card on file pays ${money(totals.total)}`} />
                                )}
                            </div>
                        </Card>
                        <Button color="primary" size="lg" iconLeading={isFree ? CheckCircle : undefined} className="w-full">
                            {isFree ? "Complete order" : `Pay ${money(totals.total)}`}
                        </Button>
                    </div>

                    <aside className="flex flex-col gap-5 lg:border-l lg:border-secondary lg:pl-10">
                        <div className="flex flex-col gap-5">
                            {rows.map((r) => (
                                <div key={r.item.id} className="flex items-center gap-3">
                                    <Thumb item={r.item} />
                                    <div className="min-w-0 flex-1">
                                        <p className="truncate text-sm font-medium text-primary">{r.item.title}</p>
                                        <p className="truncate text-xs text-tertiary">{r.item.detail}</p>
                                        {r.units > 0 && <p className="text-xs font-medium text-success-primary">Punch card · {punches(r.punches)}</p>}
                                    </div>
                                    <div className="flex shrink-0 flex-col items-end">
                                        {r.credit > 0 && (
                                            <span className="text-xs text-tertiary tabular-nums line-through">{money(r.item.price * r.item.qty)}</span>
                                        )}
                                        <span className="text-sm font-semibold text-primary tabular-nums">{money(r.charged)}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <div className="flex flex-col gap-2.5 border-t border-secondary pt-5 text-sm">
                            <Row label={`Subtotal · ${count} ${count === 1 ? "item" : "items"}`} value={money(totals.subtotal)} />
                            {totals.credit > 0 && <Row label={`Punch card · ${punches(totals.punches)}`} value={`−${money(totals.credit)}`} tone="credit" />}
                            {hasPickup && <Row label="Pickup" value="Free" />}
                            <Row label="Estimated taxes" value={money(totals.tax)} />
                            <Row label="Total" value={money(totals.total)} strong />
                        </div>
                    </aside>
                </div>
            </main>
            <SiteFooter />
        </div>
    );
};

/* ------------------------------------------------------------------ */
/* f · Cancel returns the punches                                      */
/* ------------------------------------------------------------------ */

/** A card's line after a booking changed it: name, dots, and the rows that changed it. */
export const PunchCardChange = ({ name, line, entries, held = 0 }: { name: string; line: CardLine; entries: PunchEntry[]; held?: number }) => (
    <div className="mt-6 flex flex-col gap-4 rounded-xl bg-secondary p-5 text-left">
        <div className="flex items-center justify-between gap-3">
            <span className="flex items-center gap-3">
                <PunchIcon size="sm" />
                <span className="text-sm font-semibold text-primary">{name}</span>
            </span>
            <span className="text-sm text-tertiary tabular-nums">
                {line.total - line.used} of {line.total} left
            </span>
        </div>
        <PunchDots total={line.total} used={line.used - held} held={held} />
        <div className="rounded-xl bg-primary px-4 ring-1 ring-secondary ring-inset">
            <PunchLedger entries={entries} />
        </div>
    </div>
);

export const CancelReturnsPunch = () => (
    <div className="flex min-h-dvh flex-col bg-secondary">
        <FloHeader />
        <DoneCard
            title="Your booking is cancelled"
            lines={["Bay 3 · Sun, Dec 13 · 6:00 – 7:30 PM", "You cancelled 5 days ahead, so your 2 punches are back on your Simulator Membership."]}
        >
            <PunchCardChange
                name="Simulator Membership"
                line={SIM_CARD.lines[0]}
                entries={[
                    {
                        date: "Dec 8",
                        what: "Bay 3 · Cancelled",
                        where: "Sun, Dec 13 · 6:00 PM",
                        change: 2,
                        kind: "returned",
                        balance: 3,
                        total: 5,
                    },
                    {
                        date: "Dec 2",
                        what: "Bay 3 · 90 min",
                        where: "Sun, Dec 13 · 6:00 PM",
                        change: -2,
                        kind: "held",
                        balance: 1,
                        total: 5,
                    },
                ]}
            />
            <p className="mt-6 text-sm text-tertiary">Nothing was charged for this booking, so there's no refund to your card.</p>
        </DoneCard>
        <SiteFooter club={FLOGOLF_CLUB} />
    </div>
);

/* ------------------------------------------------------------------ */
/* g · Wallet: a card with only activities and clinics                 */
/* ------------------------------------------------------------------ */

const PASS: PunchCardData & { history: PunchEntry[] } = {
    id: "pass",
    name: "Activity & Clinic Pass",
    number: "31264",
    expires: "Jun 30, 2027",
    expiresOn: 20270630,
    lines: [
        { id: "p-activity", kind: "activity", label: "Any activity · 60 min each", target: "any", minutesEach: 60, total: 6, used: 2 },
        { id: "p-clinic", kind: "clinic", label: "Any clinic", target: "any", total: 3, used: 1 },
    ],
    history: [
        { date: "Dec 6", what: "Short Game Clinic · Mon, Dec 7", where: "Online sign-up", ref: "#SG-100712", change: -1, kind: "used", balance: 2, total: 3 },
        { date: "Dec 3", what: "Bay 2 · Sat, Dec 5 · 90 min", where: "Online reservation", change: -2, kind: "used", balance: 4, total: 6 },
        { date: "Dec 1", what: "Activity & Clinic Pass · $240.00", where: "Online order", ref: "#SG-100650", change: 9, kind: "bought", balance: 9, total: 9 },
    ],
};

/** A punch card in the wallet: name, number, register code, expiry, and dots for every line. */
export const PunchCardSummary = ({ card, lineAction }: { card: PunchCardData; lineAction?: (line: CardLine) => ReactNode }) => (
    <section className="flex flex-col gap-5 rounded-2xl bg-primary p-6 ring-1 ring-secondary ring-inset">
        <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-center gap-3">
                <PunchIcon />
                <div>
                    <p className="text-lg font-semibold text-primary">{card.name}</p>
                    <p className="text-sm text-tertiary">
                        Card <span className="font-mono">#{card.number}</span> · code {inFours(registerCode(card.number))} · Expires {card.expires}
                    </p>
                </div>
            </div>
        </div>
        <div className="flex flex-col divide-y divide-secondary rounded-xl ring-1 ring-secondary ring-inset">
            {card.lines.map((l) => (
                <div key={l.id} className="flex flex-col gap-3 px-5 py-4">
                    <div className="flex items-center justify-between gap-3">
                        <p className="text-sm font-semibold text-primary">{l.label}</p>
                        <p className="text-sm text-tertiary tabular-nums">
                            {l.total - l.used} of {l.total} left
                        </p>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <PunchDots total={l.total} used={l.used} />
                        {lineAction?.(l)}
                    </div>
                </div>
            ))}
        </div>
    </section>
);

export const WalletActivitiesOnly = () => (
    <ProfileShell active="wallet" accountLabel="Morgan H.">
        <div className="flex flex-col gap-8">
            <div>
                <p className="text-sm text-tertiary">Wallet › Punch cards</p>
                <div className="mt-3 flex flex-wrap gap-2">
                    <Chip active onClick={() => {}}>
                        {PASS.name}
                    </Chip>
                    <Chip active={false} onClick={() => {}}>
                        {SIM_CARD.name}
                    </Chip>
                    <Chip active={false} onClick={() => {}}>
                        {GOLF_RANGE.name}
                    </Chip>
                </div>
            </div>

            <PunchCardSummary card={PASS} />

            <Panel title="Use at the register">
                <div className="py-5">
                    <RegisterCode
                        cardName={PASS.name}
                        cardNo={PASS.number}
                        caption="Bays and clinics are punched when you book online. Show this at the host stand to check in."
                    />
                </div>
            </Panel>

            <Panel title="Punch history">
                <PunchLedger entries={PASS.history} />
            </Panel>
        </div>
    </ProfileShell>
);
