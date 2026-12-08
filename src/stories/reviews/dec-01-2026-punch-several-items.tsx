import { type ReactNode, useMemo, useRef, useState } from "react";
import { CheckCircle, GraduationHat01, Lock01, Minus, Plus, Settings01, Ticket02, XClose } from "@untitledui/icons";
import { Button as AriaButton, Heading as AriaHeading } from "react-aria-components";
import { Dialog, Modal, ModalOverlay } from "@/components/application/modals/modal";
import { Badge } from "@/components/base/badges/badges";
import { Button } from "@/components/base/buttons/button";
import { Checkbox } from "@/components/base/checkbox/checkbox";
import { RadioButton, RadioGroup } from "@/components/base/radio-buttons/radio-buttons";
import { RadioButtonBase } from "@/components/base/radio-buttons/radio-buttons";
import { Toggle } from "@/components/base/toggle/toggle";
import { course } from "@/components/booking/sagamore-data";
import { cx } from "@/utils/cx";
import { CartHeader } from "../explorations/cart-shared";
import { SiteFooter } from "../explorations/tenfore-chrome";

/**
 * Dec 1 – Punch cards on several items (Fox web, kept in sync with Crane's folder of the same name).
 *
 * The ask: one punch card covers several items in the cart. The golfer wants to punch the range
 * bucket but pay for the lesson, and Nov 30's single "Use N punches on this order" checkbox can't
 * do that. Three options on Fox's Shop checkout, on the same cart and the same math as Crane
 * (tf-crane-ds-v1 src/data/punch-cart.ts):
 *
 * 1. A switch on each item: every covered line has its own "Use a punch" switch, on by default,
 *    with a stepper when the line has more than one unit.
 * 2. Choose at payment: the punch card is a payment method with a checklist of the lines it
 *    covers; the lines only show the result.
 * 3. Ask for the big ones: buckets apply on their own (with a switch to turn them off), the lesson
 *    asks in its line, and Punch card settings sets each item to Automatically, Ask me or Pro Shop
 *    only. Buck would store the course's default per card item ("When it's used").
 */

const BUYER = { name: "Morgan Hale", email: "morgan.hale@example.com" };
const money = (n: number) => `$${n.toFixed(2)}`;
const dollars = (n: number) => (Number.isInteger(n) ? `$${n}` : money(n));
const punchCount = (n: number) => `${n} ${n === 1 ? "punch" : "punches"}`;
const round = (n: number) => Math.round(n * 100) / 100;
const TAX = 0.0625;

/* ------------------------------------------------------------------ */
/* The scenario (same as Crane)                                        */
/* ------------------------------------------------------------------ */

type ItemKind = "round" | "product" | "lesson";

interface PunchItem {
    id: string;
    kind: ItemKind;
    label: string;
    total: number;
    used: number;
    productIds: string[];
}

interface PunchCard {
    id: string;
    name: string;
    number: string;
    items: PunchItem[];
}

/** The Golf & Range Card #19581: Any round 17 of 20, Large Range Bucket 8 of 10, Any pro · 45 min lesson 3 of 4. */
export const GOLF_RANGE_CARD: PunchCard = {
    id: "golf-range",
    name: "Golf & Range Card",
    number: "19581",
    items: [
        { id: "pi-rounds", kind: "round", label: "Any round", total: 20, used: 3, productIds: ["round-18"] },
        { id: "pi-bucket", kind: "product", label: "Large Range Bucket", total: 10, used: 2, productIds: ["range-bucket-large"] },
        // 1 punch = 1 lesson up to 45 minutes (Buck's lesson item), so it covers a 30 or 45-minute private, not a 60.
        { id: "pi-lessons", kind: "lesson", label: "Any pro · 45 min lesson", total: 4, used: 1, productIds: ["private-30", "private-45"] },
    ],
};

type LineKind = "range" | "lesson" | "retail";

interface CartLine {
    id: string;
    productId: string;
    kind: LineKind;
    title: string;
    detail: string;
    price: number;
    qty: number;
    image?: string;
}

