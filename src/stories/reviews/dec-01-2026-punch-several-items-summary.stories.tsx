import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { B, Block, Links, List, SummaryPage } from "./summary-kit";

/** Dec 1, 2026: one punch card, several items in the cart. Kept in sync with Crane. */

const O = "dec-01-2026-punch-several-items--";

function Dec1Summary() {
    return (
        <SummaryPage
            eyebrow="Dec 1, 2026"
            title="Punch cards on several items"
            intro="One punch card can cover several things in a cart. A golfer may want to punch the range bucket but pay for the lesson, and Nov 30's single “Use N punches on this order” checkbox can't do that. Three ways to choose per item, on Fox's Shop checkout. Crane has the same three options under the same names."
            meta={["Shop checkout", "Same cart and totals as Crane", "8 stories"]}
        >
            <Block title="The case">
                <List
                    items={[
                        <>
                            The <B>Golf & Range Card #19581</B> covers Any round (17 of 20 left), Large Range Bucket (8 of 10) and Any pro · 45 min lesson (3 of
                            4). As in Buck, a lesson item has a pro and a length: one punch covers a lesson up to 45 minutes, so a 30 or 45-minute private, not
                            a 60.
                        </>,
                        "The cart: 2 Large Range Buckets ($14 each), a 45-Minute Private with Sam Rivera ($90), and a Titleist Pro V1 Sleeve ($17.99) that no card covers.",
                        "Lines on the same card item share its punches, in cart order. Tax is charged only on what's paid, and lessons aren't taxed.",
                        <>
                            Everything punched: 3 punches, <B>$19.11</B>. Buckets punched, lesson paid: 2 punches, <B>$109.11</B>.
                        </>,
                    ]}
                />
                <Links links={[["nov-30-2026-punch-checkout--shop-partial", "Today (Nov 30): one checkbox for the order"]]} />
            </Block>

            <Block title="1 · A switch on each item">
                <List
                    items={[
                        <>
                            Every covered line in the order summary gets its own <B>Use a punch</B> switch, on by default. The whole-order checkbox is gone.
                        </>,
                        "On, it reads “Punch card · 2 punches” with the card, what's left after this order and the punch dots. Off, it says how many punches are available and what's being paid instead.",
                        <>
                            A line with more than one unit has a <B>Punches on this line</B> stepper, so a golfer can punch 1 of 2 buckets and pay for the
                            other.
                        </>,
                        "Best for: the choice sits right on the item it's about. Trade-off: a long cart gets a switch per line.",
                    ]}
                />
                <Links
                    links={[
                        [`${O}option-1-default`, "Default"],
                        [`${O}option-1-lesson-off`, "Lesson off, 1 of 2 buckets"],
                    ]}
                />
            </Block>

            <Block title="2 · Choose at payment">
                <List
                    items={[
                        <>
                            The punch card becomes a payment method. <B>Pay with</B> shows “Golf & Range Card #19581 · Pick what it pays for” with a checklist
                            of the covered lines: a checkbox, a punch stepper, and what's left after.
                        </>,
                        "A running line reads “2 punches cover $28.00”, then the card on file pays the rest.",
                        "The order summary lines only show the result as a badge.",
                        "Best for: one place to decide how to pay. Trade-off: the choice is away from the items.",
                    ]}
                />
                <Links
                    links={[
                        [`${O}option-2-default`, "Default"],
                        [`${O}option-2-lesson-unchecked`, "Lesson unchecked"],
                    ]}
                />
            </Block>

            <Block title="3 · Ask for the big ones">
                <List
                    items={[
                        "Everyday items (buckets) are punched automatically, with a switch to turn them off. High-value items (lessons) ask in their line: “Use a lesson punch? 3 of 4 left · Use 1 punch / Pay $90”.",
                        <>
                            Until it's answered, the pay button reads <B>Answer 1 question</B> and scrolls to it. The answer can be changed.
                        </>,
                        <>
                            <B>Punch card settings</B> gives each card item Automatically, Ask me or Pro Shop only. Ask me is the default for lessons. A Pro
                            Shop only line is paid online and shows “show your card at the counter”.
                        </>,
                        "Best for: no work for the everyday case, and a clear decision when it's worth $90. Trade-off: one more setting to explain.",
                    ]}
                />
                <Links
                    links={[
                        [`${O}option-3-asking`, "Asking about the lesson"],
                        [`${O}option-3-paid-lesson`, "Answered Pay $90"],
                        [`${O}option-3-settings`, "Settings open"],
                        [`${O}option-3-mobile`, "Asking, on a phone"],
                    ]}
                />
            </Block>

            <Block title="Recommendation (with Crane and Buck)">
                <List
                    items={[
                        "Option 1's per-line switches everywhere, preset by a course rule on each card item: buckets start on, lessons start off and ask, Pro Shop only lines are locked.",
                        "Buck would add “When it's used: Automatically / Ask the golfer / Only at the counter” to each card item, and a punch record per order line (with reversals on refunds and cancellations).",
                    ]}
                />
            </Block>

            <Block title="Still open">
                <List
                    items={[
                        "Which option to take forward.",
                        "Lessons are mostly prepaid through lesson packages today. If a golfer has both a package and a punch card that cover a lesson, which is used first?",
                    ]}
                />
            </Block>
        </SummaryPage>
    );
}

const meta = {
    title: "Reviews/Dec 1 – Punch cards on several items/Summary",
    id: "dec-01-2026-punch-several-items-summary",
    parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Summary: Story = { render: () => <Dec1Summary /> };
