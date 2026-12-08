import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import {
    BUCKETS,
    ActivityBooking as BookingScreen,
    CLINIC,
    CancelReturnsPunch as CancelScreen,
    PunchCheckout,
    SIM_CARD,
    SLEEVE,
    ActivitySearch as SearchScreen,
    WalletActivitiesOnly as WalletScreen,
} from "./dec-02-2026-punch-redeem";

/**
 * Dec 2, 2026: redeem punch cards for activities, clinics and products at checkout
 * (WEB-1577, MOB-227, MOB-228). Same scenario, story names and copy as Crane's folder.
 *
 * Simulator Membership #20417 (Simulator Bay · 60 min each, 3 of 5 left, expires Jan 15,
 * 2027) and Golf & Range Card #19581 (Any activity · 60 min each 4 of 5, Large Range Bucket
 * 8 of 10, Short Game Clinic 1 of 2, expires Mar 31, 2027).
 */
const meta: Meta = {
    title: "Reviews/Dec 2 – Redeem punch cards at checkout/Flows",
    id: "dec-02-2026-punch-redeem",
    parameters: { layout: "fullscreen" },
};

export default meta;
type Story = StoryObj;

/** Only the Simulator Membership, down to 1 punch: a 90-minute bay needs 2. */
const SIM_ONE_LEFT = [{ ...SIM_CARD, lines: [{ ...SIM_CARD.lines[0], used: 4 }] }];

/* a · Activity search */

/** Bays show $0 with a "1 punch" tag; pick 1.5 hours and they take 2 punches. */
export const ActivitySearch: Story = {
    name: "a · Activity search · $0 with a punch",
    render: () => <SearchScreen />,
};

/** 1 punch left and 1.5 hours picked: the normal price, with "Needs 2 punches · 1 left". */
export const ActivitySearchNotEnough: Story = {
    name: "a2 · Activity search · not enough punches",
    render: () => <SearchScreen cards={SIM_ONE_LEFT} initialMinutes={90} />,
};

/* b · Activity booking */

/** A 90-minute bay: 2 punches off the Simulator Membership when you reserve, $0 due. */
export const ActivityBooking: Story = {
    name: "b · Activity booking · 90 min, 2 punches",
    render: () => <BookingScreen minutes={90} />,
};

/** The golfer unticked the punch card: the bay is paid by card and nothing is held. */
export const ActivityBookingPayInstead: Story = {
    name: "b2 · Activity booking · pay instead",
    render: () => <BookingScreen minutes={90} payInstead />,
};

/** The course sets the cancellation window (here 48 hours), and the copy follows it. Same example as Crane. */
export const ActivityBookingCancelWindow: Story = {
    name: "b3 · Activity booking · course sets the cancel window",
    render: () => <BookingScreen minutes={90} cancelWindowHours={48} />,
};

/* c, d · Clinic and product checkout */

/** A clinic sign-up: 1 punch off the Golf & Range Card's Short Game Clinic line. */
export const ClinicCheckout: Story = {
    name: "c · Clinic checkout",
    render: () => <PunchCheckout items={[CLINIC]} />,
};

/** Two buckets on the Golf & Range Card, a sleeve no card covers. Total $19.11. */
export const ProductCheckout: Story = {
    name: "d · Product checkout",
    render: () => <PunchCheckout items={[BUCKETS, SLEEVE]} />,
};

/* e · Two cards cover the bay */

/** A 60-minute bay: the Simulator Membership (specific, expires first) is used; the Golf & Range Card is next. */
export const TwoCards: Story = {
    name: "e · Two cards cover it",
    render: () => <BookingScreen minutes={60} />,
};

/* f · Cancel */

/** Cancelled 5 days ahead: both punches go back to the Simulator Membership. */
export const CancelReturnsPunch: Story = {
    name: "f · Cancel returns the punches",
    render: () => <CancelScreen />,
};

/* g · Wallet */

/** A card with only activities and clinics now shows in Wallet › Punch cards. */
export const WalletActivitiesOnly: Story = {
    name: "g · Wallet · activities and clinics only",
    render: () => <WalletScreen />,
};

/* h · Flag off */

/** `course-punch-card-items` off: the same bay with no punch UI at all. */
export const FlagOff: Story = {
    name: "h · Flag off · no punch UI",
    render: () => <BookingScreen minutes={90} flagOn={false} />,
};