/** 2 Large Range Buckets, a 45-Minute Private, and a sleeve of balls no card covers. */
export const SEVERAL_ITEMS_CART: CartLine[] = [
    {
        id: "l-bucket",
        productId: "range-bucket-large",
        kind: "range",
        title: "Large Range Bucket",
        detail: "100–110 balls · Pick up at the Pro Shop",
        price: 14,
        qty: 2,
        image: "mcg-shop-images/balls/range-bucket-large-1.jpg",
    },
    { id: "l-lesson", productId: "private-45", kind: "lesson", title: "45-Minute Private", detail: "Sam Rivera · Sat, Oct 10 · 9:00 AM", price: 90, qty: 1 },
    {
        id: "l-sleeve",
        productId: "titleist-pro-v1-sleeve",
        kind: "retail",
        title: "Titleist Pro V1 Sleeve",
        detail: "3 balls",
        price: 17.99,
        qty: 1,
        image: "mcg-shop-images/balls/titleist-pro-v1-sleeve-1.jpg",
    },
];

/* ------------------------------------------------------------------ */
/* Rules (option 3)                                                    */
/* ------------------------------------------------------------------ */

export type PunchRule = "always" | "ask" | "never";
export type PunchRules = Record<string, PunchRule>;

const RULES: { id: PunchRule; label: string; blurb: string }[] = [
    { id: "always", label: "Automatically", blurb: "Applied at checkout. You can still turn it off." },
    { id: "ask", label: "Ask me", blurb: "Checkout asks before using a punch." },
    { id: "never", label: "Pro Shop only", blurb: "Not used online. Show your card at the counter." },
];
const ruleLabel = (id: PunchRule) => RULES.find((r) => r.id === id)!.label;

/** Everyday items apply on their own; lessons ask first. */
const DEFAULT_RULES: Record<ItemKind, PunchRule> = { round: "always", product: "always", lesson: "ask" };
const ruleFor = (item: PunchItem, rules: PunchRules) => rules[item.id] ?? DEFAULT_RULES[item.kind];

/* ------------------------------------------------------------------ */
/* The math (ported from Crane's punch-cart.ts)                        */
/* ------------------------------------------------------------------ */

/** Punches the golfer wants on each line, by line id (0 = pay for it). */
export type PunchChoice = Record<string, number>;

interface Row {
    line: CartLine;
    item?: PunchItem;
    /** Most punches the line can take: its quantity, capped by what's left on the item after earlier lines. */
    max: number;
    applied: number;
    credit: number;
    charged: number;
    /** Punches left on the item after this order (all lines on it). */
    leftAfter: number;
}

const matchLine = (card: PunchCard, line: CartLine) => card.items.find((i) => i.productIds.includes(line.productId));

/** Lines on the same card item share its punches, in cart order. */
const applyPunches = (lines: CartLine[], card: PunchCard, choice: PunchChoice): Row[] => {
    const remaining = new Map<string, number>();
    const rows = lines.map((line): Row => {
        const item = matchLine(card, line);
        if (!item) return { line, max: 0, applied: 0, credit: 0, charged: round(line.price * line.qty), leftAfter: 0 };
        const left = remaining.get(item.id) ?? item.total - item.used;
        const max = Math.min(line.qty, left);
        const applied = Math.max(0, Math.min(choice[line.id] ?? 0, max));
        remaining.set(item.id, left - applied);
        const credit = round(line.price * applied);
        return { line, item, max, applied, credit, charged: round(line.price * line.qty - credit), leftAfter: 0 };
    });
    return rows.map((r) => (r.item ? { ...r, leftAfter: remaining.get(r.item.id) ?? 0 } : r));
};

const allOn = (lines: CartLine[], card: PunchCard): PunchChoice =>
    Object.fromEntries(applyPunches(lines, card, Object.fromEntries(lines.map((l) => [l.id, l.qty]))).map((r) => [r.line.id, r.max]));

const byRules = (lines: CartLine[], card: PunchCard, rules: PunchRules): PunchChoice => {
    const on = allOn(lines, card);
    return Object.fromEntries(
        lines.map((l) => {
            const item = matchLine(card, l);
            return [l.id, item && ruleFor(item, rules) === "always" ? on[l.id] : 0];
        }),
    );
};

/** Punches this order takes from an item, across every line on it. */
const pendingOn = (rows: Row[], itemId: string) => rows.filter((r) => r.item?.id === itemId).reduce((n, r) => n + r.applied, 0);
/** Punches left on the item before this order. */
const leftBefore = (rows: Row[], row: Row) => row.leftAfter + pendingOn(rows, row.item!.id);

