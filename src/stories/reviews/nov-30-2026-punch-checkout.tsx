import { type ReactNode, useState } from "react";
import {
    ArrowLeft,
    Calendar,
    Check,
    CheckCircle,
    Clock,
    Copy01,
    CreditCard01,
    Flag01,
    InfoCircle,
    MarkerPin01,
    Monitor01,
    Receipt,
    ShoppingBag03,
    Ticket02,
    Users01,
} from "@untitledui/icons";
import { Badge } from "@/components/base/badges/badges";
import { Button } from "@/components/base/buttons/button";
import { Checkbox } from "@/components/base/checkbox/checkbox";
import { RadioButtonBase } from "@/components/base/radio-buttons/radio-buttons";
import { course, rates } from "@/components/booking/sagamore-data";
import { FeaturedIcon } from "@/components/foundations/featured-icon/featured-icon";
import { SagamoreLogo } from "@/components/foundations/sagamore/sagamore-logo";
import { UpcBarcode, toUpc } from "@/components/gift-cards/upc-barcode";
import { cx } from "@/utils/cx";
import { CartHeader, INITIAL_LINES, priceOf } from "../explorations/cart-shared";
import { FLOGOLF_CLUB, SiteFooter, clubBrandStyle } from "../explorations/tenfore-chrome";
import { ProfileShell } from "../profile/profile-shell";
import { Panel } from "../profile/profile-ui";

/**
 * Nov 30 – Checkout Punchcards: how a punch card shows up when it's used on Fox.
 *
 * 1. Shop checkout: a punch covers a product, its line goes to $0, and the golfer pays the
 *    rest, or completes a $0 order without a card.
 * 2. Tee time: the golfer is told they have a punch card, but nothing is punched at
 *    booking. The pro shop punches the round at check-in.
 * 3. Simulator bay: one punch is used when the bay is reserved (one punch = one
 *    reservation), so a member can't hold more bookings than they have punches.
 */

export const BUYER = { name: "Morgan Hale", first: "Morgan", email: "morgan.hale@example.com" };
export const money = (n: number) => `$${n.toFixed(2)}`;
export const punches = (n: number) => `${n} ${n === 1 ? "punch" : "punches"}`;

/* ------------------------------------------------------------------ */
/* Shared bits                                                         */
/* ------------------------------------------------------------------ */

/** The wallet's punch card tile: orange ticket icon. */
export const PunchIcon = ({ size = "md" }: { size?: "sm" | "md" }) => (
    <span className={cx("flex shrink-0 items-center justify-center rounded-lg bg-utility-orange-50", size === "sm" ? "size-9" : "size-11")}>
        <Ticket02 className={cx("text-utility-orange-700", size === "sm" ? "size-4" : "size-5")} aria-hidden="true" />
    </span>
);

/** "6 of 10 left" with the wallet's progress bar. */
export const PunchCount = ({ left, total }: { left: number; total: number }) => (
    <div className="flex flex-col gap-1.5">
        <span className="text-sm text-tertiary tabular-nums">
            {left} of {total} left
        </span>
        <div className="h-1.5 w-32 overflow-hidden rounded-full bg-quaternary">
            <div className="h-full rounded-full bg-brand-solid" style={{ width: `${(left / total) * 100}%` }} />
        </div>
    </div>
);

export const Row = ({ label, value, tone, strong }: { label: ReactNode; value: string; tone?: "credit"; strong?: boolean }) => (
    <div className={cx("flex justify-between gap-4", strong && "mt-1 items-baseline border-t border-secondary pt-3")}>
        <span className={strong ? "text-lg font-semibold text-primary" : "text-secondary"}>{label}</span>
        <span
            className={cx(
                "tabular-nums",
                strong ? "text-lg font-semibold text-primary" : "font-medium",
                tone === "credit" ? "text-success-primary" : !strong && "text-primary",
            )}
        >
            {strong && <span className="mr-1 text-xs font-medium text-tertiary">USD</span>}
            {value}
        </span>
    </div>
);

export const Card = ({ children, className }: { children: ReactNode; className?: string }) => (
    <section className={cx("rounded-2xl bg-primary ring-1 ring-secondary ring-inset", className)}>{children}</section>
);

const SavedCard = ({ selected = true }: { selected?: boolean }) => (
    <div className={cx("flex items-start gap-3 rounded-xl px-4 py-3", selected && "bg-secondary")}>
        <span className="mt-0.5">
            <RadioButtonBase size="md" isSelected={selected} />
        </span>
        <div className="min-w-0 flex-1">
            <span className="flex items-center gap-2">
                <span className="text-sm font-semibold text-primary">American Express ···· 3005</span>
                <img src="card-images/Amex.svg" alt="" className="h-5 w-auto" />
            </span>
            <p className="text-sm text-tertiary">{BUYER.name}, 118 Fairway Dr, Brookline MA 02445, US</p>
        </div>
    </div>
);

/** Centered done card shared by the three flows. */
export const DoneCard = ({ title, lines, children }: { title: string; lines: ReactNode[]; children?: ReactNode }) => (
    <main className="flex-1 px-6 pt-10 pb-20">
        <div className="mx-auto max-w-xl rounded-2xl bg-primary px-7 py-8 text-center shadow-sm ring-1 ring-secondary ring-inset">
            <div className="flex justify-center">
                <FeaturedIcon icon={CheckCircle} size="lg" color="success" theme="light" />
            </div>
            <h1 className="mt-4 text-2xl font-semibold text-primary">{title}</h1>
            <div className="mt-2 flex flex-col gap-1 text-md text-tertiary">
                {lines.map((l, i) => (
                    <p key={i}>{l}</p>
                ))}
            </div>
            {children}
        </div>
    </main>
);

/* ------------------------------------------------------------------ */
/* Register code + punch history (receipts and profile)                */
/* ------------------------------------------------------------------ */

/**
 * A card's register code, the same on Fox and Crane: "49" + the card number padded to 9
 * digits + the UPC-A check digit. 12 digits, shown in fours, and as a UPC-A barcode.
 */
