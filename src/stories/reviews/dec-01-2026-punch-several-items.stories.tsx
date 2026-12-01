import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { SeveralItemsCheckout } from "./dec-01-2026-punch-several-items";

/**
 * Dec 1, 2026: one punch card covers several items in the cart, and the golfer wants to punch
 * the range bucket but pay for the lesson. Three options on Fox's Shop checkout, matching
 * Crane's "Dec 1 – Punch cards on several items" (same cart, same names, same totals).
 *
 * The cart: 2 Large Range Buckets ($14 each), a 45-Minute Private with Sam Rivera ($90) and a
 * Titleist Pro V1 Sleeve ($17.99) no card covers. The Golf & Range Card #19581 has Any round
 * (17 of 20), Large Range Bucket (8 of 10) and Any pro · 45 min lesson (3 of 4).
 */
const PHONE_VIEWPORT = {
    options: { phone390: { name: "Phone (390 × 844)", styles: { width: "390px", height: "844px" }, type: "mobile" as const } },
};

const meta: Meta = {
    title: "Reviews/Dec 1 – Punch cards on several items/Options",
    id: "dec-01-2026-punch-several-items",
    parameters: { layout: "fullscreen" },
};

export default meta;
type Story = StoryObj;

/* Option 1 · A switch on each item */

/** Every covered line has its own switch, all on: buckets take 2 punches, the lesson 1. Total $19.11. */
export const Option1Default: Story = {
    name: "Option 1 · default",
    render: () => <SeveralItemsCheckout option={1} />,
};

/** Lesson switched off and the stepper at 1 of 2 buckets: 1 punch, one bucket paid. Total $123.99. */
export const Option1LessonOff: Story = {
    name: "Option 1 · lesson off, 1 of 2 buckets",
    render: () => <SeveralItemsCheckout option={1} initialChoice={{ "l-bucket": 1, "l-lesson": 0 }} />,
};

/* Option 2 · Choose at payment */

/** The punch card is a payment method: 3 punches cover $118.00, the card on file pays $19.11. */
export const Option2Default: Story = {
    name: "Option 2 · default",
    render: () => <SeveralItemsCheckout option={2} />,
};

/** The golfer unchecked the lesson: 2 punches cover $28.00, the card on file pays $109.11. */
export const Option2LessonUnchecked: Story = {
    name: "Option 2 · lesson unchecked",
    render: () => <SeveralItemsCheckout option={2} initialChoice={{ "l-bucket": 2, "l-lesson": 0 }} />,
};

/* Option 3 · Ask for the big ones */

/** Buckets applied on their own; the lesson asks in its line, and the button says Answer 1 question. */
export const Option3Asking: Story = {
    name: "Option 3 · asking about the lesson",
    render: () => <SeveralItemsCheckout option={3} />,
};

/** The golfer chose Pay $90: 2 punches, 3 lesson punches stay on the card. Total $109.11. */
export const Option3PaidLesson: Story = {
    name: "Option 3 · answered Pay $90",
    render: () => <SeveralItemsCheckout option={3} initialAnswered={["l-lesson"]} />,
};

/** Punch card settings: Automatically, Ask me or Pro Shop only for each item. The cart follows. */
export const Option3Settings: Story = {
    name: "Option 3 · settings open",
    render: () => <SeveralItemsCheckout option={3} settingsOpen />,
};

/** Option 3 on a phone: the pay button becomes Answer 1 question and scrolls to the lesson. */
export const Option3Mobile: Story = {
    name: "Option 3 · asking · phone",
    parameters: { viewport: PHONE_VIEWPORT },
    globals: { viewport: { value: "phone390", isRotated: false } },
    render: () => <SeveralItemsCheckout option={3} />,
};
