"use client";

/**
 * Simulator bays in MCG Prototype 3, from the Dec 2 punch redeem review: search, review,
 * booked and cancelled. The same paths as Crane's prototype (`/activities`, then book).
 *
 *   /activities                                → pick a time (punch-covered times show $0)
 *   /activities/book/?bay=3&start=6:00 PM&min=90 → Pay with, then reserve
 *   /activities/booked/?id=…                   → punches held, cancel
 *   /activities/cancelled/?id=…                → punches returned
 *
 * Query strings are read after mount, like the account hub, so the static export needs
 * no Suspense boundary.
 */
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/base/buttons/button";
import { ActivityBookingBody, ActivitySearchBody, PunchCardChange, timeRange } from "@/stories/reviews/dec-02-2026-punch-redeem";
import { DoneCard, RegisterCode, money, punches } from "@/stories/reviews/nov-30-2026-punch-checkout";
import { McgPage, McgShell } from "../mcg-chrome";
import { type ActivityItem, newId, useSession } from "../session";
import { BAY_CANCEL_WINDOW_HOURS, BAY_VENUE, spendEvents, todayLabel, usePunchCards } from "./punch-cards";

const useQuery = () => {
    const [query, setQuery] = useState<URLSearchParams | null>(null);
    useEffect(() => setQuery(new URLSearchParams(window.location.search)), []);
    return query;
};

const BOOKING_DATE = "Sun, Dec 13";

/** Days from today to the booking, for the cancel note. */
const daysAhead = () => Math.round((new Date(2026, 11, 13).getTime() - new Date().setHours(0, 0, 0, 0)) / 86_400_000);

/* ------------------------------------------------------------------ */
/* /activities                                                         */
/* ------------------------------------------------------------------ */

export const ActivitiesScreen = () => {
    const router = useRouter();
    const { cards } = usePunchCards();
    return (
        <McgShell>
            <McgPage width="6xl">
                <ActivitySearchBody
                    cards={cards}
                    venue={BAY_VENUE}
                    onPick={(pick) => router.push(`/activities/book/?bay=${pick.bay}&start=${encodeURIComponent(pick.start)}&min=${pick.minutes}`)}
                />
            </McgPage>
        </McgShell>
    );
};

/* ------------------------------------------------------------------ */
/* /activities/book                                                    */
/* ------------------------------------------------------------------ */

export const ActivityBookScreen = () => {
    const router = useRouter();
    const session = useSession();
    const { cards } = usePunchCards();
    const query = useQuery();
    if (!query) return <McgShell>{null}</McgShell>;

    const bay = Number(query.get("bay") ?? 3);
    const start = query.get("start") ?? "6:00 PM";
    const minutes = query.get("min") === "60" ? 60 : 90;

    return (
        <McgShell>
            <McgPage width="6xl">
                <ActivityBookingBody
                    key={`${bay}-${start}-${minutes}-${cards.length}`}
                    bay={bay}
                    start={start}
                    minutes={minutes}
                    cards={cards}
                    venue={BAY_VENUE}
                    onReserve={(row, due) => {
                        if (!session.user) {
                            router.push("/signin");
                            return;
                        }
                        const id = newId("bay");
                        const length = minutes === 60 ? "1 hour" : "1.5 hours";
                        const booking: ActivityItem = {
                            id,
                            kind: "bay",
                            title: `Bay ${bay} · ${length}`,
                            detail: row.punches > 0 ? `${BAY_VENUE} · ${punches(row.punches)} held` : `${BAY_VENUE} · 4 players`,
                            isoDate: "2026-12-13",
                            dateLabel: BOOKING_DATE,
                            timeLabel: timeRange(start, minutes),
                            amount: due,
                            status: "Upcoming",
                            href: `/activities/booked/?id=${id}`,
                        };
                        session.addActivity(booking);
                        session.addPunchEvents(
                            spendEvents([row], {
                                kind: "held",
                                what: () => `Bay ${bay} · ${minutes} min`,
                                where: `${BOOKING_DATE} · ${start}`,
                                bookingId: id,
                            }),
                        );
                        router.push(`/activities/booked/?id=${id}`);
                    }}
                />
            </McgPage>
        </McgShell>
    );
};

/* ------------------------------------------------------------------ */
/* Booked and cancelled                                                */
/* ------------------------------------------------------------------ */