export const registerCode = (cardNo: string) => toUpc(`49${cardNo.replace(/\D/g, "").padStart(9, "0")}`);
export const inFours = (code: string) => code.match(/.{1,4}/g)!.join(" ");

/**
 * What the golfer shows at the register: a UPC-A barcode and the same 12 digits to key in
 * (barcode only, no QR, Dec 1). Fixed per card (decided Nov 30), so it works printed or as
 * a screenshot. Stacked and centered, never side by side (Justin, Dec 8, same as Crane):
 * the barcode, a divider, "<card> code", the digits in fours, a one-line caption, Copy.
 */
export const RegisterCode = ({ cardName, cardNo, caption }: { cardName: string; cardNo: string; caption: string }) => {
    const code = registerCode(cardNo);
    const [copied, setCopied] = useState(false);
    return (
        <div className="flex flex-col items-center rounded-xl bg-primary px-5 pt-5 pb-4 text-center ring-1 ring-secondary ring-inset">
            <div className="rounded-lg bg-white px-4 py-3 ring-1 ring-secondary ring-inset">
                <UpcBarcode value={code} className="h-16 w-[220px] max-w-full" />
            </div>
            <div className="mt-4 flex w-full flex-col items-center border-t border-secondary pt-4">
                <p className="text-xs font-semibold tracking-wide text-quaternary uppercase">{cardName} code</p>
                <p className="mt-1 font-mono text-display-xs font-semibold tracking-wider whitespace-nowrap text-primary tabular-nums">{inFours(code)}</p>
                <p className="mt-1 text-sm text-tertiary">{caption}</p>
                <Button
                    size="sm"
                    color="secondary"
                    iconLeading={copied ? Check : Copy01}
                    className="mt-3"
                    aria-label={copied ? "Code copied" : `Copy code ${inFours(code)}`}
                    onClick={() => {
                        void navigator.clipboard?.writeText(code).catch(() => {});
                        setCopied(true);
                        window.setTimeout(() => setCopied(false), 1600);
                    }}
                >
                    {copied ? "Copied" : "Copy"}
                </Button>
            </div>
        </div>
    );
};

/**
 * Punch dots (Nov 30 restyle, shared with Crane): used = solid brand circle with a white
 * check, held = brand ring (an upcoming booking has it), left = white circle with a grey outline
 * (Dec 1: was a flat grey fill, too faint).
 */
export const PunchDots = ({ total, used, held = 0 }: { total: number; used: number; held?: number }) => {
    const left = total - used - held;
    return (
        <div className="flex flex-col gap-3">
            <div className="flex flex-wrap gap-2.5">
                {Array.from({ length: total }).map((_, i) => {
                    const state = i < used ? "used" : i < used + held ? "held" : "left";
                    return (
                        <span
                            key={i}
                            title={state}
                            className={cx(
                                "flex size-10 items-center justify-center rounded-full",
                                state === "used" && "bg-brand-solid text-white",
                                state === "held" && "bg-primary ring-2 ring-brand ring-inset",
                                state === "left" && "bg-primary ring-2 ring-fg-quaternary ring-inset",
                            )}
                        >
                            {state === "used" && (
                                <svg viewBox="0 0 20 20" className="size-5" aria-hidden="true">
                                    <path
                                        d="M5 10.5l3 3 7-7"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2.5"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    />
                                </svg>
                            )}
                        </span>
                    );
                })}
            </div>
            <p className="text-sm text-tertiary tabular-nums">
                {used} used{held > 0 && <> · {held} held</>} · {left} left
            </p>
        </div>
    );
};

export interface PunchEntry {
    date: string;
    what: string;
    where: string;
    /** −1 for a punch used or held, +1 for one returned, +10 for a card bought. */
    change: number;
    kind?: "used" | "held" | "returned" | "bought";
    /** Punches left after this entry. */
    balance: number;
    total: number;
    ref?: string;
}

/** Punch card transactions, newest first. */
export const PunchLedger = ({ entries }: { entries: PunchEntry[] }) => (
    <div className="divide-y divide-secondary">
        {entries.map((e, i) => (
            <div key={i} className="flex items-center gap-4 py-4">
                <span className="w-16 shrink-0 text-sm text-tertiary">{e.date}</span>
                <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-primary">{e.what}</p>
                    <p className="truncate text-xs text-tertiary">
                        {e.where}
                        {e.ref && <> · {e.ref}</>}
                    </p>
                </div>
                <span
                    className={cx(
                        "shrink-0 text-right text-sm font-semibold whitespace-nowrap tabular-nums",
                        e.change > 0 ? "text-success-primary" : "text-primary",
                    )}
                >
                    {e.change > 0 ? `+${e.change}` : e.change} {Math.abs(e.change) === 1 ? "punch" : "punches"}
                    {(e.kind === "held" || e.kind === "returned") && (
                        <span className="block text-xs font-medium text-tertiary">{e.kind === "held" ? "Held" : "Returned"}</span>
                    )}
                </span>
                <span className="w-24 shrink-0 text-right text-sm whitespace-nowrap text-tertiary tabular-nums">
                    {e.balance} of {e.total} left
                </span>
            </div>
        ))}
    </div>
);

/* ------------------------------------------------------------------ */
/* 1 · Shop checkout                                                   */
/* ------------------------------------------------------------------ */

export interface ShopLine {
    id: string;
    name: string;
    variant?: string;
    price: number;
    qty: number;
    image?: string;
    /** Covered by the golfer's punch card. */
    punchable?: boolean;
}

export const BUCKET: ShopLine = { id: "bucket", name: "Range Balls — Large Bucket", variant: "Range", price: 12, qty: 1, punchable: true };
const DOZEN = INITIAL_LINES[2].product;
export const BALLS: ShopLine = { id: "balls", name: DOZEN.title, variant: "Dozen", price: priceOf(DOZEN), qty: 1, image: DOZEN.src };

export interface ShopPunchCheckoutProps {
    lines: ShopLine[];
    punchCard?: { name: string; left: number; total: number };
    /** Start with the punch applied (it is, by default, when the card covers an item). */
    defaultUsePunch?: boolean;
    initialDone?: boolean;
}

