/**
 * Punch cards in MCG Prototype 3: the Dec 2 "Redeem punch cards at checkout" scenario,
 * shared with Crane (same cards, numbers and rules). The rules and the screens live in
 * `src/stories/reviews/dec-02-2026-punch-redeem.tsx`; this file only adds what the
 * prototype needs on top: a starting history for each card, the session's changes
 * applied to it, and the cart lines a card can pay for.
 */
import { type CardLine, GOLF_RANGE, type Item, type PunchCardData, SIM_CARD } from "@/stories/reviews/dec-02-2026-punch-redeem";
import { FLOGOLF_CLUB, cancelWindowHours } from "@/stories/explorations/tenfore-chrome";
import type { PunchEntry } from "@/stories/reviews/nov-30-2026-punch-checkout";
import { type CartLine, type PunchEvent, newId, useSession } from "../session";

/** The two scenario cards, in the order checkout tries them. */
export const SCENARIO_CARDS: PunchCardData[] = [SIM_CARD, GOLF_RANGE];

/** Where the bays are. The scenario's venue, kept as is so it matches Crane. */
export const BAY_VENUE = "FloGolf Lounge";

/** The venue's cancellation window in hours, a course setting (24 when unset). Copy reads it from here. */
export const BAY_CANCEL_WINDOW_HOURS = cancelWindowHours(FLOGOLF_CLUB);

/** Each card's history before this session, newest first. Balances match the cards' `used`. */
const STARTING_HISTORY: Record<string, PunchEntry[]> = {
    sim: [
        { date: "Nov 22", what: "Bay 2 · 60 min", where: "Sun, Nov 22 · 7:00 PM", change: -1, kind: "used", balance: 3, total: 5 },
        { date: "Nov 15", what: "Bay 1 · 60 min", where: "Sun, Nov 15 · 6:00 PM", change: -1, kind: "used", balance: 4, total: 5 },
        {
            date: "Nov 1",
            what: "Simulator Membership · $180.00",
            where: "Online order",
            ref: "#MCG-2026-410233",
            change: 5,
            kind: "bought",
            balance: 5,
            total: 5,
        },
    ],
    "golf-range": [
        { date: "Nov 20", what: "Bay 4 · 60 min", where: "Fri, Nov 20 · 5:00 PM", change: -1, kind: "used", balance: 4, total: 5 },
        { date: "Nov 18", what: "2× Large Range Bucket", where: "Pro Shop counter", change: -2, kind: "used", balance: 8, total: 10 },
        { date: "Nov 14", what: "Short Game Clinic · Sat, Nov 14", where: "Online sign-up", change: -1, kind: "used", balance: 1, total: 2 },
        {
            date: "Nov 1",
            what: "Golf & Range Card · $260.00",
            where: "Online order",
            ref: "#MCG-2026-410232",
            change: 17,
            kind: "bought",
            balance: 17,
            total: 17,
        },
    ],
};

/** "Dec 8" for today. */
export const todayLabel = () => new Date().toLocaleDateString("en-US", { month: "short", day: "numeric" });

const lineOf = (cardId: string, lineId: string) => SCENARIO_CARDS.find((c) => c.id === cardId)?.lines.find((l) => l.id === lineId);

/** The cards with this session's punches applied, and each card's history. */
export const livePunchCards = (events: PunchEvent[]) => {
    const cards: PunchCardData[] = SCENARIO_CARDS.map((card) => ({
        ...card,
        lines: card.lines.map((line) => ({
            ...line,
            used: line.used - events.filter((e) => e.cardId === card.id && e.lineId === line.id).reduce((n, e) => n + e.change, 0),
        })),
    }));

    // Walk the events oldest first so every row shows the line's balance after it.
    const left = new Map(SCENARIO_CARDS.flatMap((c) => c.lines.map((l) => [l.id, l.total - l.used] as const)));
    const added: Record<string, PunchEntry[]> = {};
    for (const e of [...events].reverse()) {
        const line = lineOf(e.cardId, e.lineId);
        if (!line) continue;
        const balance = (left.get(line.id) ?? 0) + e.change;
        left.set(line.id, balance);
        (added[e.cardId] ??= []).unshift({
            date: e.date,
            what: e.what,
            where: e.where,
            ref: e.ref,
            change: e.change,
            kind: e.kind,
            balance,
            total: line.total,
        });
    }
    const history = Object.fromEntries(SCENARIO_CARDS.map((c) => [c.id, [...(added[c.id] ?? []), ...STARTING_HISTORY[c.id]]]));
    return { cards, history };
};

/** The session's punch cards. Signed out, there are none, so everything shows its price. */
export const usePunchCards = () => {
    const session = useSession();
    const live = livePunchCards(session.punchEvents);
    return session.user ? live : { cards: [] as PunchCardData[], history: live.history };
};

/** A cart line as the punch rules see it. Lines no card knows about are plain products. */
export const itemOf = (line: CartLine): Item => ({
    id: line.id,
    kind: line.punch?.kind ?? "product",
    productId: line.punch?.productId ?? `mcg:${line.id}`,
    title: line.name,
    detail: line.detail ?? "",
    price: line.unitPrice,
    qty: line.qty,
    minutes: line.punch?.minutes,
});

/** The scenario items a card line can add to the cart from the wallet. */
export const SCENARIO_CART_LINES: Record<string, Omit<CartLine, "qty"> & { qty: number }> = {
    "gr-bucket": {
        id: "punch-range-bucket-large",
        kind: "product",
        name: "Large Range Bucket",
        detail: "100–110 balls · Pick up at the Pro Shop",
        unitPrice: 14,
        qty: 2,
        href: "/account/wallet",
        punch: { productId: "range-bucket-large", kind: "product" },
    },
    "gr-clinic": {
        id: "punch-clinic-short-game",
        kind: "clinic",
        name: "Short Game Clinic",
        detail: "Mon, Dec 14 · 10:00 AM · with Sam Rivera",
        unitPrice: 45,
        qty: 1,
        href: "/account/wallet",
        punch: { productId: "clinic-short-game", kind: "clinic" },
    },
};

/** One "used" or "held" event per card line a checkout or booking spent punches on. */
export const spendEvents = (
    rows: { item: Item; card?: PunchCardData; line?: CardLine; units: number; punches: number }[],
    meta: { what?: (row: { item: Item; units: number }) => string; where: string; ref?: string; kind: "used" | "held"; bookingId?: string },
): PunchEvent[] =>
    rows
        .filter((r) => r.card && r.line && r.punches > 0)
        .map((r) => ({
            id: newId("punch"),
            cardId: r.card!.id,
            lineId: r.line!.id,
            change: -r.punches,
            kind: meta.kind,
            date: todayLabel(),
            what: meta.what ? meta.what(r) : `${r.units > 1 ? `${r.units}× ` : ""}${r.item.title}`,
            where: meta.where,
            ref: meta.ref,
            bookingId: meta.bookingId,
        }));
