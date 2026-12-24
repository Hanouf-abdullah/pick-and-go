/** Loyalty rules (Phase 2 §2.2: +20 points per order). */
export const POINTS_PER_ORDER = 20;
/** "Use my points (50 points = 5 SAR)" — Figma payment screen. */
export const REDEEM_POINTS = 50;
export const REDEEM_VALUE_SAR = 5;
export const STARTING_POINTS = 120;

export const REWARDS = [
  { points: 50, title: "5 SAR off your order", description: "Switch on at the payment step" },
  { points: 200, title: "Free hot drink", description: "Any coffee" },
  { points: 400, title: "Free meal", description: "Any sandwich" },
];

/**
 * Demo speed for order tracking: 1 real second = DEMO_SPEED simulated seconds.
 * An 8-minute order becomes ready in ~40 seconds so the flow can be shown live.
 */
export const DEMO_SPEED = 12;
/** Simulated minutes spent in "Order received" before preparation starts. */
export const RECEIVED_MINUTES = 1;