const TAX = 0.0625;

export const ShopPunchCheckout = ({
    lines,
    punchCard = { name: "Range Balls — Large Bucket", left: 6, total: 10 },
    defaultUsePunch = true,
    initialDone = false,
}: ShopPunchCheckoutProps) => {
    const [usePunch, setUsePunch] = useState(defaultUsePunch);
    const [done, setDone] = useState(initialDone);

    // Punches go on eligible units, one each, up to what's left on the card.
    const eligibleUnits = lines.filter((l) => l.punchable).reduce((n, l) => n + l.qty, 0);
    const punchesUsed = usePunch ? Math.min(eligibleUnits, punchCard.left) : 0;
    const punchedValue = (() => {
        let left = punchesUsed;
        return lines.reduce((sum, l) => {
            if (!l.punchable || left <= 0) return sum;
            const units = Math.min(l.qty, left);
            left -= units;
            return sum + units * l.price;
        }, 0);
    })();
    const subtotal = lines.reduce((s, l) => s + l.price * l.qty, 0);
    const taxes = (subtotal - punchedValue) * TAX;
    const total = subtotal - punchedValue + taxes;
    const isFree = total < 0.005;
    const count = lines.reduce((n, l) => n + l.qty, 0);
    const leftAfter = punchCard.left - punchesUsed;

    if (done) {
        return (
            <div className="flex min-h-dvh flex-col bg-secondary">
                <CartHeader />
                <DoneCard
                    title={`Thank you, ${BUYER.first}!`}
                    lines={[
                        isFree ? "Your order is complete. Nothing was charged." : `${money(total)} charged to American Express ···· 3005.`,
                        punchesUsed > 0 ? `${punches(punchesUsed)} used on ${punchCard.name}.` : "No punches used.",
                    ]}
                >
                    {punchesUsed > 0 && (
                        <div className="mt-6 flex flex-col gap-4 rounded-xl bg-secondary p-5 text-left">
                            <div className="flex items-center justify-between gap-3">
                                <span className="flex items-center gap-3">
                                    <PunchIcon size="sm" />
                                    <span className="text-sm font-semibold text-primary">{punchCard.name}</span>
                                </span>
                                <span className="text-sm text-tertiary tabular-nums">
                                    {leftAfter} of {punchCard.total} left
                                </span>
                            </div>
                            <PunchDots total={punchCard.total} used={punchCard.total - leftAfter} />
                            <div className="rounded-xl bg-primary px-4 ring-1 ring-secondary ring-inset">
                                <PunchLedger
                                    entries={[
                                        {
                                            date: "Nov 30",
                                            what: punchCard.name,
                                            where: "Online order",
                                            ref: "#SG-100533",
                                            change: -punchesUsed,
                                            balance: leftAfter,
                                            total: punchCard.total,
                                        },
                                    ]}
                                />
                            </div>
                        </div>
                    )}
                    <div className="mt-6 text-left">
                        <RegisterCode
                            cardName={punchCard.name}
                            cardNo="4821"
                            caption={`Show this at the ${course.shortName} counter to collect your order (#SG-100533).`}
                        />
                    </div>
                    <Button color="link-color" size="md" iconLeading={Receipt} className="mt-5">
                        View punch history in your wallet
                    </Button>
                </DoneCard>
                <SiteFooter />
            </div>
        );
    }

    return (
        <div className="flex min-h-dvh flex-col bg-secondary">
            <CartHeader />
            <main className="mx-auto w-full max-w-[1080px] flex-1 px-6 pt-10 pb-20">
                <div className="grid grid-cols-1 gap-10 lg:grid-cols-2">
                    {/* Left */}
                    <div className="flex flex-col gap-4">
                        <span className="text-sm text-secondary">{BUYER.email}</span>

                        <Card className="flex flex-col divide-y divide-secondary">
                            {/* Pickup */}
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

                            {/* Punch cards — new */}
                            {eligibleUnits > 0 && (
                                <div className="flex flex-col gap-3 px-5 py-4">
                                    <span className="text-sm text-tertiary">Punch card</span>
                                    <div
                                        className={cx(
                                            "flex flex-col gap-3 rounded-xl px-4 py-3.5 ring-inset",
                                            usePunch ? "bg-brand-primary ring-1 ring-brand" : "bg-secondary",
                                        )}
                                    >
                                        <div className="flex items-start gap-3">
                                            <PunchIcon />
                                            <div className="min-w-0 flex-1">
                                                <p className="text-sm font-semibold text-primary">{punchCard.name}</p>
                                                <PunchCount left={punchCard.left} total={punchCard.total} />
                                            </div>
                                        </div>
                                        <Checkbox
                                            isSelected={usePunch}
                                            onChange={setUsePunch}
                                            isDisabled={punchCard.left === 0}
                                            label={
                                                punchCard.left === 0
                                                    ? "No punches left"
                                                    : `Use ${punches(Math.min(eligibleUnits, punchCard.left))} on this order`
                                            }
                                            hint={
                                                punchCard.left === 0
                                                    ? "Buy a new punch card in your wallet."
                                                    : eligibleUnits > punchCard.left
                                                      ? `You have ${punches(punchCard.left)} left, so ${eligibleUnits - punchCard.left} ${eligibleUnits - punchCard.left === 1 ? "bucket is" : "buckets are"} paid by card.`
                                                      : usePunch
                                                        ? `Covers ${eligibleUnits} ${eligibleUnits === 1 ? "bucket" : "buckets"}. ${punchCard.left - eligibleUnits} left after this order.`
                                                        : `You're paying for ${eligibleUnits === 1 ? "it" : "them"} instead. All ${punchCard.left} punches stay on your card.`
                                            }
                                        />
                                    </div>
                                </div>
                            )}

                            {/* Payment */}
                            <div className="flex flex-col gap-1 px-5 py-4">
                                <span className="mb-2 text-sm text-tertiary">Payment</span>
                                {isFree ? (
                                    <div className="flex items-start gap-3 rounded-xl bg-success-primary px-4 py-3.5">
                                        <CheckCircle className="mt-0.5 size-5 shrink-0 text-fg-success-primary" aria-hidden="true" />
                                        <div>
                                            <p className="text-sm font-semibold text-primary">Nothing to pay</p>
                                            <p className="text-sm text-tertiary">Your punch card covers this order. No card is needed.</p>
                                        </div>
                                    </div>
                                ) : (
                                    <>
                                        <SavedCard />
                                        <p className="px-1 pt-2 text-xs text-tertiary">
                                            {punchesUsed > 0
                                                ? `Charged only for what the punch card doesn't cover: ${money(total)}.`
                                                : `You'll be charged ${money(total)}.`}
                                        </p>
                                    </>
                                )}
                            </div>
                        </Card>

                        <Button color="primary" size="lg" iconLeading={isFree ? CheckCircle : undefined} className="w-full" onClick={() => setDone(true)}>
                            {isFree ? "Complete order" : `Pay ${money(total)}`}
                        </Button>
                    </div>

                    {/* Right — order summary */}
                    <aside className="flex flex-col gap-5 lg:border-l lg:border-secondary lg:pl-10">
                        <div className="flex flex-col gap-4">
                            {(() => {
                                let left = punchesUsed;
                                return lines.map((l) => {
                                    const punched = l.punchable ? Math.min(l.qty, Math.max(left, 0)) : 0;
                                    left -= punched;
                                    const paidUnits = l.qty - punched;
                                    return (
                                        <div key={l.id} className="flex items-center gap-3">
                                            <div className="relative size-14 shrink-0">
                                                {l.image ? (
                                                    <div className="size-full overflow-hidden rounded-lg bg-secondary ring-1 ring-secondary ring-inset">
                                                        <img src={l.image} alt="" className="size-full object-contain p-1.5" />
                                                    </div>
                                                ) : (
                                                    <span className="flex size-full items-center justify-center rounded-lg bg-utility-orange-50 ring-1 ring-secondary ring-inset">
                                                        <Flag01 className="size-6 text-utility-orange-700" aria-hidden="true" />
                                                    </span>
                                                )}
                                                {l.qty > 1 && (
                                                    <span className="absolute -top-2 -right-2 flex size-5 items-center justify-center rounded-full bg-primary-solid text-[10px] font-semibold text-white tabular-nums">
                                                        {l.qty}
                                                    </span>
                                                )}
                                            </div>
                                            <div className="min-w-0 flex-1">
                                                <p className="truncate text-sm font-medium text-primary">{l.name}</p>
                                                <div className="mt-1 flex flex-wrap items-center gap-1.5">
                                                    {l.variant && <span className="text-xs text-tertiary">{l.variant}</span>}
                                                    {punched > 0 && (
                                                        <Badge type="pill-color" color="success" size="sm">
                                                            {punches(punched)} used
                                                        </Badge>
                                                    )}
                                                    {punched > 0 && paidUnits > 0 && <span className="text-xs text-tertiary">· {paidUnits} paid</span>}
                                                </div>
                                            </div>
                                            <div className="flex shrink-0 flex-col items-end">
                                                {punched > 0 && (
                                                    <span className="text-xs text-tertiary tabular-nums line-through">{money(l.price * l.qty)}</span>
                                                )}
                                                <span className="text-sm font-semibold text-primary tabular-nums">{money(l.price * paidUnits)}</span>
                                            </div>
                                        </div>
                                    );
                                });
                            })()}
                        </div>

                        <div className="flex flex-col gap-2.5 border-t border-secondary pt-5 text-sm">
                            <Row label={`Subtotal · ${count} ${count === 1 ? "item" : "items"}`} value={money(subtotal)} />
                            {punchesUsed > 0 && (
                                <Row
                                    label={
                                        <span className="flex items-center gap-1.5">
                                            <Ticket02 className="size-4 text-fg-success-secondary" aria-hidden="true" /> Punch card · {punches(punchesUsed)}
                                        </span>
                                    }
                                    value={`−${money(punchedValue)}`}
                                    tone="credit"
                                />
                            )}
                            <Row label="Pickup" value="Free" />
                            <Row label="Estimated taxes" value={money(taxes)} />
                            <Row label="Total" value={money(total)} strong />
                        </div>
                    </aside>
                </div>
            </main>
            <SiteFooter />
        </div>
    );
};

