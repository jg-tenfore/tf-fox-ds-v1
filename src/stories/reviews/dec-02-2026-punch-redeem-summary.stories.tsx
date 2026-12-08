import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { B, Block, Links, List, SummaryPage } from "./summary-kit";

/** Dec 2, 2026: redeem punch cards for activities, clinics and products at checkout. In sync with Crane. */

const F = "dec-02-2026-punch-redeem--";

function Dec2Summary() {
    return (
        <SummaryPage
            eyebrow="Dec 2, 2026"
            title="Redeem punch cards at checkout"
            intro="Punch cards can now cover activities, clinics and products, not just rounds (WEB-1407), but nothing spends those punches yet. These screens show how Fox spends them at checkout, for WEB-1577 (Fox and Buck), MOB-227 (Crane iPhone) and MOB-228 (Crane Web). Crane has the same flows, story names and copy, and both use only parts that already exist."
            meta={["WEB-1577 · MOB-227 · MOB-228", "Same scenario and copy as Crane", "10 stories"]}
        >
            <Block title="The case">
                <List
                    items={[
                        <>
                            <B>Simulator Membership #20417</B>: Simulator Bay · 60 min each, 3 of 5 left, expires Jan 15, 2027.
                        </>,
                        <>
                            <B>Golf & Range Card #19581</B>: Any activity · 60 min each (4 of 5), Large Range Bucket (8 of 10) and Short Game Clinic (1 of 2),
                            expires Mar 31, 2027.
                        </>,
                        "A bay at FloGolf Lounge on Sun, Dec 13 at 6:00 PM is $40 for 1 hour or $60 for 1.5 hours. The Short Game Clinic on Mon, Dec 14 is $45.",
                    ]}
                />
            </Block>

            <Block title="How it works (decided Dec 8)">
                <List
                    items={[
                        <>
                            <B>The punch card is a way to pay.</B> This is Dec 1's option 2, which Weston's reviewers preferred. Under Pay with, each card lists
                            what it can pay for as a checklist. Covered items start ticked, which is MOB-227/228's "applied automatically". Unticking an item
                            pays for it instead, which is WEB-1577's explicit choice. A punch is never used without a ticked box.
                        </>,
                        <>
                            <B>Activities are punched when reserved</B>, so a golfer can't book more than they have. They round up by length: on a “60 min each”
                            line, 60 minutes is 1 punch and 90 minutes is 2. A line with no length takes 1 punch per booking.
                        </>,
                        <>
                            <B>Which card:</B> a line for the specific item before an “Any” line, then the soonest expiry. Expired or empty cards are skipped.
                            One booking comes off one card line and is never split.
                        </>,
                        <>
                            <B>Cancelling returns the punches</B> to the same card, with a history row.
                        </>,
                        <>
                            <B>No lessons yet.</B> Buck has no lesson item. Lessons come once it does.
                        </>,
                        <>
                            Behind <B>course-punch-card-items</B>: with it off, checkout looks exactly as it does today.
                        </>,
                    ]}
                />
            </Block>

            <Block title="a · Activity search">
                <List
                    items={[
                        "When a punch covers the bay, each open time shows $0 with the normal price struck through and a “1 punch” or “2 punches” tag. A note above the bays says which card covers them.",
                        "Without enough punches, for example 1.5 hours with 1 punch left, the time shows the normal price with “Needs 2 punches · 1 left”.",
                    ]}
                />
                <Links
                    links={[
                        [`${F}activity-search`, "$0 with a punch"],
                        [`${F}activity-search-not-enough`, "Not enough punches"],
                    ]}
                />
            </Block>

            <Block title="b · Activity booking">
                <List
                    items={[
                        "Pay with shows “Simulator Membership #20417 · Pick what it pays for”, the bay ticked, “Simulator Bay · 60 min each · 1 of 5 left after this”, and “90 min on a 60-min line rounds up to 2 punches”.",
                        "“2 punches held for this booking. They're used when you check in.” and “Cancel at least 24 hours ahead and your punches come back.” The button reads Reserve with 2 punches. The 24 is the course's cancellation window, a course setting: b3 shows a course that sets 48.",
                        "Untick it and the card on file pays $60.00, with “3 of 5 stay on the card”.",
                    ]}
                />
                <Links
                    links={[
                        [`${F}activity-booking`, "90 min, 2 punches"],
                        [`${F}activity-booking-pay-instead`, "Pay instead"],
                        [`${F}activity-booking-cancel-window`, "Course sets the cancel window"],
                    ]}
                />
            </Block>

            <Block title="c, d · Clinics and products">
                <List
                    items={[
                        "A clinic sign-up takes 1 punch off the Golf & Range Card's Short Game Clinic line, leaving 0 of 2, and the order is $0.",
                        "In the shop, two buckets come off the Large Range Bucket line (2 punches cover $28.00). The sleeve isn't covered, so the total is $19.11 with tax on goods only. With more than one, a stepper picks how many to punch.",
                    ]}
                />
                <Links
                    links={[
                        [`${F}clinic-checkout`, "Clinic checkout"],
                        [`${F}product-checkout`, "Product checkout"],
                    ]}
                />
            </Block>

            <Block title="e, f, g, h · Two cards, cancel, wallet, flag off">
                <List
                    items={[
                        "Two cards cover a 1-hour bay. The Simulator Membership is used, because it's for bays specifically and expires first, and the row notes “Golf & Range Card is used after this card”.",
                        "Cancelling 5 days ahead shows “Cancelled · 2 punches returned to Simulator Membership” in the punch history, and the dots go back to 3 of 5.",
                        "A card with only activities and clinics now shows in Wallet › Punch cards, with each item's punches, the register code and the history.",
                        "With the flag off, the same bay has no punch UI at all.",
                    ]}
                />
                <Links
                    links={[
                        [`${F}two-cards`, "Two cards cover it"],
                        [`${F}cancel-returns-punch`, "Cancel returns the punches"],
                        [`${F}wallet-activities-only`, "Wallet, activities only"],
                        [`${F}flag-off`, "Flag off"],
                    ]}
                />
            </Block>

            <Block title="Still open">
                <List
                    items={[
                        "Cancelling (Justin, Dec 8): the course sets a cancellation window and we follow it. Cancel before it and the punches come back; later cancels and no-shows use them. The number always comes from the course (24 hours in these designs). WEB-1577 says any golfer cancel returns the punch, so the ticket needs updating.",
                        "Rounds on WEB-1577 pick the soonest-expiring card and come back on a golfer cancel. Rounds are still punched at check-in, so nothing changes on Fox's tee time screens.",
                    ]}
                />
            </Block>
        </SummaryPage>
    );
}

const meta = {
    title: "Reviews/Dec 2 – Redeem punch cards at checkout/Summary",
    id: "dec-02-2026-punch-redeem-summary",
    parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Summary: Story = { render: () => <Dec2Summary /> };
