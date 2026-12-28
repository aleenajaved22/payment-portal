import { getSubscription } from './subscriptionMock';

/**
 * Forward-looking facts for the "nothing owed" dashboard state.
 *
 * Once the balance is zero, the questions a customer has stop being "what do I
 * owe" and become: did it go through, when is the next bill, will it charge on
 * its own, and is every property covered. This mock answers those per site, and
 * reuses the subscription model so plan amounts agree with the PlanCard.
 */

const DAY = 86400000;

function daysFromNow(days, now = new Date()) {
  const date = new Date(now);
  date.setHours(0, 0, 0, 0);
  return new Date(date.getTime() + days * DAY);
}

const SITE_FACTS = {
  'KFC Owen Tech': { autopay: true, nextVisitIn: 9 },
  'KFC Lakeview': { autopay: true, nextVisitIn: 28 },
  'KFC Fremont': { autopay: false, nextVisitIn: 13 },
};

export const ALL_SITES = Object.keys(SITE_FACTS);

/** One row per property: plan, how it is collected, and what comes next. */
export function getSiteBilling(sites = [], now = new Date()) {
  const scope = sites.length ? ALL_SITES.filter((site) => sites.includes(site)) : ALL_SITES;

  return scope.map((site) => {
    const facts = SITE_FACTS[site];
    const sub = getSubscription(site, now);
    const nextVisit = daysFromNow(facts.nextVisitIn, now);

    let nextBill;
    if (sub.planType === 'recurring' && sub.nextCharge) {
      nextBill = { date: sub.nextCharge.date, amount: sub.nextCharge.amount, estimate: false };
    } else {
      // Per-service sites are billed after the visit; estimate from history.
      const history = sub.serviceHistory ?? [];
      const avg = history.length ? history.reduce((sum, entry) => sum + entry.amount, 0) / history.length : 0;
      nextBill = {
        date: new Date(nextVisit.getTime() + 3 * DAY),
        amount: Math.round(avg / 10) * 10,
        estimate: true,
      };
    }

    return {
      site,
      autopay: facts.autopay,
      planLabel: sub.planType === 'recurring' ? `${sub.cadence} plan` : 'Billed per visit',
      nextVisit,
      nextBill,
    };
  });
}

/** Twelve months of payments, oldest first; the current month carries `extra`. */
export function getPaymentHistory(extra = 0, now = new Date()) {
  const base = [6120, 4880, 7340, 5210, 6950, 3980, 7420, 6610, 5530, 8040, 6290];
  return base.concat(4150 + extra).map((amount, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() - (11 - index), 1);
    return {
      key: `${date.getFullYear()}-${date.getMonth()}`,
      label: date.toLocaleDateString('en-US', { month: 'narrow' }),
      fullLabel: date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
      amount,
    };
  });
}

export const ACCOUNT_STANDING = {
  onTimeRate: 0.91,
  avgDaysToPay: 6,
  invoicesPaidThisYear: 41,
};

export function formatShortDate(date) {
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function daysUntil(date, now = new Date()) {
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  return Math.round((date.getTime() - start.getTime()) / DAY);
}