/* ------------------------------------------------------------------ */
/* 2 · Tee time: punch at check-in                                     */
/* ------------------------------------------------------------------ */

const SagamoreHeader = () => (
    <header className="relative flex flex-col items-center gap-2 bg-primary-solid px-6 py-6 text-center">
        <span className="absolute top-1/2 left-6 flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white ring-1 ring-white/20">
            <ArrowLeft className="size-5" aria-hidden="true" />
        </span>
        <SagamoreLogo className="h-12 w-auto" />
        <span className="text-base font-semibold text-white">{course.name}</span>
    </header>
);

export const Fact = ({ label, value }: { label: string; value: string }) => (
    <div className="flex flex-1 flex-col gap-1 px-5 py-4">
        <span className="text-xs font-semibold tracking-wide text-quaternary uppercase">{label}</span>
        <span className="text-sm text-secondary">{value}</span>
    </div>
);

export const Detail = ({ icon: Icon, children }: { icon: typeof Calendar; children: string }) => (
    <span className="flex items-center gap-1.5 text-xs text-secondary">
        <Icon className="size-3.5 shrink-0 text-fg-quaternary" aria-hidden="true" />
        {children}
    </span>
);

export interface TeeTimePunchProps {
    punchCard?: { name: string; left: number; total: number } | null;
    initialDone?: boolean;
}