/** The booking, its punch events, and the card line they're on. */
const useBooking = () => {
    const session = useSession();
    const { cards, history } = usePunchCards();
    const query = useQuery();
    const id = query?.get("id");
    const booking = session.activity.find((a) => a.id === id);
    const events = session.punchEvents.filter((e) => e.bookingId === id);
    const held = events.find((e) => e.kind === "held");
    const card = held && cards.find((c) => c.id === held.cardId);
    const line = card?.lines.find((l) => l.id === held!.lineId);
    // The card's history rows for this booking: the held row, plus the returned row after a cancel.
    const rows = card ? history[card.id].filter((h) => events.some((e) => e.what === h.what && e.change === h.change && e.date === h.date)) : [];
    return { ready: session.ready && !!query, booking, held, card, line, rows };
};

const NotFound = () => (
    <McgShell>
        <McgPage width="3xl">
            <div className="flex flex-col items-center gap-3 rounded-2xl bg-primary px-6 py-16 text-center ring-1 ring-secondary ring-inset">
                <h1 className="text-xl font-semibold text-primary">We couldn't find that booking</h1>
                <p className="max-w-md text-sm text-tertiary">It may have been made in another browser. Book a bay to try the flow again.</p>
                <Button href="/activities" size="md" className="mt-2">
                    Book a bay
                </Button>
            </div>
        </McgPage>
    </McgShell>
);

export const ActivityBookedScreen = () => {
    const router = useRouter();
    const session = useSession();
    const { ready, booking, held, card, line, rows } = useBooking();
    if (!ready) return <McgShell>{null}</McgShell>;
    if (!booking) return <NotFound />;
    const isCancelled = booking.status === "Cancelled";

    const cancel = () => {
        if (held) {
            session.addPunchEvents([
                {
                    ...held,
                    id: newId("punch"),
                    change: -held.change,
                    kind: "returned",
                    date: todayLabel(),
                    what: held.what.replace(/ · \d+ min$/, " · Cancelled"),
                },
            ]);
        }
        session.updateActivity(booking.id, { status: "Cancelled", href: `/activities/cancelled/?id=${booking.id}` });
        router.push(`/activities/cancelled/?id=${booking.id}`);
    };

    return (
        <McgShell>
            <DoneCard
                title={isCancelled ? "This booking is cancelled" : "Your bay is booked"}
                lines={[
                    `${booking.title.split(" · ")[0]} · ${booking.dateLabel} · ${booking.timeLabel}`,
                    held && card
                        ? `${punches(-held.change)} held on your ${card.name}. ${-held.change === 1 ? "It's" : "They're"} used when you check in.`
                        : `Paid ${money(booking.amount ?? 0)} by card.`,
                ]}
            >
                {held && card && line && <PunchCardChange name={card.name} line={line} entries={rows} held={isCancelled ? 0 : -held.change} />}
                {held && card && !isCancelled && (
                    <div className="mt-4 text-left">
                        <RegisterCode cardName={card.name} cardNo={card.number} caption={`Show this at ${BAY_VENUE} when you check in.`} />
                    </div>
                )}
                {!isCancelled && held && (
                    <p className="mt-6 text-sm text-tertiary">
                        Cancel at least {BAY_CANCEL_WINDOW_HOURS} hours ahead and {-held.change === 1 ? "your punch comes" : "your punches come"} back.
                    </p>
                )}
                <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
                    <Button href="/account/activity" color="secondary" size="lg">
                        View activity
                    </Button>
                    {!isCancelled && (
                        <Button color="secondary-destructive" size="lg" onClick={cancel}>
                            Cancel booking
                        </Button>
                    )}
                </div>
            </DoneCard>
        </McgShell>
    );
};

export const ActivityCancelledScreen = () => {
    const { ready, booking, held, card, line, rows } = useBooking();
    if (!ready) return <McgShell>{null}</McgShell>;
    if (!booking) return <NotFound />;
    const n = held ? -held.change : 0;
    const days = daysAhead();

    return (
        <McgShell>
            <DoneCard
                title="Your booking is cancelled"
                lines={[
                    `${booking.title.split(" · ")[0]} · ${booking.dateLabel} · ${booking.timeLabel}`,
                    held && card
                        ? `You cancelled ${days > 1 ? `${days} days ahead` : `before the course's ${BAY_CANCEL_WINDOW_HOURS}-hour window`}, so your ${punches(n)} ${n === 1 ? "is" : "are"} back on your ${card.name}.`
                        : `You paid ${money(booking.amount ?? 0)} by card for this booking.`,
                ]}
            >
                {held && card && line && <PunchCardChange name={card.name} line={line} entries={rows} />}
                {held && <p className="mt-6 text-sm text-tertiary">Nothing was charged for this booking, so there's no refund to your card.</p>}
                <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
                    <Button href="/activities" color="primary" size="lg">
                        Book another bay
                    </Button>
                    <Button href="/account/wallet" color="secondary" size="lg">
                        See your punch cards
                    </Button>
                </div>
            </DoneCard>
        </McgShell>
    );
};