const totalsOf = (rows: Row[]) => {
    const subtotal = round(rows.reduce((s, r) => s + r.line.price * r.line.qty, 0));
    const credit = round(rows.reduce((s, r) => s + r.credit, 0));
    const punches = rows.reduce((n, r) => n + r.applied, 0);
    // Lessons and punched units aren't taxed.
    const tax = round(rows.filter((r) => r.line.kind !== "lesson").reduce((s, r) => s + r.charged, 0) * TAX);
    return { subtotal, credit, punches, tax, total: round(subtotal - credit + tax) };
};

const punchNoun = (item: PunchItem) => (item.kind === "lesson" ? "lesson punch" : `${item.label} punch`);
const punchNouns = (item: PunchItem, n: number) => `${n} ${punchNoun(item)}${n === 1 ? "" : "es"}`;

/* ------------------------------------------------------------------ */
/* Parts                                                               */
/* ------------------------------------------------------------------ */

const Card = ({ children, className }: { children: ReactNode; className?: string }) => (
    <section className={cx("rounded-2xl bg-primary ring-1 ring-secondary ring-inset", className)}>{children}</section>
);

const SumRow = ({ label, value, tone, strong }: { label: ReactNode; value: string; tone?: "credit"; strong?: boolean }) => (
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

/** Small dots for one card item: used before (solid), this order (brand ring), left (grey outline). */
export const MiniDots = ({ item, pending }: { item: { total: number; used: number }; pending: number }) => (
    <div className="flex flex-wrap gap-1" aria-hidden="true">
        {Array.from({ length: item.total }).map((_, i) => (
            <span
                key={i}
                className={cx(
                    "size-3.5 rounded-full",
                    i < item.used
                        ? "bg-brand-solid"
                        : i < item.used + pending
                          ? "bg-brand-primary ring-2 ring-brand ring-inset"
                          : "bg-primary ring-[1.5px] ring-fg-quaternary ring-inset",
                )}
            />
        ))}
    </div>
);

const Thumb = ({ line }: { line: CartLine }) => (
    <div className="relative size-14 shrink-0">
        {line.image ? (
            <div className="size-full overflow-hidden rounded-lg bg-secondary ring-1 ring-secondary ring-inset">
                <img src={line.image} alt="" className="size-full object-contain p-1.5" />
            </div>
        ) : (
            <span className="flex size-full items-center justify-center rounded-lg bg-brand-primary ring-1 ring-secondary ring-inset">
                <GraduationHat01 className="size-6 text-fg-brand-primary" aria-hidden="true" />
            </span>
        )}
        {line.qty > 1 && (
            <span className="absolute -top-2 -right-2 flex size-5 items-center justify-center rounded-full bg-primary-solid text-[10px] font-semibold text-white tabular-nums">
                {line.qty}
            </span>
        )}
    </div>
);

export const Stepper = ({ value, max, onChange, label }: { value: number; max: number; onChange: (n: number) => void; label: string }) => {
    const btn =
        "flex size-7 cursor-pointer items-center justify-center rounded-full bg-primary text-fg-secondary ring-1 ring-primary ring-inset transition duration-100 ease-linear hover:bg-primary_hover disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand";
    return (
        <div role="group" aria-label={label} className="flex items-center gap-2">
            <AriaButton aria-label="One fewer punch" isDisabled={value <= 1} onPress={() => onChange(value - 1)} className={btn}>
                <Minus className="size-3.5" aria-hidden="true" />
            </AriaButton>
            <span className="w-5 text-center text-sm font-semibold text-primary tabular-nums" aria-live="polite">
                {value}
            </span>
            <AriaButton aria-label="One more punch" isDisabled={value >= max} onPress={() => onChange(value + 1)} className={btn}>
                <Plus className="size-3.5" aria-hidden="true" />
            </AriaButton>
        </div>
    );
};

/** One line in the order summary, with the option's punch control under it. */
const Line = ({ row, children }: { row: Row; children?: ReactNode }) => {
    const { line, credit } = row;
    const full = line.price * line.qty;
    return (
        <div className="flex flex-col gap-3">
            <div className="flex items-center gap-3">
                <Thumb line={line} />
                <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-primary">{line.title}</p>
                    <p className="truncate text-xs text-tertiary">{line.detail}</p>
                    {line.qty > 1 && (
                        <p className="text-xs text-tertiary">
                            Qty {line.qty} · {money(line.price)} each
                        </p>
                    )}
                </div>
                <div className="flex shrink-0 flex-col items-end">
                    {credit > 0 && <span className="text-xs text-tertiary tabular-nums line-through">{money(full)}</span>}
                    <span className="text-sm font-semibold text-primary tabular-nums">{money(full - credit)}</span>
                </div>
            </div>
            {children}
        </div>
    );
};

/** Options 1 and 3: "Use a punch" on one line, with a stepper when it has more than one unit. */
const LineSwitch = ({ row, rows, onChange, automatic }: { row: Row; rows: Row[]; onChange: (n: number) => void; automatic?: boolean }) => {
    const { line, item, applied, max } = row;
    const on = applied > 0;
    const paying = line.qty - applied;
    return (
        <div
            className={cx(
                "rounded-xl ring-1 transition duration-100 ease-linear ring-inset",
                on ? "bg-success-primary ring-transparent" : "bg-primary ring-secondary",
            )}
        >
            <div className="flex items-start gap-3 px-3.5 py-3">
                <Ticket02 className={cx("mt-0.5 size-5 shrink-0", on ? "text-fg-success-secondary" : "text-fg-quaternary")} aria-hidden="true" />
                <div className="min-w-0 flex-1">
                    <p className={cx("flex flex-wrap items-center gap-2 text-sm font-semibold", on ? "text-success-primary" : "text-primary")}>
                        {on ? `Punch card · ${punchCount(applied)}` : "Use a punch"}
                        {automatic && on && (
                            <Badge type="pill-color" color="gray" size="sm">
                                Automatic
                            </Badge>
                        )}
                    </p>
                    <p className="text-xs text-tertiary">
                        {on
                            ? `${GOLF_RANGE_CARD.name} · ${row.leftAfter} of ${item!.total} left after this`
                            : `${punchCount(max)} available on your ${GOLF_RANGE_CARD.name}. You're paying ${money(line.price * line.qty)}.`}
                    </p>
                    {on && (
                        <div className="mt-2">
                            <MiniDots item={item!} pending={pendingOn(rows, item!.id)} />
                        </div>
                    )}
                </div>
                <Toggle size="sm" isSelected={on} onChange={(v) => onChange(v ? max : 0)} aria-label={`Use a punch for ${line.title}`} />
            </div>
            {on && max > 1 && (
                <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-secondary px-3.5 py-2">
                    <span className="flex items-center gap-3 text-sm text-secondary">
                        Punches on this line
                        <Stepper value={applied} max={max} onChange={onChange} label={`Punches on ${line.title}`} />
                    </span>
                    {paying > 0 && (
                        <span className="text-xs text-tertiary">
                            Paying for {paying} ({money(line.price * paying)})
                        </span>
                    )}
                </div>
            )}
        </div>
    );
};

/** Option 2: the line shows what the Pay with checklist decided. */
const ResultBadge = ({ row }: { row: Row }) => (
    <div className="pl-[68px]">
        {row.applied > 0 ? (
            <Badge type="pill-color" color="success" size="sm">
                Punch card · {punchCount(row.applied)}
            </Badge>
        ) : (
            <Badge type="pill-color" color="gray" size="sm">
                {punchCount(row.max)} available
            </Badge>
        )}
    </div>
);

/** Option 3: the inline question on a lesson. */
const Question = ({
    row,
    rows,
    onAnswer,
    questionRef,
}: {
    row: Row;
    rows: Row[];
    onAnswer: (use: boolean) => void;
    questionRef?: React.Ref<HTMLDivElement>;
}) => {
    const item = row.item!;
    return (
        <div
            ref={questionRef}
            role="group"
            aria-label={`Use a ${punchNoun(item)}?`}
            className="rounded-xl bg-brand-primary px-4 py-3.5 ring-1 ring-brand ring-inset"
        >
            <div className="flex items-start gap-3">
                <Ticket02 className="mt-0.5 size-5 shrink-0 text-fg-brand-primary" aria-hidden="true" />
                <div className="min-w-0">
                    <p className="text-sm font-semibold text-primary">Use a {punchNoun(item)}?</p>
                    <p className="text-sm text-secondary">
                        {leftBefore(rows, row)} of {item.total} left on your {GOLF_RANGE_CARD.name}.
                    </p>
                    <div className="mt-2">
                        <MiniDots item={item} pending={0} />
                    </div>
                </div>
            </div>
            <div className="mt-3 flex flex-wrap gap-2 pl-8">
                <Button size="sm" color="primary" iconLeading={Ticket02} onClick={() => onAnswer(true)}>
                    Use {punchCount(Math.min(row.line.qty, row.max))}
                </Button>
                <Button size="sm" color="secondary" onClick={() => onAnswer(false)}>
                    Pay {dollars(row.line.price * row.line.qty)}
                </Button>
            </div>
        </div>
    );
};

const Answered = ({ row, rows, onChange }: { row: Row; rows: Row[]; onChange: () => void }) => {
    const item = row.item!;
    const used = row.applied > 0;
    return (
        <div
            className={cx(
                "flex items-start gap-3 rounded-xl px-3.5 py-3 ring-1 ring-inset",
                used ? "bg-success-primary ring-transparent" : "bg-primary ring-secondary",
            )}
        >
            <Ticket02 className={cx("mt-0.5 size-5 shrink-0", used ? "text-fg-success-secondary" : "text-fg-quaternary")} aria-hidden="true" />
            <div className="min-w-0 flex-1">
                <p className={cx("text-sm font-semibold", used ? "text-success-primary" : "text-primary")}>
                    {used ? `Punch card · ${punchCount(row.applied)}` : `Paying ${dollars(row.line.price * row.line.qty)}`}
                </p>
                <p className="text-xs text-tertiary">
                    {used
                        ? `${GOLF_RANGE_CARD.name} · ${row.leftAfter} of ${item.total} left after this`
                        : `Your ${punchNouns(item, leftBefore(rows, row))} stay on your ${GOLF_RANGE_CARD.name}.`}
                </p>
            </div>
            <Button color="link-color" size="sm" onClick={onChange} aria-label={`Change how you pay for ${row.line.title}`}>
                Change
            </Button>
        </div>
    );
};

const ProShopOnly = ({ row, rows }: { row: Row; rows: Row[] }) => (
    <div className="flex items-start gap-3 rounded-xl bg-secondary px-3.5 py-3">
        <Lock01 className="mt-0.5 size-5 shrink-0 text-fg-quaternary" aria-hidden="true" />
        <div className="min-w-0">
            <p className="text-sm font-semibold text-primary">Pro Shop only · show your card at the counter</p>
            <p className="text-xs text-tertiary">
                Paid online. Your {punchNouns(row.item!, leftBefore(rows, row))} stay on your {GOLF_RANGE_CARD.name}.
            </p>
        </div>
    </div>
);

export const SavedCard = ({ note }: { note: string }) => (
    <div className="flex items-start gap-3 rounded-xl bg-secondary px-4 py-3">
        <span className="mt-0.5">
            <RadioButtonBase size="md" isSelected />
        </span>
        <div className="min-w-0 flex-1">
            <span className="flex items-center gap-2">
                <span className="text-sm font-semibold text-primary">American Express ···· 3005</span>
                <img src="card-images/Amex.svg" alt="" className="h-5 w-auto" />
            </span>
            <p className="text-sm text-tertiary">{note}</p>
        </div>
    </div>
);

/** Option 2: the punch card as a payment method, with a checklist of what it covers. */
const PayWithPunchCard = ({ rows, setLine }: { rows: Row[]; setLine: (id: string, n: number) => void }) => {
    const covered = rows.filter((r) => r.item && r.max > 0);
    const punches = covered.reduce((n, r) => n + r.applied, 0);
    const credit = covered.reduce((s, r) => s + r.credit, 0);
    return (
        <div className="rounded-xl ring-1 ring-secondary ring-inset">
            <div className="flex items-center gap-3 border-b border-secondary px-4 py-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-utility-orange-50">
                    <Ticket02 className="size-4 text-utility-orange-700" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                    <p className="text-sm font-semibold text-primary">
                        {GOLF_RANGE_CARD.name} #{GOLF_RANGE_CARD.number}
                    </p>
                    <p className="text-xs text-tertiary">Pick what it pays for</p>
                </div>
            </div>
            <ul className="divide-y divide-secondary px-4">
                {covered.map((r) => {
                    const item = r.item!;
                    const on = r.applied > 0;
                    return (
                        <li key={r.line.id} className="flex flex-col gap-2 py-3">
                            <div className="flex items-start gap-3">
                                <Checkbox
                                    size="md"
                                    isSelected={on}
                                    onChange={(v) => setLine(r.line.id, v ? r.max : 0)}
                                    label={`${r.line.qty > 1 ? `${r.line.qty}× ` : ""}${r.line.title}`}
                                    hint={
                                        on
                                            ? `${item.label} · ${r.leftAfter} of ${item.total} left after this`
                                            : `Paying ${money(r.line.price * r.line.qty)} · ${leftBefore(rows, r)} of ${item.total} stay on the card`
                                    }
                                    className="flex-1"
                                />
                                {on && <span className="shrink-0 text-sm font-medium text-success-primary tabular-nums">−{money(r.credit)}</span>}
                            </div>
                            {on && r.max > 1 && (
                                <div className="ml-8 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-secondary">
                                    Punches
                                    <Stepper value={r.applied} max={r.max} onChange={(n) => setLine(r.line.id, n)} label={`Punches on ${r.line.title}`} />
                                    {r.line.qty - r.applied > 0 && <span className="text-xs text-tertiary">Paying for {r.line.qty - r.applied}</span>}
                                </div>
                            )}
                            {on && (
                                <div className="ml-8">
                                    <MiniDots item={item} pending={pendingOn(rows, item.id)} />
                                </div>
                            )}
                        </li>
                    );
                })}
            </ul>
            <div className="border-t border-secondary px-4 py-3 text-sm font-semibold text-primary">
                {punches > 0 ? `${punchCount(punches)} ${punches === 1 ? "covers" : "cover"} ${money(credit)}` : "Not using this card"}
            </div>
        </div>
    );
};

/** Option 3: what each card item does at checkout. */
const SettingsModal = ({
    isOpen,
    onOpenChange,
    rules,
    onRuleChange,
}: {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    rules: PunchRules;
    onRuleChange: (itemId: string, rule: PunchRule) => void;
}) => (
    <ModalOverlay isOpen={isOpen} onOpenChange={onOpenChange} isDismissable>
        <Modal className="max-w-lg">
            <Dialog className="rounded-2xl bg-primary shadow-xl">
                {({ close }) => (
                    <div className="flex w-full flex-col">
                        <div className="flex items-start justify-between gap-4 border-b border-secondary px-6 py-5">
                            <div>
                                <AriaHeading slot="title" className="text-lg font-semibold text-primary">
                                    Punch card settings
                                </AriaHeading>
                                <p className="mt-1 text-sm text-tertiary">
                                    {GOLF_RANGE_CARD.name} #{GOLF_RANGE_CARD.number} · what each item does at checkout
                                </p>
                            </div>
                            <AriaButton
                                aria-label="Close"
                                onPress={close}
                                className="flex size-9 cursor-pointer items-center justify-center rounded-lg text-fg-quaternary transition duration-100 ease-linear hover:bg-primary_hover"
                            >
                                <XClose className="size-5" aria-hidden="true" />
                            </AriaButton>
                        </div>
                        <div className="flex flex-col divide-y divide-secondary px-6">
                            {GOLF_RANGE_CARD.items.map((item) => (
                                <div key={item.id} className="flex flex-col gap-3 py-4">
                                    <div className="flex items-center justify-between gap-3">
                                        <p className="text-sm font-semibold text-primary">{item.label}</p>
                                        <span className="text-sm text-tertiary tabular-nums">
                                            {item.total - item.used} of {item.total} left
                                        </span>
                                    </div>
                                    <RadioGroup
                                        aria-label={`When ${item.label} is used`}
                                        value={ruleFor(item, rules)}
                                        onChange={(v) => onRuleChange(item.id, v as PunchRule)}
                                        className="gap-3"
                                    >
                                        {RULES.map((r) => (
                                            <RadioButton key={r.id} value={r.id} label={r.label} hint={r.blurb} />
                                        ))}
                                    </RadioGroup>
                                </div>
                            ))}
                        </div>
                        <div className="flex justify-end border-t border-secondary px-6 py-4">
                            <Button size="md" color="primary" onClick={close}>
                                Done
                            </Button>
                        </div>
                    </div>
                )}
            </Dialog>
        </Modal>
    </ModalOverlay>
);

/* ------------------------------------------------------------------ */
/* The checkout                                                        */
/* ------------------------------------------------------------------ */

export type SeveralItemsOption = 1 | 2 | 3;

export interface SeveralItemsCheckoutProps {
    option: SeveralItemsOption;
    /** Punches per line to start with (default: everything on for 1 and 2, by rules for 3). */
    initialChoice?: PunchChoice;
    /** Option 3: rules by card item id (default: buckets automatic, lessons ask). */
    initialRules?: PunchRules;
    /** Option 3: lines whose question is already answered. */
    initialAnswered?: string[];
    /** Option 3: open Punch card settings. */
    settingsOpen?: boolean;
}

export const SeveralItemsCheckout = ({ option, initialChoice, initialRules = {}, initialAnswered = [], settingsOpen = false }: SeveralItemsCheckoutProps) => {
    const lines = SEVERAL_ITEMS_CART;
    const card = GOLF_RANGE_CARD;
    const [rules, setRules] = useState<PunchRules>(initialRules);
    const [choice, setChoice] = useState<PunchChoice>(() => initialChoice ?? (option === 3 ? byRules(lines, card, initialRules) : allOn(lines, card)));
    const [answered, setAnswered] = useState<string[]>(initialAnswered);
    const [settings, setSettings] = useState(settingsOpen);
    const questionRef = useRef<HTMLDivElement>(null);

    const rows = useMemo(() => applyPunches(lines, card, choice), [lines, card, choice]);
    const totals = totalsOf(rows);
    const count = lines.reduce((n, l) => n + l.qty, 0);
    const toAsk = option === 3 ? rows.filter((r) => r.item && r.max > 0 && ruleFor(r.item, rules) === "ask" && !answered.includes(r.line.id)) : [];
    const asking = toAsk.length;
    const isFree = totals.total < 0.005;

    const setLine = (id: string, n: number) => setChoice((c) => ({ ...c, [id]: n }));
    const answer = (id: string, use: boolean) => {
        setLine(id, use ? (rows.find((r) => r.line.id === id)?.max ?? 0) : 0);
        setAnswered((a) => [...a.filter((x) => x !== id), id]);
    };
    const reopen = (id: string) => {
        setLine(id, 0);
        setAnswered((a) => a.filter((x) => x !== id));
    };
    /** The item's lines follow its new rule right away. */
    const setRule = (itemId: string, rule: PunchRule) => {
        setRules((r) => ({ ...r, [itemId]: rule }));
        const ids = lines.filter((l) => matchLine(card, l)?.id === itemId).map((l) => l.id);
        const on = allOn(lines, card);
        setChoice((c) => ({ ...c, ...Object.fromEntries(ids.map((id) => [id, rule === "always" ? on[id] : 0])) }));
        setAnswered((a) => a.filter((x) => !ids.includes(x)));
    };
    const goToQuestion = () => {
        const el = questionRef.current;
        el?.scrollIntoView({ behavior: "smooth", block: "center" });
        el?.querySelector<HTMLButtonElement>("button")?.focus({ preventScroll: true });
    };

    const control = (row: Row) => {
        if (!row.item || row.max === 0) return null;
        if (option === 1) return <LineSwitch row={row} rows={rows} onChange={(n) => setLine(row.line.id, n)} />;
        if (option === 2) return <ResultBadge row={row} />;
        const rule = ruleFor(row.item, rules);
        if (rule === "never") return <ProShopOnly row={row} rows={rows} />;
        if (rule === "always") return <LineSwitch row={row} rows={rows} automatic onChange={(n) => setLine(row.line.id, n)} />;
        if (answered.includes(row.line.id)) return <Answered row={row} rows={rows} onChange={() => reopen(row.line.id)} />;
        return (
            <Question
                row={row}
                rows={rows}
                onAnswer={(use) => answer(row.line.id, use)}
                questionRef={toAsk[0]?.line.id === row.line.id ? questionRef : undefined}
            />
        );
    };

    return (
        <div className="flex min-h-dvh flex-col bg-secondary">
            <CartHeader />
            <main className="mx-auto w-full max-w-[1080px] flex-1 px-6 pt-10 pb-20">
                <div className="grid grid-cols-1 gap-10 lg:grid-cols-2">
                    {/* Left: pickup, payment, pay */}
                    <div className="flex flex-col gap-4">
                        <span className="text-sm text-secondary">{BUYER.email}</span>

                        <Card className="flex flex-col divide-y divide-secondary">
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

                            <div className="flex flex-col gap-3 px-5 py-4">
                                <span className="text-sm text-tertiary">{option === 2 ? "Pay with" : "Payment"}</span>
                                {option === 2 && <PayWithPunchCard rows={rows} setLine={setLine} />}
                                {isFree ? (
                                    <div className="flex items-start gap-3 rounded-xl bg-success-primary px-4 py-3.5">
                                        <CheckCircle className="mt-0.5 size-5 shrink-0 text-fg-success-primary" aria-hidden="true" />
                                        <div>
                                            <p className="text-sm font-semibold text-primary">Nothing to pay</p>
                                            <p className="text-sm text-tertiary">Your punch card covers this order. No card is needed.</p>
                                        </div>
                                    </div>
                                ) : (
                                    <SavedCard
                                        note={
                                            option === 2
                                                ? `Card on file pays ${money(totals.total)}`
                                                : totals.punches > 0
                                                  ? `Charged only for what the punch card doesn't cover: ${money(totals.total)}`
                                                  : `You'll be charged ${money(totals.total)}`
                                        }
                                    />
                                )}
                            </div>
                        </Card>

                        {asking > 0 ? (
                            <>
                                <Button color="secondary" size="lg" className="w-full" onClick={goToQuestion}>
                                    Answer {asking} {asking === 1 ? "question" : "questions"}
                                </Button>
                                <p className="-mt-1 text-center text-sm text-tertiary">Pay once you've answered.</p>
                            </>
                        ) : (
                            <Button color="primary" size="lg" iconLeading={isFree ? CheckCircle : undefined} className="w-full">
                                {isFree ? "Complete order" : `Pay ${money(totals.total)}`}
                            </Button>
                        )}

                        {option === 3 && (
                            <Card className="flex flex-col gap-3 px-5 py-4">
                                <div className="flex items-center gap-2 text-sm font-semibold text-primary">
                                    <Ticket02 className="size-4 text-fg-brand-primary" aria-hidden="true" />
                                    {card.name} #{card.number}
                                </div>
                                <ul className="flex flex-col gap-1 text-sm">
                                    {card.items.map((i) => (
                                        <li key={i.id} className="flex justify-between gap-3">
                                            <span className="truncate text-tertiary">{i.label}</span>
                                            <span className="shrink-0 font-medium text-secondary">{ruleLabel(ruleFor(i, rules))}</span>
                                        </li>
                                    ))}
                                </ul>
                                <Button size="sm" color="secondary" iconLeading={Settings01} className="self-start" onClick={() => setSettings(true)}>
                                    Punch card settings
                                </Button>
                            </Card>
                        )}
                    </div>

                    {/* Right: the lines, each with its punch control, and the totals */}
                    <aside className="flex flex-col gap-5 lg:border-l lg:border-secondary lg:pl-10">
                        <div className="flex flex-col gap-5">
                            {rows.map((r) => (
                                <Line key={r.line.id} row={r}>
                                    {control(r)}
                                </Line>
                            ))}
                        </div>
                        <div className="flex flex-col gap-2.5 border-t border-secondary pt-5 text-sm">
                            <SumRow label={`Subtotal · ${count} items`} value={money(totals.subtotal)} />
                            {totals.credit > 0 && (
                                <SumRow
                                    label={
                                        <span className="flex items-center gap-1.5">
                                            <Ticket02 className="size-4 text-fg-success-secondary" aria-hidden="true" /> Punch card ·{" "}
                                            {punchCount(totals.punches)}
                                        </span>
                                    }
                                    value={`−${money(totals.credit)}`}
                                    tone="credit"
                                />
                            )}
                            <SumRow label="Pickup" value="Free" />
                            <SumRow label="Estimated taxes" value={money(totals.tax)} />
                            <p className="-mt-1 text-xs text-tertiary">Lessons and punched items aren't taxed.</p>
                            <SumRow label="Total" value={money(totals.total)} strong />
                        </div>
                    </aside>
                </div>
            </main>
            <SiteFooter />
            {option === 3 && <SettingsModal isOpen={settings} onOpenChange={setSettings} rules={rules} onRuleChange={setRule} />}
        </div>
    );
};
