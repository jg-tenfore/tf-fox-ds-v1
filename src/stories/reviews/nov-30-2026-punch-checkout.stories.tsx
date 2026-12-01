import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { BALLS, BUCKET, BayPunch, PunchCardProfile, ShopPunchCheckout, TeeTimePunch } from "./nov-30-2026-punch-checkout";

/**
 * Nov 30, 2026: using a punch card on Fox, in two flows.
 *  1. At payment: the punched product goes to $0; pay the rest, or complete a $0 order.
 *  2. At booking: golf shows the punch card but punches at check-in; simulator bays use a
 *     punch on reservation (one punch = one reservation).
 * Every story is clickable to its done screen.
 */
const meta: Meta = {
    title: "Reviews/Nov 30 – Checkout Punchcards/Flows",
    id: "nov-30-2026-punch-checkout",
    parameters: { layout: "fullscreen" },
};

export default meta;
type Story = StoryObj;

/* 1 · Pay with a punch card (Shop Checkout › 3. Checkout) */

/** A bucket and a dozen balls: the bucket is punched to $0, the balls are paid by card. */
export const ShopPartial: Story = {
    name: "1a · Checkout · punch + pay the rest",
    render: () => <ShopPunchCheckout lines={[BUCKET, BALLS]} />,
};

/** Only the bucket: the punch covers everything, so there's nothing to pay. */
export const ShopFree: Story = {
    name: "1b · Checkout · $0, complete order",
    render: () => <ShopPunchCheckout lines={[BUCKET]} />,
};

/** Two buckets with one punch left: one is punched, one is paid. */
export const ShopOnePunchLeft: Story = {
    name: "1c · Checkout · more buckets than punches",
    render: () => <ShopPunchCheckout lines={[{ ...BUCKET, qty: 2 }]} punchCard={{ name: "Range Balls — Large Bucket", left: 1, total: 10 }} />,
};

/** The golfer unticks the punch card: the order is paid in full. */
export const ShopPunchOff: Story = {
    name: "1d · Checkout · punch not used",
    render: () => <ShopPunchCheckout lines={[BUCKET, BALLS]} defaultUsePunch={false} />,
};

/** After Complete order on a $0 order: punches left on the card. */
export const ShopDone: Story = {
    name: "1e · Order complete",
    render: () => <ShopPunchCheckout lines={[BUCKET]} initialDone />,
};

/* 2 · Tee time — punched at check-in */

/** The golfer is told they have a punch card; nothing is punched at booking. */
export const TeeTime: Story = {
    name: "2a · Tee time · punch at check-in",
    render: () => <TeeTimePunch />,
};

/** Booked: a reminder to show the punch card at the pro shop. */
export const TeeTimeDone: Story = {
    name: "2b · Tee time booked",
    render: () => <TeeTimePunch initialDone />,
};

/* 3 · Simulator bay — punch on reservation */

/** One punch is used when the bay is reserved; $0 due. */
export const Bay: Story = {
    name: "3a · Simulator bay · 1 punch on reserve",
    render: () => <BayPunch />,
};

/** A member with punches left chooses to pay by card: allowed, and the page says the punches stay. */
export const BayPayByCard: Story = {
    name: "3b · Simulator bay · pay by card, keep punches",
    render: () => <BayPunch initialMethod="card" />,
};

/** All punches used or held by upcoming bookings: the punch option is off, the bay is paid by card. */
export const BayOutOfPunches: Story = {
    name: "3c · Simulator bay · no punches left",
    render: () => (
        <BayPunch
            punchCard={{ name: "Simulator Membership", left: 0, total: 5 }}
            upcoming={[
                { date: "Tue, Dec 2", time: "6:00 PM", bay: "Bay 5" },
                { date: "Thu, Dec 4", time: "7:30 PM", bay: "Bay 1" },
            ]}
        />
    ),
};

/** Reserved with a punch: punches left on the membership. */
export const BayDone: Story = {
    name: "3d · Bay reserved",
    render: () => <BayPunch initialDone />,
};

/* 4 · Profile › Wallet › Punch card */

/** Punches left, a barcode and a code to use at the register, and the punch history. */
export const ProfileRange: Story = {
    name: "4a · Profile · range bucket card",
    render: () => <PunchCardProfile initialCard="range" />,
};

export const ProfileGolf: Story = {
    name: "4b · Profile · green fee card",
    render: () => <PunchCardProfile initialCard="golf" />,
};

/** Upcoming bay bookings show in the history, holding their punch. */
export const ProfileSim: Story = {
    name: "4c · Profile · simulator membership",
    render: () => <PunchCardProfile initialCard="sim" />,
};
