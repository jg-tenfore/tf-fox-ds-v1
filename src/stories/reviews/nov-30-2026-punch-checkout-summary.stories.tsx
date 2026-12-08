import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { B, Block, Links, List, SummaryPage } from "./summary-kit";

/** Nov 30, 2026: how a punch card shows up when it's used on Fox. */

const F = "nov-30-2026-punch-checkout--";

function Nov30Summary() {
    return (
        <SummaryPage
            eyebrow="Nov 30, 2026"
            title="Checkout punchcards: using a punch card on Fox"
            intro="Two flows. At payment, a punch zeroes out the product it covers and the golfer pays the rest, or completes a $0 order. At booking, golf only tells the golfer they have a punch card (the pro shop punches at check-in), while simulator bays use a punch on reservation so a member can't book more than they have."
            meta={["Built on Shop Checkout, Tee Time Checkout and FloGolf", "One punch = one reservation for bays", "15 stories"]}
        >
            <Block title="1 · Punch card at payment">
                <List
                    items={[
                        <>
                            A new <B>Punch card</B> section sits above Payment when a card covers something in the order. It shows the card, punches left, and a
                            checkbox (on by default) like “Use 1 punch on this order”.
                        </>,
                        <>
                            In the summary, the punched line shows its price struck through, <B>$0.00</B>, and a “1 punch used” badge. A{" "}
                            <B>Punch card · 1 punch</B> line takes the value off, and tax is charged only on what's left.
                        </>,
                        <>
                            If something is still owed, the button reads <B>Pay $X</B>. If the punch covers everything, Payment becomes “Nothing to pay” and the
                            button reads <B>Complete order</B>, with no card needed.
                        </>,
                        "With more eligible items than punches, the punches go on as many as they cover and the rest are paid.",
                        "The done screen shows the punch card with the new count.",
                    ]}
                />
                <Links
                    links={[
                        [`${F}shop-partial`, "Punch + pay the rest"],
                        [`${F}shop-free`, "$0 · Complete order"],
                        [`${F}shop-one-punch-left`, "More buckets than punches"],
                        [`${F}shop-punch-off`, "Punch not used"],
                        [`${F}shop-done`, "Order complete"],
                    ]}
                />
            </Block>

            <Block title="2 · Tee time: punched at check-in">
                <List
                    items={[
                        <>
                            Checkout shows <B>“You have a 10-Round Green Fee Card”</B> with punches left and a “Redeemed at check-in” badge, and explains that
                            nothing is punched when you book.
                        </>,
                        "The booking summary keeps the green fee, adds “Or 1 punch from your card, at check-in”, and shows $0.00 due today.",
                        "The confirmation reminds the golfer to show the punch card's barcode at the pro shop.",
                    ]}
                />
                <Links
                    links={[
                        [`${F}tee-time`, "Tee time checkout"],
                        [`${F}tee-time-done`, "Tee time booked"],
                    ]}
                />
            </Block>

            <Block title="3 · Simulator bay: punched on reservation">
                <List
                    items={[
                        <>
                            <B>Pay with</B> offers the membership punch card first (“Uses 1 punch”) or a card. With the punch, $0 is due and the button
                            reads <B>Reserve with 1 punch</B>.
                        </>,
                        <>
                            A <B>1 punch per 60 min; longer bookings round up</B> panel shows the punches as dots and lists upcoming bookings that already hold
                            some, so it's clear why the count is what it is. This bay is 1 hour, so it uses 1 punch.
                        </>,
                        "With no punches left, the punch option is off, the bay can be paid by card, and “Buy more punches” is offered.",
                    ]}
                />
                <Links
                    links={[
                        [`${F}bay`, "Bay · 1 punch on reserve"],
                        [`${F}bay-pay-by-card`, "Pay by card, keep punches"],
                        [`${F}bay-out-of-punches`, "No punches left"],
                        [`${F}bay-done`, "Bay reserved"],
                    ]}
                />
            </Block>

            <Block title="4 · Profile and receipts">
                <List
                    items={[
                        <>
                            <B>Wallet › Punch cards</B> has a page for each card: punches left as a number and as dots (used, held by an upcoming booking,
                            left), <B>Use at the register</B> with a UPC barcode and the same 12 digits to key in, and <B>Punch history</B>: each punch bought,
                            used, held or returned, where, the order or register, and the balance after.
                        </>,
                        <>
                            <B>Receipts</B> carry the same: the order-complete screen shows the punch used, the balance and the barcode and code for pickup, and
                            the tee time confirmation shows the barcode and code for check-in.
                        </>,
                    ]}
                />
                <Links
                    links={[
                        [`${F}profile-range`, "Profile · range bucket"],
                        [`${F}profile-golf`, "Profile · green fee card"],
                        [`${F}profile-sim`, "Profile · simulator membership"],
                        [`${F}shop-done`, "Receipt · order complete"],
                        [`${F}tee-time-done`, "Receipt · tee time booked"],
                    ]}
                />
            </Block>

            <Block title="Decided (Nov 30)">
                <List
                    items={[
                        "A punch is applied automatically at checkout. The golfer can turn it off and pay instead.",
                        "Out of punches on an activity: the golfer pays by card for the booking, with a link to buy more punches.",
                        "The course sets the cancellation window (24 hours at FloGolf). Cancel a bay booked with a punch before it and the punch comes back. Later than that, or a no-show, uses it. This shows at booking and on the confirmation.",
                        "Simulator bays: 1 punch per 60 min; longer bookings round up (Dec 2, WEB-1577). This bay is 1 hour, so it uses 1.",
                        "No QR codes (Dec 1): wherever a code is shown, it's the UPC barcode and the 12 digits only.",
                        'The register code is fixed per card, not one-time: "49" + the card number padded to 9 digits + the UPC check digit, shown as a UPC-A barcode and 12 digits in fours (card 4821 → 4900 0004 8216). It\'s the same formula as Crane.',
                        "Members can always pay instead of using a punch. Whenever something in the order or reservation qualifies for a punch card they have, checkout shows what's left and lets them choose; paying keeps the punches.",
                    ]}
                />
            </Block>

            <Block title="Still open">
                <List
                    items={[
                        "Tee times for more than one player: can the host's punch card cover guests' rounds at check-in?",
                        "A bay paid by card while punches remain: does it get the same refund window as a punch? (Crane assumes yes.)",
                    ]}
                />
            </Block>
        </SummaryPage>
    );
}

const meta = {
    title: "Reviews/Nov 30 – Checkout Punchcards/Summary",
    id: "nov-30-2026-punch-checkout-summary",
    parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Summary: Story = { render: () => <Nov30Summary /> };