export const TeeTimePunch = ({ punchCard = { name: "10-Round Green Fee Card", left: 6, total: 10 }, initialDone = false }: TeeTimePunchProps) => {
    const [done, setDone] = useState(initialDone);
    const greenFee = rates[18].weekday.walking;

    if (done) {
        return (
            <div className="flex min-h-dvh flex-col bg-secondary">
                <SagamoreHeader />
                <DoneCard title="Your tee time is booked" lines={["Thursday, December 4 · 8:12 AM · 18 holes · 1 player", `${course.name}`]}>
                    {punchCard && (
                        <div className="mt-6 flex flex-col gap-4 rounded-xl bg-secondary p-5 text-left">
                            <div className="flex items-start gap-3">
                                <PunchIcon />
                                <div className="min-w-0 flex-1">
                                    <p className="text-sm font-semibold text-primary">Use your {punchCard.name} at check-in</p>
                                    <p className="mt-1 text-sm text-tertiary">
                                        Nothing has been punched yet. You have {punchCard.left} of {punchCard.total} left.
                                    </p>
                                </div>
                            </div>
                            <RegisterCode
                                cardName={punchCard.name}
                                cardNo="5530"
                                caption="Show this at the pro shop when you arrive. They'll punch this round instead of charging the green fee."
                            />
                        </div>
                    )}
                    <p className="mt-6 text-sm text-tertiary">No punch card on hand? Pay the {money(greenFee)} green fee at the pro shop when you check in.</p>
                </DoneCard>
                <SiteFooter />
            </div>
        );
    }

    return (
        <div className="flex min-h-dvh flex-col bg-secondary">
            <SagamoreHeader />
            <main className="mx-auto w-full max-w-[1080px] flex-1 px-6 pt-10 pb-20">
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
                    <div className="flex flex-col gap-4">
                        <div>
                            <h1 className="text-display-sm font-semibold text-primary">You're one step from the first tee</h1>
                            <p className="mt-2 text-md text-tertiary">Confirm your details to lock in your round at {course.name}.</p>
                        </div>
                        <div className="flex flex-col divide-y divide-secondary rounded-xl bg-primary ring-1 ring-secondary sm:grid sm:grid-cols-3 sm:divide-x sm:divide-y-0">
                            <Fact label="Players" value="1 Player" />
                            <Fact label="Holes" value="18" />
                            <Fact label="Transportation" value="Walking" />
                        </div>
                        <div className="flex items-center justify-between gap-4 rounded-xl bg-primary px-4 py-4 ring-1 ring-secondary ring-inset">
                            <div className="flex items-center gap-3">
                                <span className="flex size-10 items-center justify-center rounded-full bg-tertiary text-sm font-semibold text-secondary">
                                    MH
                                </span>
                                <div>
                                    <p className="flex items-center gap-2 text-sm font-semibold text-primary">
                                        {BUYER.name} <span className="rounded-full bg-tertiary px-2 py-0.5 text-[10px] font-medium text-secondary">You</span>
                                    </p>
                                    <p className="text-xs text-tertiary">{BUYER.email}</p>
                                </div>
                            </div>
                            <span className="flex items-center gap-1 text-sm font-medium text-success-primary">
                                <CheckCircle className="size-4" aria-hidden="true" /> Confirmed
                            </span>
                        </div>

                        {/* Punch card — new */}
                        {punchCard && (
                            <Card className="flex flex-col gap-4 px-5 py-5">
                                <div className="flex items-start gap-3">
                                    <PunchIcon />
                                    <div className="min-w-0 flex-1">
                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                            <p className="text-sm font-semibold text-primary">You have a {punchCard.name}</p>
                                            <Badge type="pill-color" color="gray" size="sm">
                                                Redeemed at check-in
                                            </Badge>
                                        </div>
                                        <div className="mt-1.5">
                                            <PunchCount left={punchCard.left} total={punchCard.total} />
                                        </div>
                                    </div>
                                </div>
                                <div className="flex items-start gap-2.5 rounded-xl bg-secondary px-4 py-3">
                                    <InfoCircle className="mt-0.5 size-4 shrink-0 text-fg-quaternary" aria-hidden="true" />
                                    <p className="text-sm text-tertiary">
                                        Nothing is punched when you book. When you check in at the pro shop, show the card's barcode and they'll punch this
                                        round instead of charging the green fee.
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
                                    <Detail icon={Calendar}>Thursday, December 4</Detail>
                                    <Detail icon={Clock}>8:12 AM</Detail>
                                </div>
                                <div className="flex flex-wrap justify-between gap-2">
                                    <Detail icon={MarkerPin01}>{course.name}</Detail>
                                    <Detail icon={Users01}>1 Player · 18 Holes</Detail>
                                </div>
                            </div>
                            <div className="flex flex-col gap-2 border-b border-secondary px-5 py-4">
                                <p className="text-xs font-semibold tracking-wide text-quaternary uppercase">Green Fees</p>
                                <div className="flex items-center justify-between text-sm">
                                    <span className="text-secondary">
                                        {BUYER.name} <span className="text-tertiary">(Weekday)</span>
                                    </span>
                                    <span className="text-primary tabular-nums">{money(greenFee)}</span>
                                </div>
                                {punchCard && (
                                    <p className="flex items-center gap-1.5 text-xs text-tertiary">
                                        <Ticket02 className="size-3.5 text-fg-quaternary" aria-hidden="true" /> Or 1 punch from your {punchCard.name}, at
                                        check-in
                                    </p>
                                )}
                            </div>
                            <div className="flex items-center justify-between px-5 py-4 text-sm">
                                <span className="font-semibold text-primary">Due today</span>
                                <span className="font-semibold text-primary tabular-nums">$0.00</span>
                            </div>
                            <p className="border-t border-secondary px-5 py-3 text-xs text-tertiary">
                                Pay at the pro shop when you check in{punchCard ? ", with your punch card or a card" : ""}.
                            </p>
                        </section>
                        <Button color="primary" size="lg" iconLeading={Flag01} className="w-full" onClick={() => setDone(true)}>
                            Reserve
                        </Button>
                    </aside>
                </div>
            </main>
            <SiteFooter />
        </div>
    );
};

/* ------------------------------------------------------------------ */
/* 3 · Simulator bay: punch on reservation                             */
/* ------------------------------------------------------------------ */

export const FLO_GREEN = FLOGOLF_CLUB.navColor ?? "#143620";

export const FloHeader = () => (
    <header className="relative flex flex-col items-center gap-2 bg-primary-solid px-6 py-6 text-center">
        <span className="absolute top-1/2 left-6 flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white ring-1 ring-white/20">
            <ArrowLeft className="size-5" aria-hidden="true" />
        </span>
        <FLOGOLF_CLUB.Logo className="h-12 w-auto" />
        <span className="text-base font-semibold text-white">{FLOGOLF_CLUB.name}</span>
    </header>
);

export interface Reservation {
    date: string;
    time: string;
    bay: string;
}

export interface BayPunchProps {
    /** The member's simulator punch card. `left` already excludes punches held by upcoming bookings. */
    punchCard?: { name: string; left: number; total: number };
    /** Upcoming bookings that already used a punch. */
    upcoming?: Reservation[];
    /** Start on the card instead of the punch (a member choosing to pay). */
    initialMethod?: "punch" | "card";
    initialDone?: boolean;
}

const SESSION = { date: "Saturday, December 6", time: "7:00 – 8:00 PM", bay: "Bay 3", seating: "6-seat sectional", players: 4, price: 80 };

export const BayPunch = ({
    punchCard = { name: "Simulator Membership", left: 2, total: 5 },
    upcoming = [{ date: "Tue, Dec 2", time: "6:00 PM", bay: "Bay 5" }],
    initialMethod = "punch",
    initialDone = false,
}: BayPunchProps) => {
    const outOfPunches = punchCard.left === 0;
    const [method, setMethod] = useState<"punch" | "card">(outOfPunches ? "card" : initialMethod);
    const [done, setDone] = useState(initialDone);
    const usingPunch = method === "punch" && !outOfPunches;
    const total = usingPunch ? 0 : SESSION.price;
    const leftAfter = usingPunch ? punchCard.left - 1 : punchCard.left;
    const heldNow = upcoming.length;
    const usedOnCard = punchCard.total - punchCard.left - heldNow;

    if (done) {
        return (
            <div className="flex min-h-dvh flex-col bg-secondary" style={clubBrandStyle(FLO_GREEN)}>
                <FloHeader />
                <DoneCard title="Your bay is reserved" lines={[`${SESSION.date} · ${SESSION.time}`, `${SESSION.bay} · ${SESSION.players} players`]}>
                    <div className="mt-6 rounded-xl bg-secondary p-5 text-left">
                        <div className="mb-4 flex items-center justify-between gap-3">
                            <span className="flex items-center gap-3">
                                <PunchIcon size="sm" />
                                <span className="text-sm font-semibold text-primary">
                                    {usingPunch ? "1 punch used for this booking" : `${money(SESSION.price)} charged to Amex ···· 3005`}
                                </span>
                            </span>
                            <span className="text-sm text-tertiary tabular-nums">
                                {leftAfter} of {punchCard.total} left
                            </span>
                        </div>
                        <PunchDots total={punchCard.total} used={usedOnCard} held={heldNow + (usingPunch ? 1 : 0)} />
                    </div>
                    {usingPunch && (
                        <p className="mt-6 text-sm text-tertiary">
                            Need to cancel? Do it at least 24 hours before {SESSION.time.split(" – ")[0]} on {SESSION.date} and the punch goes back on your
                            membership. Later than that, or a no-show, uses the punch.
                        </p>
                    )}
                </DoneCard>
                <SiteFooter club={FLOGOLF_CLUB} />
            </div>
        );
    }

    return (
        <div className="flex min-h-dvh flex-col bg-secondary" style={clubBrandStyle(FLO_GREEN)}>
            <FloHeader />
            <main className="mx-auto w-full max-w-[1080px] flex-1 px-6 pt-10 pb-20">
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
                    <div className="flex flex-col gap-4">
                        <div>
                            <h1 className="text-display-sm font-semibold text-primary">Review your bay</h1>
                            <p className="mt-2 text-md text-tertiary">Confirm your session at {FLOGOLF_CLUB.name}.</p>
                        </div>
                        <div className="flex flex-col divide-y divide-secondary rounded-xl bg-primary ring-1 ring-secondary sm:grid sm:grid-cols-3 sm:divide-x sm:divide-y-0">
                            <Fact label="Date" value="Sat, Dec 6" />
                            <Fact label="Time" value={SESSION.time} />
                            <Fact label="Players" value={`${SESSION.players} Players`} />
                        </div>

                        {/* Pay with — punch first */}
                        <Card className="flex flex-col gap-2 px-5 py-4">
                            <span className="mb-1 text-sm text-tertiary">Pay with</span>
                            <button
                                type="button"
                                disabled={outOfPunches}
                                onClick={() => setMethod("punch")}
                                className={cx(
                                    "flex items-start gap-3 rounded-xl px-4 py-3.5 text-left ring-inset disabled:cursor-not-allowed",
                                    usingPunch ? "bg-brand-primary ring-1 ring-brand" : "hover:bg-primary_hover",
                                    outOfPunches && "opacity-60",
                                )}
                            >
                                <span className="mt-0.5">
                                    <RadioButtonBase size="md" isSelected={usingPunch} isDisabled={outOfPunches} />
                                </span>
                                <PunchIcon size="sm" />
                                <div className="min-w-0 flex-1">
                                    <p className="flex flex-wrap items-center gap-2 text-sm font-semibold text-primary">
                                        {punchCard.name} punch card
                                        {outOfPunches ? (
                                            <Badge type="pill-color" color="gray" size="sm">
                                                No punches left
                                            </Badge>
                                        ) : (
                                            <Badge type="pill-color" color="brand" size="sm">
                                                Uses 1 punch now
                                            </Badge>
                                        )}
                                    </p>
                                    <div className="mt-1.5">
                                        <PunchCount left={punchCard.left} total={punchCard.total} />
                                    </div>
                                </div>
                            </button>
                            <button
                                type="button"
                                onClick={() => setMethod("card")}
                                className={cx(
                                    "flex items-start gap-3 rounded-xl px-4 py-3.5 text-left ring-inset",
                                    !usingPunch ? "bg-secondary" : "hover:bg-primary_hover",
                                )}
                            >
                                <span className="mt-0.5">
                                    <RadioButtonBase size="md" isSelected={!usingPunch} />
                                </span>
                                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-secondary ring-1 ring-secondary ring-inset">
                                    <CreditCard01 className="size-4 text-fg-quaternary" aria-hidden="true" />
                                </span>
                                <div className="min-w-0 flex-1">
                                    <p className="text-sm font-semibold text-primary">American Express ···· 3005</p>
                                    <p className="text-sm text-tertiary">Pay {money(SESSION.price)} now</p>
                                </div>
                            </button>
                            {!usingPunch && !outOfPunches && (
                                <div className="mt-1 flex items-start gap-2.5 rounded-xl bg-secondary px-4 py-3">
                                    <InfoCircle className="mt-0.5 size-4 shrink-0 text-fg-quaternary" aria-hidden="true" />
                                    <p className="text-sm text-tertiary">
                                        You still have {punches(punchCard.left)} that cover this bay. Paying by card keeps{" "}
                                        {punchCard.left === 1 ? "it" : "them"} for another booking.{" "}
                                        <button type="button" onClick={() => setMethod("punch")} className="font-semibold text-brand-secondary hover:underline">
                                            Use a punch instead
                                        </button>
                                    </p>
                                </div>
                            )}
                        </Card>

                        {/* How punches work — the booking limit */}
                        <Card className="flex flex-col gap-4 px-5 py-5">
                            <div className="flex items-start gap-2.5">
                                <InfoCircle className="mt-0.5 size-5 shrink-0 text-fg-brand-primary" aria-hidden="true" />
                                <div>
                                    <p className="text-sm font-semibold text-primary">One punch per reservation</p>
                                    <p className="mt-1 text-sm text-tertiary">
                                        {outOfPunches
                                            ? `All ${punchCard.total} punches are used or held by upcoming bookings, so this bay can't go on your membership. You can pay for it by card, or buy more punches.`
                                            : `A punch is used as soon as you reserve, so you can only hold as many bookings as you have punches. After this one you'll have ${leftAfter} left. Cancel at least 24 hours before your start time and the punch comes back; later cancellations and no-shows use it.`}
                                    </p>
                                </div>
                            </div>
                            <PunchDots total={punchCard.total} used={usedOnCard} held={heldNow + (usingPunch ? 1 : 0)} />
                            {upcoming.length > 0 && (
                                <div className="flex flex-col gap-2 border-t border-secondary pt-4">
                                    <p className="text-xs font-semibold tracking-wide text-quaternary uppercase">Upcoming bookings holding a punch</p>
                                    {upcoming.map((r) => (
                                        <div key={`${r.date}-${r.bay}`} className="flex items-center justify-between text-sm">
                                            <span className="flex items-center gap-2 text-secondary">
                                                <Monitor01 className="size-4 text-fg-quaternary" aria-hidden="true" />
                                                {r.date} · {r.time}
                                            </span>
                                            <span className="text-tertiary">{r.bay}</span>
                                        </div>
                                    ))}
                                </div>
                            )}
                            {outOfPunches && (
                                <Button color="secondary" size="md" iconLeading={ShoppingBag03} className="self-start">
                                    Buy more punches
                                </Button>
                            )}
                        </Card>
                    </div>

                    <aside className="flex flex-col gap-4">
                        <section aria-label="Booking summary" className="flex flex-col rounded-xl bg-primary ring-1 ring-secondary ring-inset">
                            <header className="border-b border-secondary px-5 py-4">
                                <h3 className="text-md font-semibold text-primary">Booking Summary</h3>
                            </header>
                            <div className="flex flex-col gap-2 border-b border-secondary px-5 py-4">
                                <div className="flex flex-wrap justify-between gap-2">
                                    <Detail icon={Calendar}>{SESSION.date}</Detail>
                                    <Detail icon={Clock}>{SESSION.time}</Detail>
                                </div>
                                <div className="flex flex-wrap justify-between gap-2">
                                    <Detail icon={Monitor01}>{`${SESSION.bay} · ${SESSION.seating}`}</Detail>
                                    <Detail icon={Users01}>{`${SESSION.players} Players`}</Detail>
                                </div>
                            </div>
                            <div className="flex flex-col gap-2.5 px-5 py-4 text-sm">
                                <Row label="Bay · 1 hour" value={money(SESSION.price)} />
                                {usingPunch && (
                                    <Row
                                        label={
                                            <span className="flex items-center gap-1.5">
                                                <Ticket02 className="size-4 text-fg-success-secondary" aria-hidden="true" /> Punch card · 1 punch
                                            </span>
                                        }
                                        value={`−${money(SESSION.price)}`}
                                        tone="credit"
                                    />
                                )}
                                <Row label="Due today" value={money(total)} strong />
                            </div>
                        </section>
                        <Button color="primary" size="lg" className="w-full" onClick={() => setDone(true)}>
                            {usingPunch ? "Reserve with 1 punch" : `Reserve & pay ${money(SESSION.price)}`}
                        </Button>
                        <p className="text-center text-xs text-tertiary">
                            {usingPunch ? "Free cancellation up to 24 hours before: the punch comes back. " : ""}Food and drinks are paid at the bay.
                        </p>
                    </aside>
                </div>
            </main>
            <SiteFooter club={FLOGOLF_CLUB} />
        </div>
    );
};

/* ------------------------------------------------------------------ */
/* 4 · Profile › Wallet › Punch card                                   */
/* ------------------------------------------------------------------ */

interface ProfileCard {
    id: string;
    name: string;
    left: number;
    total: number;
    cardNo: string;
    /** Punches held by upcoming bookings. */
    held?: number;
    /** What one punch is for, shown with the register code. */
    use: string;
    history: PunchEntry[];
}

const PROFILE_CARDS: ProfileCard[] = [
    {
        id: "range",
        name: "Range Balls — Large Bucket",
        left: 5,
        total: 10,
        cardNo: "4821",
        use: "Show this at the range counter for a large bucket, or to pick up an online order.",
        history: [
            { date: "Nov 30", what: "Range Balls — Large Bucket", where: "Online order", ref: "#SG-100533", change: -1, balance: 5, total: 10 },
            { date: "Nov 22", what: "Range Balls — Large Bucket", where: "Range counter", ref: "Register 2", change: -1, balance: 6, total: 10 },
            { date: "Nov 15", what: "Range Balls — Large Bucket", where: "Range counter", ref: "Register 2", change: -1, balance: 7, total: 10 },
            { date: "Nov 9", what: "Range Balls — Large Bucket × 2", where: "Range counter", ref: "Register 2", change: -2, balance: 8, total: 10 },
            { date: "Nov 2", what: "Bought 10-punch card · $90.00", where: "Online order", ref: "#SG-100412", change: 10, balance: 10, total: 10 },
        ],
    },
    {
        id: "golf",
        name: "10-Round Green Fee Card",
        left: 6,
        total: 10,
        cardNo: "5530",
        use: "Show this at the pro shop when you check in for a tee time.",
        history: [
            { date: "Nov 20", what: "18 holes · 7:40 AM tee time", where: "Pro shop check-in", ref: "Register 1", change: -1, balance: 6, total: 10 },
            { date: "Nov 14", what: "18 holes · 8:00 AM tee time", where: "Pro shop check-in", ref: "Register 1", change: -1, balance: 7, total: 10 },
            { date: "Nov 9", what: "18 holes · 9:10 AM tee time", where: "Pro shop check-in", ref: "Register 1", change: -1, balance: 8, total: 10 },
            { date: "Nov 2", what: "9 holes · 4:20 PM tee time", where: "Pro shop check-in", ref: "Register 1", change: -1, balance: 9, total: 10 },
            { date: "Oct 26", what: "Bought 10-round card · $360.00", where: "Pro shop", ref: "Register 1", change: 10, balance: 10, total: 10 },
        ],
    },
    {
        id: "sim",
        name: "Simulator Membership",
        left: 1,
        total: 5,
        cardNo: "2207",
        held: 2,
        use: "Bays are punched when you reserve online. Show this at the host stand to check in.",
        history: [
            {
                date: "Nov 30",
                what: "Bay 3 · Sat, Dec 6 · 7:00 PM",
                where: "Online reservation",
                ref: "Upcoming",
                change: -1,
                kind: "held",
                balance: 1,
                total: 5,
            },
            {
                date: "Nov 28",
                what: "Bay 5 · Tue, Dec 2 · 6:00 PM",
                where: "Online reservation",
                ref: "Upcoming",
                change: -1,
                kind: "held",
                balance: 2,
                total: 5,
            },
            {
                date: "Nov 22",
                what: "Bay 2 · cancelled 2 days ahead",
                where: "Online reservation",
                ref: "Punch returned",
                change: 1,
                kind: "returned",
                balance: 3,
                total: 5,
            },
            { date: "Nov 20", what: "Bay 2 · Mon, Nov 24 · 5:00 PM", where: "Online reservation", change: -1, kind: "held", balance: 2, total: 5 },
            { date: "Nov 18", what: "Bay 1 · 1 hour", where: "Bay check-in", change: -1, kind: "used", balance: 3, total: 5 },
            { date: "Nov 11", what: "Bay 7 · 1.5 hours", where: "Bay check-in", change: -1, kind: "used", balance: 4, total: 5 },
            { date: "Nov 1", what: "Simulator Membership · 5 punches", where: "FloGolf Lounge", change: 5, kind: "bought", balance: 5, total: 5 },
        ],
    },
];

export const PunchCardProfile = ({ initialCard = "range" }: { initialCard?: string }) => {
    const [cardId, setCardId] = useState(initialCard);
    const card = PROFILE_CARDS.find((c) => c.id === cardId) ?? PROFILE_CARDS[0];

    return (
        <ProfileShell active="wallet" accountLabel="Morgan H.">
            <div className="flex flex-col gap-8">
                <div>
                    <p className="text-sm text-tertiary">Wallet › Punch cards</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                        {PROFILE_CARDS.map((c) => (
                            <button
                                key={c.id}
                                type="button"
                                onClick={() => setCardId(c.id)}
                                aria-pressed={c.id === card.id}
                                className={cx(
                                    "flex items-center gap-2 rounded-full px-3.5 py-2 text-sm font-semibold transition duration-100 ease-linear ring-inset",
                                    c.id === card.id
                                        ? "bg-brand-primary text-primary ring-2 ring-brand"
                                        : "bg-primary text-secondary ring-1 ring-secondary hover:bg-primary_hover",
                                )}
                            >
                                {c.name}
                                <span className="font-medium text-tertiary tabular-nums">
                                    {c.left}/{c.total}
                                </span>
                            </button>
                        ))}
                    </div>
                </div>

                <section className="flex flex-col gap-5 rounded-2xl bg-primary p-6 ring-1 ring-secondary ring-inset">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                        <div className="flex items-center gap-3">
                            <PunchIcon />
                            <div>
                                <p className="text-lg font-semibold text-primary">{card.name}</p>
                                <p className="text-sm text-tertiary">
                                    Card <span className="font-mono">#{card.cardNo}</span> · code {inFours(registerCode(card.cardNo))}
                                </p>
                            </div>
                        </div>
                        <div className="text-right">
                            <p className="text-display-xs font-semibold text-primary tabular-nums">{card.left}</p>
                            <p className="text-sm text-tertiary">of {card.total} punches left</p>
                        </div>
                    </div>
                    <PunchDots total={card.total} used={card.total - card.left - (card.held ?? 0)} held={card.held} />
                </section>

                <Panel title="Use at the register">
                    <div className="py-5">
                        <RegisterCode cardName={card.name} cardNo={card.cardNo} caption={card.use} />
                    </div>
                </Panel>

                <Panel
                    title="Punch history"
                    action={
                        <Button color="secondary" size="sm" iconLeading={Receipt}>
                            Download receipts
                        </Button>
                    }
                >
                    <PunchLedger entries={card.history} />
                </Panel>
            </div>
        </ProfileShell>
    );
};
