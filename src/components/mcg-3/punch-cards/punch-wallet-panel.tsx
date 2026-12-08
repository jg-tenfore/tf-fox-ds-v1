"use client";

/**
 * The wallet's punch cards (Dec 2 punch redeem): one card at a time, its lines with
 * dots, the register code, and its history. Each line has the button that uses it:
 * bays go to `/activities`, the bucket and clinic lines put the scenario item in the cart.
 */
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/base/buttons/button";
import { Chip, PunchCardSummary } from "@/stories/reviews/dec-02-2026-punch-redeem";
import { PunchLedger, RegisterCode } from "@/stories/reviews/nov-30-2026-punch-checkout";
import { Panel } from "../account/account-ui";
import { useSession } from "../session";
import { SCENARIO_CART_LINES, usePunchCards } from "./punch-cards";

export const PunchWalletPanel = () => {
    const router = useRouter();
    const session = useSession();
    const { cards, history } = usePunchCards();
    const [activeId, setActiveId] = useState(cards[0]?.id);
    const card = cards.find((c) => c.id === activeId) ?? cards[0];
    if (!card) return null;

    return (
        <Panel title="Punch cards" sub="Pay with them at checkout. What a card covers starts checked, and you can uncheck anything to pay by card.">
            <div className="flex flex-col gap-5">
                <div className="flex flex-wrap gap-2">
                    {cards.map((c) => (
                        <Chip key={c.id} active={c.id === card.id} onClick={() => setActiveId(c.id)}>
                            {c.name}
                        </Chip>
                    ))}
                </div>

                <PunchCardSummary
                    card={card}
                    lineAction={(line) => {
                        const left = line.total - line.used;
                        if (line.kind === "activity") {
                            return (
                                <Button href="/activities" size="sm" color="secondary" isDisabled={left === 0}>
                                    Book a bay
                                </Button>
                            );
                        }
                        const cartLine = SCENARIO_CART_LINES[line.id];
                        if (!cartLine) return null;
                        return (
                            <Button
                                size="sm"
                                color="secondary"
                                isDisabled={left === 0}
                                onClick={() => {
                                    session.addToCart(cartLine);
                                    router.push("/cart");
                                }}
                            >
                                {line.kind === "clinic" ? "Sign up" : `Add ${cartLine.qty} to cart`}
                            </Button>
                        );
                    }}
                />

                <RegisterCode
                    cardName={card.name}
                    cardNo={card.number}
                    caption="Bays and clinics are punched when you book online. Show this at the counter to check in or to pay for range buckets."
                />

                <div className="rounded-xl px-4 ring-1 ring-secondary ring-inset">
                    <PunchLedger entries={history[card.id]} />
                </div>
            </div>
        </Panel>
    );
};
