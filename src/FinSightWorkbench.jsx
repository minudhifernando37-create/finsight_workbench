/*
  FinSight PM Workbench
  Single-file React component. Needs: react, lucide-react, Tailwind CSS (v3 or v4).
  Competitor facts: public sources, checked December 2026.
  Client tickets, reach figures and metric baselines: synthetic, written for this case study.
*/
import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight, Check, Copy, ExternalLink, FileText, Info, ListOrdered, Plus,
  Radar, RotateCcw, Search, Trash2, TriangleAlert, X,
} from "lucide-react";

/* ------------------------------------------------------------------ data */

const TABS = [
  { id: "radar", label: "1. Market & Competitor Radar", stage: "Discovery", Icon: Radar },
  { id: "rice", label: "2. Client Feedback & RICE Engine", stage: "Prioritization", Icon: ListOrdered },
  { id: "case-study", label: "3. Product Case Study & Trade-Offs", stage: "Executive Summary", Icon: FileText },
];

const CAPS = [
  { id: "token", label: "Tokenized Settlement" },
  { id: "fx", label: "24/7 Cross-Border FX" },
  { id: "api", label: "API Treasury Connectivity" },
  { id: "custody", label: "Institutional Crypto Custody" },
];

const LEVELS = ["None found", "Outside APAC", "Limited or pilot", "Live in HK or SG"];

const PERSONAS = [
  {
    id: "am", label: "Hong Kong Asset Manager",
    weights: { token: 0.4, fx: 0.2, api: 0.3, custody: 0.1 },
    critical: ["token", "api"], matrix: ["reg", "api"], space: "mmf",
    need: "Runs SFC-authorized funds. Needs subscription cash and fund units to settle together, and needs the fund administrator to see both without a spreadsheet.",
  },
  {
    id: "mnc", label: "APAC Multinational Corporate Treasurer",
    weights: { token: 0.2, fx: 0.4, api: 0.35, custody: 0.05 },
    critical: ["fx", "api"], matrix: ["rt", "api"], space: "sweep",
    need: "Funds eight to fifteen entities from a Hong Kong or Singapore treasury center. Needs HKD, RMB and USD to move after local cut-offs, straight from the treasury management system.",
  },
  {
    id: "daf", label: "Institutional Digital Asset Fund",
    weights: { token: 0.15, fx: 0.3, api: 0.1, custody: 0.45 },
    critical: ["custody", "fx"], matrix: ["reg", "rt"], space: "webhook",
    need: "Trades through the weekend. Needs a custodian its auditor and the SFC will accept, plus fiat that moves when exchanges are open and banks are not.",
  },
];

const CATEGORIES = ["All", "Global Custodians", "Regional APAC Banks", "Fintech Challengers"];

const PLAYERS = [
  {
    id: "bny", name: "BNY", unit: "Digital Assets & Treasury Services", cat: "Global Custodians",
    caps: {
      token: [1, "On-chain deposit balances since Jan 2026, starting with collateral and margin"],
      fx: [1, "Exploring 24/7 treasury and FX with Ant International (MoU, Nov 2026)"],
      api: [2, "Treasury APIs, onboarded through the bank"],
      custody: [1, "Bitcoin and ether custody in the US and Abu Dhabi"],
    },
    segment: "Asset managers, broker-dealers and banks that clear USD through BNY",
    reg: ["Partial", "Licensed bank branches in Hong Kong and Singapore. No public Hong Kong launch of its digital asset products found."],
    rt: ["Partial", "Mirrored deposits settle in near real time between participating clients."],
    api: ["Partial", "Broad API catalog, but access starts with a relationship manager."],
    edge: "Close to $60 trillion in custody, so cash, collateral and fund servicing already sit in one place.",
    src: "https://www.bny.com/corporate/global/en/about-us/newsroom/company-news/bny-extends-digital-cash-capabilities-for-institutional-clients.html",
  },
  {
    id: "jpm", name: "J.P. Morgan", unit: "Kinexys", cat: "Global Custodians",
    caps: {
      token: [3, "Blockchain Deposit Accounts in eight currencies"],
      fx: [3, "On-chain FX including HKD, RMB and SGD since June 2026"],
      api: [3, "Public developer portal with self-service event subscriptions"],
      custody: [0, "Relies on third-party custodians for pledged crypto"],
    },
    segment: "Large multinationals and payment companies with J.P. Morgan operating accounts",
    reg: ["Strong", "Licensed bank in both cities. Co-founded Partior and took part in MAS Project Guardian."],
    rt: ["Strong", "Near real time, 24/7, between accounts inside the J.P. Morgan network."],
    api: ["Strong", "Clients set callback URLs, OAuth and retry rules themselves."],
    edge: "Scale: more than $7 billion a day over Kinexys, and by its own account the widest currency list of any bank chain.",
    src: "https://www.jpmorgan.com/payments/newsroom/kinexys-apac-blockchain-deposit-accounts",
  },
  {
    id: "hsbc", name: "HSBC", unit: "Orion & Global Liquidity", cat: "Regional APAC Banks",
    caps: {
      token: [3, "Tokenised Deposit Service live in six markets"],
      fx: [2, "24/7 transfers in HKD, CNH, SGD, USD and others, mostly inside HSBC"],
      api: [3, "Real-time balance, payment and credit-notification APIs"],
      custody: [2, "Tokenized securities and fund units in Hong Kong, not crypto"],
    },
    segment: "Hong Kong and mainland corporates, and public-sector and bank bond issuers",
    reg: ["Strong", "HKMA-licensed stablecoin issuer since April 2026 and an EnsembleTX participating bank."],
    rt: ["Strong", "24/7 inside HSBC. First live cross-bank transfer on EnsembleTX in Nov 2025."],
    api: ["Partial", "ISO 20022 formats and a sandbox. Event delivery is documented less deeply than payments."],
    edge: "Orion issued Hong Kong's government digital bonds, so issuance and the cash leg sit with one bank.",
    src: "https://www.hsbc.com/who-we-are/hsbc-and-digital/hsbc-and-digital-assets-and-currencies",
  },
  {
    id: "scb", name: "Standard Chartered", unit: "Zodia Custody & Libeara", cat: "Regional APAC Banks",
    caps: {
      token: [3, "Tokenised Deposits open to Hong Kong corporates since 2 Nov 2026"],
      fx: [2, "24/7 transfers in HKD, CNH and USD in Hong Kong, SGD and USD in Singapore"],
      api: [2, "Treasury APIs, onboarded through the bank"],
      custody: [3, "Bank custody live in Hong Kong. Zodia acquisition signed Oct 2026, pending approval"],
    },
    segment: "Digital asset businesses, fund issuers and corporates on Asia, Africa and Middle East corridors",
    reg: ["Strong", "Largest shareholder in Anchorpoint, a licensed HKD stablecoin issuer. EnsembleTX participating bank."],
    rt: ["Strong", "Interbank legs settle 24/7 in central bank money under the HKMA's EnsembleTX pilot."],
    api: ["Partial", "Coverage is wide, though custody, tokenization and cash still arrive as separate integrations."],
    edge: "The only one of the six pairing crypto custody with tokenized deposits, fund tokenization and a stablecoin stake in Hong Kong.",
    src: "https://www.sc.com/en/press-release/standard-chartered-launches-tokenised-deposits-in-hong-kong/",
  },
  {
    id: "stt", name: "State Street", unit: "Digital", cat: "Global Custodians",
    caps: {
      token: [1, "Digital Asset Platform launched Jan 2026. Fund servicing starts in Luxembourg"],
      fx: [0, "No public 24/7 offer found"],
      api: [2, "Data and servicing APIs aimed at investment operations"],
      custody: [1, "Platform built with Taurus, rolling out outside APAC first"],
    },
    segment: "Asset owners, ETF issuers and fund managers",
    reg: ["Partial", "Licensed bank branches in Hong Kong and Singapore. No public APAC digital launch found."],
    rt: ["Limited", "Tokenized cash products are on the roadmap."],
    api: ["Partial", "Strong for fund data, thin for treasury operations."],
    edge: "Fund administration depth: it can service tokenized and traditional share classes in one operating model.",
    src: "https://investors.statestreet.com/investor-news-events/press-releases/news-details/2026/State-Street-Launches-Digital-Asset-Platform-to-Power-Tokenized-Finance/",
  },
  {
    id: "awx", name: "Airwallex", unit: "APAC Cross-Border Infrastructure", cat: "Fintech Challengers",
    caps: {
      token: [0, "None found"],
      fx: [2, "24/7 local payouts in some markets. FX conversions still follow cut-offs"],
      api: [3, "Self-serve sandbox, webhooks and event replay"],
      custody: [0, "None found"],
    },
    segment: "Digital-first companies and platforms, moving up into mid-market treasury",
    reg: ["Partial", "Hong Kong money service operator, SFC Types 4 and 9, MAS major payment institution. Not a bank."],
    rt: ["Partial", "Fast on local rails. Balances are safeguarded funds, not deposits."],
    api: ["Strong", "Clients can inspect delivery status and re-trigger failed events themselves."],
    edge: "Developer experience: the benchmark that corporate API teams now hold their banks to.",
    src: "https://www.airwallex.com/docs/developer-tools/webhooks/webhooks-overview",
  },
];

const MATRIX_COLS = [
  { id: "segment", label: "Target Segment" },
  { id: "reg", label: "HKMA / MAS Regulatory Readiness" },
  { id: "rt", label: "Real-Time Settlement" },
  { id: "api", label: "API Developer Experience" },
  { id: "edge", label: "Core Differentiator" },
];

const SPACES = [
  {
    id: "mmf", title: "Bridge operating cash and tokenized money market funds",
    today: "The SFC now authorizes HKD tokenized money market funds, some with 24/7 secondary trading, and EnsembleTX can settle the cash leg.",
    gap: "Treasurers still subscribe fund by fund. No public offer was found that moves idle balances in and back out against a payment forecast and an investment policy.",
  },
  {
    id: "sweep", title: "Automate HKD/RMB cross-border sweeps",
    today: "Kinexys, HSBC and Standard Chartered all move HKD and offshore RMB around the clock. China opened its new cash pooling regime nationwide on 14 September 2026.",
    gap: "The rail does not know the rulebook. No public offer was found that checks pooling quotas before money crosses the border, so that step stays manual and sweeps wait for office hours.",
  },
  {
    id: "webhook", title: "Give institutions self-serve webhook observability",
    today: "Airwallex lets clients inspect and re-trigger events. J.P. Morgan lets them manage subscriptions and retry rules.",
    gap: "The bank documentation reviewed shows no replay console with dual approval, an audit trail and a link from each event to its payment reference.",
  },
];

const FEATURES = [
  {
    id: "webhook", name: "Webhook observability console", short: "Webhook console", space: true,
    summary: "Search, replay and audit every payment event without raising a ticket",
    base: { reach: 150, impact: 2, conf: 85, effort: 9 },
    problem: "When a payment event fails to arrive, clients cannot tell whether the bank never sent it, their firewall dropped it, or their code rejected it. They open a ticket, wait about a day, and reconcile by hand in the meantime. Some then pay twice.",
    persona: "Treasury technology lead at an APAC multinational or digital asset fund. Owns the bank integration and is on call when ERP postings stop.",
    stories: [
      "As an integration engineer, I can search events by UETR, end-to-end ID or time window, so I can find a missing status in under a minute.",
      "As an integration engineer, I can replay one event or a failed batch with the original event ID, so my system can ignore duplicates safely.",
      "As a treasury controller, I must approve any replay that touches more than 100 payment events, so recovery follows dual control.",
      "As an auditor, I can export 13 months of delivery attempts and replays with user and timestamp.",
    ],
    tradeoffs: [
      "Replay only, no payload editing. Editing would answer some requests but break the audit trail.",
      "Status and payment events first. Balance events wait, because they are high volume and stale within minutes.",
      "At-least-once delivery with stable IDs. Exactly-once would double the effort and still depend on client code.",
    ],
    kpis: [
      "Failed or unacknowledged events fall from 3.8% to 1.5% within two quarters",
      "Median time to diagnose a missing event falls from 26 hours to 15 minutes",
      "60% of API clients use search or replay within 90 days",
      "Guardrail: zero duplicate payments traced to a replay",
    ],
  },
  {
    id: "liquidity", name: "Real-time liquidity and reconciliation feed", short: "Liquidity feed", space: false,
    summary: "One ISO 20022 feed for balances and entries across currencies and entities",
    base: { reach: 190, impact: 2.5, conf: 80, effort: 18 },
    problem: "Treasurers start the day by downloading balances from several portals and end it matching CSV files to the ledger. The two complaints look separate, but both come from the same gap: no normalized intraday feed of balances and booked entries.",
    persona: "Regional treasurer or fund operations manager with accounts in five or more currencies across Hong Kong, Singapore and mainland China.",
    stories: [
      "As a treasurer, I can see available, ledger and projected balances by entity and currency as of the last five minutes.",
      "As a reconciliation analyst, I receive camt.054 entries with the original remittance data intact, so receipts match without manual lookup.",
      "As a treasury manager, I can set a minimum balance per account and get an alert before the CHATS cut-off.",
      "As a systems owner, I can send the same feed to SAP, Kyriba or a data warehouse without a custom mapping for each market.",
    ],
    tradeoffs: [
      "Own-bank accounts first. Multi-bank aggregation is what clients ask for, but it needs third-party consents and triples the test matrix.",
      "Five-minute freshness, not streaming. No ticket in the sample needs faster.",
      "ISO 20022 only, with a converter for MT940 clients, so there is one data model to support.",
    ],
    kpis: [
      "Auto-match rate on incoming receipts rises from 71% to 92%",
      "45% of multi-currency clients connect the feed within two quarters",
      "Manual statement downloads per client fall by 70%",
      "Guardrail: balance freshness stays within five minutes for 99.5% of business hours",
    ],
  },
  {
    id: "sso", name: "Federated SSO and entitlements", short: "SSO & access", space: false,
    summary: "SAML and OIDC sign-in, SCIM provisioning and self-serve signer changes",
    base: { reach: 110, impact: 1, conf: 90, effort: 8 },
    problem: "Every user carries a separate bank login and token. Joiners wait days for access, and leavers stay active until someone remembers to send a form. That fails client access reviews and slows activation of every other product.",
    persona: "Client system administrator and the information security reviewer who signs off bank portals.",
    stories: [
      "As a system administrator, I can connect Microsoft Entra ID or Okta through SAML 2.0 or OIDC and test it before go-live.",
      "As a security reviewer, I know that removing someone from our directory removes bank access within 15 minutes through SCIM.",
      "As a treasurer, I can add a payment approver with two existing approvers signing off, without a paper mandate for view-only roles.",
    ],
    tradeoffs: [
      "Payment approval keeps the bank's own second factor. Federating that too would be smoother but shifts fraud liability.",
      "Signing mandates stay with the bank. Only view and prepare roles become self-serve in the first release.",
      "Two identity providers at launch cover most of the base. The rest follow on request.",
    ],
    kpis: [
      "Median user setup time falls from 6 days to 1 day",
      "Leavers removed within 15 minutes for 99% of federated clients",
      "Login and token tickets fall by 50%",
      "Guardrail: no increase in unauthorized payment attempts",
    ],
  },
  {
    id: "sweep", name: "Quota-aware HKD/RMB sweeps", short: "HKD/RMB sweeps", space: true,
    summary: "Rules that check cross-border pooling limits, then move and convert the cash",
    base: { reach: 65, impact: 3, conf: 60, effort: 30 },
    problem: "Surplus RMB sits onshore while the Hong Kong treasury center borrows HKD overnight. The payment rails run 24/7, but staff check pooling quotas by hand and the FX leg misses the window, so cash arrives a day late.",
    persona: "Regional treasurer of a multinational that qualifies for China's cross-border cash pooling regime and runs its treasury center in Hong Kong.",
    stories: [
      "As a treasurer, I can set target balances and a floor per entity, and sweeps run on schedule or on threshold.",
      "As a treasurer, I can see remaining external debt and overseas lending quota before a sweep is released.",
      "As a compliance officer, I receive the purpose code and supporting record for every cross-border leg.",
      "As a dealer, I can set the HKD/CNH rate tolerance beyond which a sweep waits for approval.",
    ],
    tradeoffs: [
      "Scheduled and threshold sweeps before predictive ones. Forecasting is attractive but hard to defend to a regulator on day one.",
      "Own-bank RMB rails first. Cross-bank settlement waits for volume on EnsembleTX and Swift's ledger.",
      "Hong Kong to mainland only. Singapore adds a second rulebook for a fraction of the demand.",
    ],
    kpis: [
      "35% of eligible treasury clients run at least one live sweep rule within 12 months",
      "Average idle onshore RMB per adopting client falls by 40%",
      "90% of sweeps complete without manual touch",
      "Guardrail: zero quota breaches",
    ],
  },
  {
    id: "mmf", name: "Tokenized money market fund bridge", short: "MMF bridge", space: true,
    summary: "Invests idle HKD and USD in tokenized funds, redeems before payments fall due",
    base: { reach: 30, impact: 3, conf: 50, effort: 54 },
    problem: "Operating balances earn little overnight because fund cut-offs fall before the treasurer knows the closing position. Tokenized funds remove the cut-off, but they bring a wallet, a custodian and a separate approval path.",
    persona: "Treasurer or asset manager with more than US$50 million in average idle HKD and USD and an approved money market fund policy.",
    stories: [
      "As a treasurer, I can set the cash buffer to keep, and anything above it is invested in approved funds.",
      "As a treasurer, I can redeem into my operating account in time for a same-day payment, including on a public holiday.",
      "As an investment committee member, I can cap exposure by fund, manager and share of the fund's assets.",
      "As an auditor, I can trace each fund unit from subscription to redemption against the bank ledger.",
    ],
    tradeoffs: [
      "Distribute third-party SFC-authorized funds. Launching our own adds margin but also a year of approvals.",
      "The bank holds the tokens for clients. Self-custody suits digital asset funds but stops most corporates at policy review.",
      "HKD and USD only. Tokenized RMB funds exist, but redemption depth is unproven.",
    ],
    kpis: [
      "US$400 million average invested balance within 12 months of launch",
      "99% of redemptions credited within 10 minutes",
      "Eight clients past investment-committee approval before full build starts",
      "Guardrail: no client payment missed because of a late redemption",
    ],
  },
];

const THEMES = {
  "Webhook and API errors": "webhook",
  "Liquidity visibility": "liquidity",
  "Manual reconciliation": "liquidity",
  "FX settlement delays": "sweep",
  "SSO and access": "sso",
  "Idle cash yield": "mmf",
};
const SEVERITIES = ["Blocker", "Major", "Minor"];
const SEGMENTS = ["Corporate treasurer", "Asset manager", "Digital asset fund"];
const CT = SEGMENTS[0], AM = SEGMENTS[1], DF = SEGMENTS[2];
const [T_API, T_LIQ, T_REC, T_FX, T_SSO, T_MMF] = Object.keys(THEMES);

const TICKETS = [
  ["CT-04", CT, T_API, "Blocker", "28 Nov", "Payment status webhooks stopped for 3 hours on month-end. We re-sent 41 supplier payments and 6 went out twice."],
  ["DF-02", DF, T_API, "Blocker", "27 Nov", "Credit notification for a USD 12m subscription arrived 19 hours late. We could not release fund units over the weekend."],
  ["CT-11", CT, T_REC, "Blocker", "26 Nov", "Auditors flagged our manual CSV upload from bank to SAP as a key control weakness. We need a direct feed before year-end."],
  ["AM-03", AM, T_LIQ, "Major", "25 Nov", "No single view of HKD, USD and CNH cash across 14 sub-funds. The dealing desk gets a spreadsheet at 10:30 and trades on it until 4pm."],
  ["CT-07", CT, T_FX, "Blocker", "24 Nov", "HKD/CNH conversion booked at 4:40pm settled next day. Our Shenzhen entity missed payroll funding."],
  ["CT-02", CT, T_SSO, "Major", "24 Nov", "Six hardware tokens for one treasury analyst. She is locked out about twice a month."],
  ["CT-15", CT, T_API, "Major", "21 Nov", "We get a 429 with no Retry-After header when we poll balances for 60 accounts. Support told us to poll less."],
  ["AM-06", AM, T_REC, "Major", "20 Nov", "Subscription receipts arrive with the investor reference cut to 16 characters. Two people match them by hand every morning."],
  ["CT-04", CT, T_LIQ, "Major", "20 Nov", "Intraday balance on the portal lags FPS credits by up to 45 minutes, so we hold an extra HKD 30m buffer."],
  ["DF-05", DF, T_FX, "Major", "19 Nov", "USD to HKD is unavailable from Friday night to Monday morning. We prefund exchanges with 1.5 days of margin to cover it."],
  ["CT-09", CT, T_API, "Blocker", "18 Nov", "The mTLS certificate rotated without notice and every callback failed until our team found the bulletin. Nine hours down."],
  ["AM-01", AM, T_SSO, "Blocker", "18 Nov", "Internal audit will not renew the portal without SAML. Two leavers still had active logins after 30 days."],
  ["CT-12", CT, T_FX, "Major", "17 Nov", "RMB payment to Suzhou was held two days for a purpose code query. Nobody told us until the supplier called."],
  ["CT-06", CT, T_LIQ, "Blocker", "14 Nov", "We went overdrawn in SGD while sitting on USD 9m in Hong Kong. Nothing showed both positions together."],
  ["DF-02", DF, T_API, "Major", "13 Nov", "Events arrive out of order. A 'settled' status landed before 'accepted' and our ledger rejected both."],
  ["AM-08", AM, T_MMF, "Major", "12 Nov", "We would hold tokenized fund units for collateral, but redemption proceeds must reach our operating account the same day."],
  ["CT-03", CT, T_REC, "Major", "12 Nov", "Bank fees are netted from incoming wires, so 1 in 8 receipts fails auto-match in Oracle."],
  ["CT-11", CT, T_LIQ, "Major", "11 Nov", "Cash forecast needs balances from 9 entities by 9am. We log in to 4 regional portals to get them."],
  ["CT-14", CT, T_SSO, "Minor", "10 Nov", "Adding a view-only user took 8 working days and a wet-ink form."],
  ["CT-07", CT, T_FX, "Major", "7 Nov", "Our RMB pool sweep is a manual instruction because quota usage sits in a spreadsheet in Shanghai."],
  ["DF-04", DF, T_API, "Major", "6 Nov", "Sandbox webhooks have a different signature format from production. We found out on go-live day."],
  ["AM-03", AM, T_REC, "Major", "6 Nov", "Custody cash and treasury cash come in two CSV layouts. One column changed in October and broke our loader."],
  ["CT-10", CT, T_FX, "Blocker", "5 Nov", "Trapped RMB 85m in Guangzhou over Golden Week while we drew on the HKD revolver in Hong Kong."],
  ["AM-05", AM, T_LIQ, "Major", "4 Nov", "Projected balance ignores FX trades that have not settled, so we cannot rely on it for T+1 funding."],
  ["CT-15", CT, T_API, "Major", "3 Nov", "We cannot see whether a webhook was delivered. Every investigation starts with a ticket and a one-day wait."],
  ["CT-01", CT, T_MMF, "Minor", "31 Oct", "Board policy allows money market funds, but the 11am subscription cut-off means we leave about HKD 200m idle most days."],
  ["AM-06", AM, T_SSO, "Major", "30 Oct", "Entitlements cannot be exported. The quarterly access review is 40 screenshots."],
  ["CT-08", CT, T_REC, "Blocker", "29 Oct", "MT940 and the portal export disagree on value date for FPS items. Month-end close slipped by a day."],
  ["CT-12", CT, T_LIQ, "Minor", "28 Oct", "Please show THB and VND balances beside the main currencies. We keep them in a separate file."],
  ["CT-05", CT, T_FX, "Major", "27 Oct", "The spread on after-hours HKD/CNH is 4 times the daytime quote, so we wait and carry the exposure overnight."],
  ["CT-09", CT, T_API, "Major", "24 Oct", "No way to replay missed events. We rebuilt a full day of payment statuses from PDF advices."],
  ["DF-03", DF, T_MMF, "Major", "23 Oct", "Idle USD between trades earns nothing. We want tokenized T-bill funds without opening another custodian."],
  ["AM-07", AM, T_LIQ, "Major", "22 Oct", "Cash for a block redemption was split across two custodian accounts and we found the second one at 3:50pm."],
  ["CT-13", CT, T_REC, "Minor", "21 Oct", "Virtual account number is missing from the CSV but present in the PDF statement."],
  ["DF-04", DF, T_SSO, "Major", "20 Oct", "Our on-call rota changes weekly, and the bank needs 5 days to switch an approver."],
  ["CT-02", CT, T_FX, "Minor", "17 Oct", "We would like one confirmation that links the HKD debit, the FX rate and the CNH credit."],
].map(([client, segment, theme, severity, date, text], i) => ({
  id: `FS-${1136 - i}`, client, segment, theme, severity, date, text,
}));

const CLIENT_BASE = 240;
const SAVE_RATE = 0.3;
const EFFORT_SPLIT = 20;
const IMPACT_SPLIT = 1.5;

const SLIDERS = [
  { key: "reach", label: "Reach", min: 5, max: 240, step: 5, fmt: (v) => `${v}`, say: (v) => `${v} clients per quarter` },
  { key: "impact", label: "Impact", min: 0.25, max: 3, step: 0.25, fmt: (v) => `${v}x`, say: (v) => `${v} times` },
  { key: "conf", label: "Confidence", min: 10, max: 100, step: 5, fmt: (v) => `${v}%`, say: (v) => `${v} percent` },
  { key: "effort", label: "Effort", min: 1, max: 60, step: 1, fmt: (v) => `${v} pw`, say: (v) => `${v} person-weeks` },
];

const METRICS = [
  {
    name: "30-day client activation", from: 38, to: 60, unit: "%", better: "up",
    def: "Share of new clients that complete a live payment, a balance call and an event receipt within 30 days of signing.",
    why: "Activation predicts whether the bank becomes the operating account or a backup.",
    guard: "Onboarding compliance exceptions do not rise",
  },
  {
    name: "API event error rate", from: 3.8, to: 1.5, unit: "%", better: "down",
    def: "Payment events that fail or stay unacknowledged after the first delivery attempt, as a share of all events.",
    why: "It is the largest theme in the ticket sample and the easiest to measure from day one.",
    guard: "No duplicate payments traced to replays",
  },
  {
    name: "Liquidity sweep adoption", from: 6, to: 35, unit: "%", better: "up",
    def: "Share of eligible treasury clients with at least one live automated sweep rule. The target is 12 months after launch.",
    why: "It shows whether visibility turns into balances. It is the lagging metric of the three.",
    guard: "Zero cross-border quota breaches",
  },
];

/* --------------------------------------------------------------- helpers */

const baseline = () => Object.fromEntries(FEATURES.map((f) => [f.id, { ...f.base }]));
const scoreOf = (v) => (v.reach * v.impact * (v.conf / 100)) / v.effort;
const fmtScore = (n) => (n >= 10 ? n.toFixed(1) : n.toFixed(2));
const quadrantOf = (v) =>
  v.impact >= IMPACT_SPLIT
    ? v.effort <= EFFORT_SPLIT ? "Quick Win" : "Big Bet"
    : v.effort <= EFFORT_SPLIT ? "Fill-In" : "Time Sink";
const rank = (values) =>
  FEATURES.map((f) => ({ ...f, v: values[f.id], score: scoreOf(values[f.id]) })).sort((a, b) => b.score - a.score);
const BASE_ORDER = rank(baseline()).map((f) => f.id);
const listNames = (a) => (a.length < 2 ? a.join("") : `${a.slice(0, -1).join(", ")} and ${a[a.length - 1]}`);
const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

function fundedWithin(ranked, capacity) {
  const ids = [];
  let used = 0;
  for (const f of ranked) {
    if (used + f.v.effort > capacity) break;
    used += f.v.effort;
    ids.push(f.id);
  }
  return { ids, used };
}

function prdMarkdown(f, rankNo, signals) {
  const list = (a) => a.map((s) => `- ${s}`).join("\n");
  return `# Mini-PRD: ${f.name}

**Rank:** #${rankNo} of ${FEATURES.length} | **RICE:** ${fmtScore(f.score)} | **Quadrant:** ${quadrantOf(f.v)}
**Inputs:** ${f.v.reach} clients/quarter x ${f.v.impact} impact x ${f.v.conf}% confidence / ${f.v.effort} person-weeks
**Evidence:** ${plural(signals.total, "client signal")}, ${plural(signals.blockers, "blocker")} (synthetic sample)

## Problem Statement
${f.problem}

## Target Persona
${f.persona}

## User Stories
${list(f.stories)}

## Key Trade-Offs
${list(f.tradeoffs)}

## Success KPIs
${list(f.kpis)}
`;
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const t = document.createElement("textarea");
    t.value = text;
    t.style.position = "fixed";
    t.style.opacity = "0";
    (document.querySelector("[role=dialog]") || document.body).appendChild(t);
    t.select();
    let ok = false;
    try { ok = document.execCommand("copy"); } catch { ok = false; }
    t.remove();
    return ok;
  }
}

const focusRing = "focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2";
const btnPrimary = `inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md bg-slate-900 px-4 py-2 text-[15px] font-semibold text-white hover:bg-slate-700 ${focusRing}`;
const btnQuiet = `inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md border border-slate-300 bg-white px-3 py-2 text-[15px] font-semibold text-slate-800 hover:border-slate-500 hover:bg-slate-50 ${focusRing}`;
const field = `min-h-[44px] w-full rounded-md border border-slate-400 bg-white px-3 py-2 text-base text-slate-900 ${focusRing}`;

function PageTitle({ children, sub }) {
  return (
    <div className="max-w-4xl">
      <h1 className="text-[28px] font-semibold leading-tight tracking-tight text-slate-900 sm:text-[34px]" style={{ textWrap: "balance" }}>{children}</h1>
      <p className="mt-2 max-w-[70ch] text-[17px] leading-relaxed text-slate-600">{sub}</p>
    </div>
  );
}

function Choice({ legend, options, value, onChange }) {
  return (
    <fieldset className="min-w-0">
      <legend className="mb-1.5 text-[15px] font-semibold text-slate-700">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => {
          const on = o.id === value;
          return (
            <button
              key={o.id} type="button" aria-pressed={on} onClick={() => onChange(o.id)}
              className={`min-h-[44px] rounded-md border px-3 py-2 text-left text-[15px] font-medium leading-tight ${focusRing} ${on ? "border-slate-900 bg-slate-900 text-white" : "border-slate-300 bg-white text-slate-700 hover:border-slate-500"}`}
            >
              {o.label}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

/* ----------------------------------------------------------- tab 1: radar */

function Level({ n }) {
  return (
    <span className="flex items-center gap-2">
      <span className="flex shrink-0 gap-0.5" aria-hidden="true">
        {[1, 2, 3].map((i) => (
          <span key={i} className={`h-2.5 w-4 ${i <= n ? (n === 3 ? "bg-teal-700" : "bg-teal-500") : "bg-slate-200"}`} />
        ))}
      </span>
      <span className="text-sm font-semibold leading-tight text-slate-900">{LEVELS[n]}</span>
    </span>
  );
}

function Grade({ value }) {
  const tone = { Strong: "bg-emerald-100 text-emerald-900", Partial: "bg-slate-200 text-slate-800", Limited: "bg-amber-100 text-amber-900" }[value];
  return <span className={`inline-block rounded px-2 py-0.5 text-sm font-semibold ${tone}`}>{value}</span>;
}

function MatrixCell({ p, col }) {
  const val = p[col];
  if (!Array.isArray(val)) return <span>{val}</span>;
  return (
    <>
      <Grade value={val[0]} />
      <span className="mt-1 block">{val[1]}</span>
    </>
  );
}

function RadarTab({ persona, setPersona, sent, onSend }) {
  const [cat, setCat] = useState("All");
  const [cap, setCap] = useState("all");
  const who = PERSONAS.find((p) => p.id === persona);

  const players = useMemo(() => {
    const fit = (p) => Math.round(CAPS.reduce((s, c) => s + who.weights[c.id] * p.caps[c.id][0], 0) / 3 * 100);
    return PLAYERS.filter((p) => cat === "All" || p.cat === cat)
      .filter((p) => cap === "all" || p.caps[cap][0] >= 2)
      .map((p) => ({ ...p, fit: fit(p) }))
      .sort((a, b) => b.fit - a.fit);
  }, [cat, cap, who]);

  const hot = (id) => who.critical.includes(id);
  const clear = () => { setCat("All"); setCap("all"); };

  return (
    <div className="space-y-12">
      <section>
        <PageTitle sub="Six institutions compared on what a Hong Kong or Singapore client can actually use today. Pick a segment to see who serves it best and where the gap is.">
          The 24/7 rails now exist in Hong Kong. The control layer above them is still open.
        </PageTitle>

        <div className="mt-6 border-y border-slate-300 bg-slate-50 px-4 py-4 sm:px-5">
          <Choice legend="Simulate Client Segment" options={PERSONAS} value={persona} onChange={setPersona} />
          <p className="mt-3 max-w-[80ch] text-base leading-relaxed text-slate-700" aria-live="polite">
            {who.need}{" "}
            <strong className="font-semibold text-slate-900">
              Most critical: {listNames(CAPS.filter((c) => hot(c.id)).map((c) => c.label))}.
            </strong>
          </p>
        </div>

        <div className="mt-6 grid gap-5 lg:grid-cols-2">
          <Choice legend="Category" options={CATEGORIES.map((c) => ({ id: c, label: c }))} value={cat} onChange={setCat} />
          <Choice legend="Capability usable in Hong Kong or Singapore" options={[{ id: "all", label: "Any" }, ...CAPS]} value={cap} onChange={setCap} />
        </div>
      </section>

      {players.length === 0 ? (
        <div className="border border-slate-300 bg-slate-50 px-5 py-8">
          <p className="text-lg font-semibold text-slate-900">
            None of the {cat} reviewed offers {CAPS.find((c) => c.id === cap).label} in Hong Kong or Singapore.
          </p>
          <p className="mt-1 max-w-[65ch] text-base text-slate-600">That is a finding in itself. Clear the filters to see who does.</p>
          <button type="button" className={`${btnQuiet} mt-4`} onClick={clear}><RotateCcw size={16} aria-hidden="true" />Clear filters</button>
        </div>
      ) : (
        <>
          <section aria-labelledby="landscape">
            <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
              <h2 id="landscape" className="text-[22px] font-semibold text-slate-900">Competitor landscape</h2>
              <p className="text-[15px] text-slate-600" aria-live="polite">{players.length} of {PLAYERS.length} shown, ranked by fit for this segment</p>
            </div>

            <table className="mt-3 hidden w-full table-fixed border-collapse text-left md:table">
              <thead>
                <tr className="border-b-2 border-slate-900 align-bottom text-[15px]">
                  <th scope="col" className="w-[19%] py-2 pr-3 font-semibold">Institution</th>
                  {CAPS.map((c) => (
                    <th key={c.id} scope="col" className={`px-3 py-2 font-semibold ${hot(c.id) ? "bg-emerald-50" : ""}`}>
                      {hot(c.id) && <span className="block text-sm font-semibold text-teal-700">Critical</span>}
                      {c.label}
                    </th>
                  ))}
                  <th scope="col" className="w-[10%] py-2 pl-3 text-right font-semibold">Segment fit</th>
                </tr>
              </thead>
              <tbody>
                {players.map((p) => (
                  <tr key={p.id} className="border-b border-slate-200 align-top">
                    <th scope="row" className="py-3 pr-3 font-normal">
                      <span className="block text-[17px] font-semibold leading-tight text-slate-900">{p.name}</span>
                      <span className="mt-0.5 block text-sm leading-snug text-slate-600">{p.unit}</span>
                    </th>
                    {CAPS.map((c) => (
                      <td key={c.id} className={`px-3 py-3 ${hot(c.id) ? "bg-emerald-50" : ""}`}>
                        <Level n={p.caps[c.id][0]} />
                        {p.caps[c.id][1] !== LEVELS[0] && <span className="mt-1 block text-sm leading-snug text-slate-600">{p.caps[c.id][1]}</span>}
                      </td>
                    ))}
                    <td className="py-3 pl-3 text-right">
                      <span className="text-2xl font-semibold tabular-nums text-slate-900">{p.fit}</span>
                      <span className="mt-1 block h-1.5 bg-slate-200"><span className="block h-full bg-slate-900 transition-all duration-300" style={{ width: `${p.fit}%` }} /></span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <ul className="mt-3 border-t-2 border-slate-900 md:hidden">
              {players.map((p) => (
                <li key={p.id} className="border-b border-slate-300 py-4">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-lg font-semibold leading-tight text-slate-900">{p.name}</p>
                      <p className="text-[15px] text-slate-600">{p.unit}</p>
                    </div>
                    <p className="shrink-0 text-right text-sm text-slate-600"><span className="block text-2xl font-semibold leading-none text-slate-900">{p.fit}</span>fit</p>
                  </div>
                  <dl className="mt-3 space-y-1">
                    {CAPS.map((c) => (
                      <div key={c.id} className={`px-3 py-2 ${hot(c.id) ? "bg-emerald-50" : "bg-white"}`}>
                        <dt className="text-sm text-slate-700">{c.label}{hot(c.id) && <span className="font-semibold text-teal-700"> (critical)</span>}</dt>
                        <dd><Level n={p.caps[c.id][0]} />{p.caps[c.id][1] !== LEVELS[0] && <span className="block text-sm leading-snug text-slate-600">{p.caps[c.id][1]}</span>}</dd>
                      </div>
                    ))}
                  </dl>
                </li>
              ))}
            </ul>
            <p className="mt-3 flex max-w-[95ch] gap-2 text-sm leading-relaxed text-slate-600">
              <Info size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
              <span>Fit weights each capability by what the segment needs, then scores availability from 0 (none found) to 3 (live in Hong Kong or Singapore). Levels and grades are the author's judgment from public material, December 2026.</span>
            </p>
          </section>

          <section aria-labelledby="matrix">
            <h2 id="matrix" className="text-[22px] font-semibold text-slate-900">Feature Comparison Matrix</h2>
            <table className="mt-3 hidden w-full table-fixed border-collapse text-left lg:table">
              <thead>
                <tr className="border-b-2 border-slate-900 align-bottom text-[15px]">
                  <th scope="col" className="w-[13%] py-2 pr-3 font-semibold">Institution</th>
                  {MATRIX_COLS.map((c) => <th key={c.id} scope="col" className={`px-3 py-2 font-semibold ${who.matrix.includes(c.id) ? "bg-emerald-50" : ""}`}>{c.label}</th>)}
                </tr>
              </thead>
              <tbody>
                {players.map((p) => (
                  <tr key={p.id} className="border-b border-slate-200 align-top">
                    <th scope="row" className="py-3 pr-3 font-normal">
                      <span className="block text-[17px] font-semibold leading-tight text-slate-900">{p.name}</span>
                      <a href={p.src} target="_blank" rel="noreferrer" className={`mt-1 inline-flex items-center gap-1 text-sm text-teal-700 underline underline-offset-2 hover:text-teal-900 ${focusRing}`}>Source<ExternalLink size={13} aria-hidden="true" /><span className="sr-only"> for {p.name}</span></a>
                    </th>
                    {MATRIX_COLS.map((c) => (
                      <td key={c.id} className={`px-3 py-3 text-[15px] leading-snug text-slate-700 ${who.matrix.includes(c.id) ? "bg-emerald-50" : ""}`}><MatrixCell p={p} col={c.id} /></td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
            <ul className="mt-3 border-t-2 border-slate-900 lg:hidden">
              {players.map((p) => (
                <li key={p.id} className="border-b border-slate-300 py-4">
                  <p className="flex items-baseline justify-between gap-3 text-lg font-semibold text-slate-900">{p.name}
                    <a href={p.src} target="_blank" rel="noreferrer" className={`inline-flex items-center gap-1 text-[15px] font-normal text-teal-700 underline underline-offset-2 ${focusRing}`}>Source<ExternalLink size={13} aria-hidden="true" /></a>
                  </p>
                  <dl className="mt-2 grid gap-x-6 gap-y-3 sm:grid-cols-2">
                    {MATRIX_COLS.map((c) => (
                      <div key={c.id} className={`text-[15px] leading-snug text-slate-700 ${c.id === "edge" ? "sm:col-span-2" : ""}`}>
                        <dt className="mb-0.5 text-sm font-semibold text-slate-900">{c.label}</dt>
                        <dd><MatrixCell p={p} col={c.id} /></dd>
                      </div>
                    ))}
                  </dl>
                </li>
              ))}
            </ul>
          </section>
        </>
      )}

      <section aria-labelledby="spaces">
        <h2 id="spaces" className="text-[22px] font-semibold text-slate-900">Identified Market White Spaces</h2>
        <div className="mt-4 grid gap-6 lg:grid-cols-3 lg:gap-0 lg:divide-x lg:divide-slate-300 lg:border-y lg:border-slate-300">
          {SPACES.map((s) => {
            const best = who.space === s.id;
            return (
              <article key={s.id} className={`flex flex-col border border-slate-300 p-5 lg:border-0 ${best ? "bg-emerald-50" : "bg-white"}`}>
                <h3 className="text-xl font-semibold leading-snug text-slate-900">{s.title}</h3>
                {best && <p className="mt-1 text-[15px] font-semibold text-teal-800">Strongest match for the selected segment</p>}
                <p className="mt-3 text-base leading-relaxed text-slate-700"><strong className="font-semibold text-slate-900">What exists.</strong> {s.today}</p>
                <p className="mb-5 mt-3 text-base leading-relaxed text-slate-700"><strong className="font-semibold text-slate-900">What is missing.</strong> {s.gap}</p>
                <button type="button" className={`${btnPrimary} mt-auto w-full`} onClick={() => onSend(s.id)}>
                  Send Opportunity to Prioritization Queue <ArrowRight size={17} className="shrink-0" aria-hidden="true" />
                </button>
                {sent.includes(s.id) && <p className="mt-2 flex items-center gap-1.5 text-sm text-teal-800"><Check size={15} aria-hidden="true" />In the queue</p>}
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}

/* ------------------------------------------------------------ tab 2: RICE */

function Quadrant({ ranked, highlight }) {
  const box = useRef(null);
  const [w, setW] = useState(460);
  const [tip, setTip] = useState(null);
  useEffect(() => {
    if (!box.current || typeof ResizeObserver === "undefined") return undefined;
    const ro = new ResizeObserver(([e]) => setW(Math.max(260, e.contentRect.width)));
    ro.observe(box.current);
    return () => ro.disconnect();
  }, []);

  const h = Math.round(Math.min(480, Math.max(370, w * 0.95)));
  const m = { l: 44, r: 8, t: 8, b: 46 };
  const pw = w - m.l - m.r, ph = h - m.t - m.b;
  const pad = 26;
  const padY = 48; /* keeps bubbles clear of the quadrant names */
  /* each half of the axis gets half the plot, so the split line sits in the middle */
  const half = (v, lo, mid, hi) => (v <= mid ? ((v - lo) / (mid - lo)) / 2 : 0.5 + ((v - mid) / (hi - mid)) / 2);
  const x = (e) => m.l + pad + half(e, 1, EFFORT_SPLIT, 60) * (pw - pad * 2);
  const y = (i) => m.t + ph - padY - half(i, 0.25, IMPACT_SPLIT, 3) * (ph - padY * 2);
  const cx = x(EFFORT_SPLIT), cy = y(IMPACT_SPLIT);
  const r = (n) => 9 + Math.sqrt(n / 240) * 13;

  const corners = [
    { t: "Quick Wins", px: m.l + 10, py: m.t + 22, a: "start" },
    { t: "Big Bets", px: w - m.r - 10, py: m.t + 22, a: "end" },
    { t: "Fill-Ins", px: m.l + 10, py: m.t + ph - 11, a: "start" },
    { t: "Time Sinks", px: w - m.r - 10, py: m.t + ph - 11, a: "end" },
  ];

  /* place each name in the first free slot around its bubble */
  const dots = ranked.map((f, i) => ({ f, i, X: x(f.v.effort), Y: y(f.v.impact), R: r(f.v.reach) }));
  const taken = [
    ...dots.map((d) => [d.X - d.R, d.Y - d.R, d.X + d.R, d.Y + d.R]),
    ...corners.map((c) => (c.a === "start" ? [c.px, c.py - 14, c.px + 84, c.py + 4] : [c.px - 84, c.py - 14, c.px, c.py + 4])),
  ];
  const hits = (a, b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];
  const labels = dots.map((dot) => {
    const d = highlight === dot.f.id ? { ...dot, R: dot.R + 6 } : dot;
    if (w < 420) return null; /* phone: the numbers match the ranked list right below */
    const tw = d.f.short.length * 7.4 + 4;
    const opts = [
      [d.X - tw / 2, d.Y + d.R + 3], [d.X - tw / 2, d.Y - d.R - 19],
      [d.X + d.R + 5, d.Y - 8], [d.X - d.R - 5 - tw, d.Y - 8],
      [d.X - d.R, d.Y + d.R + 3], [d.X + d.R - tw, d.Y + d.R + 3],
      [d.X - d.R, d.Y - d.R - 19], [d.X + d.R - tw, d.Y - d.R - 19],
      [d.X - tw / 2, d.Y + d.R + 19], [d.X - tw / 2, d.Y - d.R - 35],
    ];
    for (const [a, b] of opts) {
      const rect = [a, b, a + tw, b + 16];
      if (a < m.l + 2 || a + tw > w - m.r - 2 || b < m.t + 2 || b + 16 > m.t + ph - 2) continue;
      if (taken.some((t) => hits(rect, t))) continue;
      taken.push(rect);
      return { tx: a + tw / 2, ty: b + 13 };
    }
    return null;
  });

  return (
    <div ref={box} className="relative w-full min-w-0 overflow-hidden">
      <svg width={w} height={h} role="img" aria-label={`Impact versus effort. ${ranked.map((f) => `${f.name}: ${quadrantOf(f.v)}`).join(". ")}.`} style={{ display: "block", fontFamily: "inherit" }}>
        <rect x={m.l} y={m.t} width={cx - m.l} height={cy - m.t} fill="#ecfdf5" />
        <rect x={m.l} y={m.t} width={pw} height={ph} fill="none" stroke="#94a3b8" />
        <line x1={cx} x2={cx} y1={m.t} y2={m.t + ph} stroke="#94a3b8" />
        <line x1={m.l} x2={m.l + pw} y1={cy} y2={cy} stroke="#94a3b8" />
        {corners.map((c) => <text key={c.t} x={c.px} y={c.py} textAnchor={c.a} fontSize="15" fontWeight="600" fill="#475569">{c.t}</text>)}
        {[1, 10, 20, 40, 60].map((t) => <text key={t} x={x(t)} y={m.t + ph + 18} textAnchor="middle" fontSize="14" fill="#475569">{t}</text>)}
        {[0.25, 1.5, 3].map((t) => <text key={t} x={m.l - 6} y={y(t) + 5} textAnchor="end" fontSize="14" fill="#475569">{t}x</text>)}
        <text x={m.l + pw / 2} y={h - 6} textAnchor="middle" fontSize="14" fill="#475569">Effort, person-weeks</text>
        {[...dots].sort((a, b) => b.R - a.R).map((d) => (
          <g key={d.f.id} onPointerEnter={() => setTip(d.f.id)} onPointerLeave={() => setTip(null)}
            style={{ transform: `translate(${d.X}px, ${d.Y}px)`, transition: "transform 180ms ease-out" }}>
            {highlight === d.f.id && <circle r={d.R + 5} fill="none" stroke="#0f766e" strokeWidth="2.5" />}
            <circle r={d.R} fill={d.f.space ? "#0f766e" : "#0f172a"} stroke="#fff" strokeWidth="2" />
            <text y="5" textAnchor="middle" fontSize="15" fontWeight="700" fill="#fff">{d.i + 1}</text>
          </g>
        ))}
        {labels.map((l, i) => l && (
          <text key={dots[i].f.id} x={l.tx} y={l.ty} textAnchor="middle" fontSize="14" fontWeight="600" fill="#0f172a" stroke="#fff" strokeWidth="3" strokeLinejoin="round" style={{ paintOrder: "stroke" }} pointerEvents="none">{dots[i].f.short}</text>
        ))}
      </svg>
      {tip && (() => {
        const d = dots.find((q) => q.f.id === tip);
        return (
          <div className="pointer-events-none absolute z-10 w-52 rounded bg-slate-900 px-3 py-2 text-sm leading-snug text-white"
            style={{ left: Math.min(Math.max(d.X - 104, 0), w - 208), top: d.Y > h / 2 ? d.Y - d.R - 92 : d.Y + d.R + 8 }}>
            <strong className="block font-semibold">{d.f.name}</strong>
            RICE {fmtScore(d.f.score)}, {d.f.v.reach} clients a quarter, {d.f.v.conf}% confidence
          </div>
        );
      })()}
      <p className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-600">
        <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-full bg-teal-700" />From market radar</span>
        <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-full bg-slate-900" />From client tickets</span>
        <span>Size shows reach. Numbers match the ranking.</span>
      </p>
    </div>
  );
}

function RiceTab({ tickets, addTicket, removeTicket, values, setValue, reset, changed, ranked, funded, capacity, lift, signalsFor, highlight, sent, openPrd }) {
  const rows = useRef({});
  const tops = useRef({});
  const order = ranked.map((f) => f.id).join();

  /* Rows keep a fixed DOM position and move with CSS order, so a slider is never detached mid-drag. */
  useLayoutEffect(() => {
    const still = typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    Object.entries(rows.current).forEach(([id, el]) => {
      if (!el) return;
      const prev = tops.current[id], now = el.offsetTop;
      if (!still && prev !== undefined && prev !== now && el.animate) {
        el.animate([{ transform: `translateY(${prev - now}px)` }, { transform: "none" }], { duration: 260, easing: "ease-out" });
      }
      tops.current[id] = now;
    });
  }, [order]);

  useEffect(() => {
    if (!highlight) return;
    const el = rows.current[highlight];
    if (el) { el.scrollIntoView({ block: "center" }); el.focus({ preventScroll: true }); }
  }, [highlight]);

  const blockers = tickets.filter((t) => t.severity === "Blocker");
  const themeCounts = Object.keys(THEMES)
    .map((t) => ({ t, n: tickets.filter((k) => k.theme === t).length, b: blockers.filter((k) => k.theme === t).length }))
    .sort((a, b) => b.n - a.n);
  const top = themeCounts[0];
  const clients = new Set(tickets.map((t) => t.client)).size;

  return (
    <div className="space-y-12">
      <section>
        <PageTitle sub={`Move any slider and the roadmap re-ranks. Tickets are a synthetic sample written for this case study, set against a notional base of ${CLIENT_BASE} institutional clients.`}>
          {funded.ids.length
            ? `${funded.ids.length === 1 ? "One candidate fits" : `The top ${funded.ids.length} candidates fit`} in one quarter at ${funded.used} person-weeks`
            : `Nothing fits: the top candidate needs more than ${capacity} person-weeks`}
        </PageTitle>
        <dl className="mt-6 grid grid-cols-1 border-y border-slate-300 sm:grid-cols-2 xl:grid-cols-4 xl:divide-x xl:divide-slate-300">
          {[
            ["Total Client Signals Analyzed", tickets.length, `from ${clients} clients in three segments`],
            ["High-Severity Blockers", blockers.length, `${Math.round((blockers.length / tickets.length) * 100)}% of signals stop a client's process`],
            ["Top Requested Theme", top.t, `${plural(top.n, "signal")}, ${plural(top.b, "blocker")}`],
            ["Projected Retention Lift", `+${lift.pp.toFixed(1)} pp`, `${plural(lift.atRisk, "at-risk client")} unblocked, confidence-weighted, ${SAVE_RATE * 100}% kept, over ${CLIENT_BASE}`],
          ].map(([k, v, note], i) => (
            <div key={k} className={`py-4 sm:px-5 ${i === 0 ? "xl:pl-0" : ""} ${i % 2 === 0 ? "sm:pl-0 xl:pl-5" : ""} ${i < 3 ? "border-b border-slate-200 xl:border-b-0" : ""}`}>
              <dt className="text-[15px] font-semibold text-slate-600">{k}</dt>
              <dd className={`mt-1 flex min-h-[40px] items-center font-semibold leading-tight text-slate-900 ${typeof v === "string" && v.length > 10 ? "text-2xl" : "text-[32px]"}`}>{v}</dd>
              <dd className="mt-1 text-[15px] leading-snug text-slate-600">{note}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="grid gap-8 lg:grid-cols-12" aria-labelledby="rice-h">
        <div className="min-w-0 lg:order-2 lg:col-span-5">
          <div className="lg:sticky lg:top-6">
            <h2 className="mb-3 text-[22px] font-semibold text-slate-900">Impact vs. Effort Quadrant</h2>
            <Quadrant ranked={ranked} highlight={highlight} />
          </div>
        </div>

        <div className="min-w-0 lg:order-1 lg:col-span-7">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 id="rice-h" className="text-[22px] font-semibold text-slate-900">RICE Prioritization Table</h2>
              <p className="text-[15px] text-slate-600">Score = (Reach × Impact × Confidence) ÷ Effort</p>
            </div>
            <button type="button" className={`${btnQuiet} disabled:cursor-default disabled:opacity-50`} onClick={reset} disabled={!changed}><RotateCcw size={16} aria-hidden="true" />Reset scores</button>
          </div>
          <p className="sr-only" aria-live="polite">Current order: {ranked.map((f) => f.name).join(", ")}</p>

          <div role="list" className="mt-3 flex flex-col border-t-2 border-slate-900">
            {FEATURES.map((base) => {
              const i = ranked.findIndex((f) => f.id === base.id);
              const f = ranked[i];
              const move = BASE_ORDER.indexOf(f.id) - i;
              const sig = signalsFor(f.id);
              const on = highlight === f.id;
              return (
                <div key={f.id} role="listitem" tabIndex={-1} ref={(el) => { rows.current[f.id] = el; }}
                  aria-label={`Rank ${i + 1}: ${f.name}`} style={{ order: i }}
                  className={`border-b border-slate-300 px-3 py-4 outline-none ${on ? "bg-emerald-50 ring-2 ring-inset ring-teal-700" : "bg-white"}`}>
                  <div className="flex items-start gap-3">
                    <span className="w-9 shrink-0 text-[26px] font-semibold leading-none tabular-nums text-slate-900">#{i + 1}</span>
                    <div className="min-w-0 flex-1">
                      <h3 className="text-lg font-semibold leading-tight text-slate-900">{f.name}</h3>
                      <p className="mt-0.5 text-[15px] leading-snug text-slate-600">{f.summary}</p>
                      <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-slate-700">
                        <span className="font-semibold">{quadrantOf(f.v)}</span>
                        <span>{plural(sig.total, "signal")}, {plural(sig.blockers, "blocker")}</span>
                        {funded.ids.includes(f.id) && <span className="rounded bg-emerald-100 px-2 py-0.5 font-semibold text-emerald-900">Funded this quarter</span>}
                        {(on || sent.includes(f.id)) && <span className="rounded border border-teal-700 px-2 py-0.5 font-semibold text-teal-800">Sent from radar</span>}
                        {move !== 0 && <span className="font-semibold text-slate-900">{move > 0 ? "Up" : "Down"} {Math.abs(move)} from baseline</span>}
                      </p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="text-[26px] font-semibold leading-none tabular-nums text-slate-900">{fmtScore(f.score)}</p>
                      <button type="button" className={`${btnQuiet} mt-2 whitespace-nowrap`} onClick={() => openPrd(f.id)}>View PRD<span className="sr-only"> for {f.name}</span></button>
                    </div>
                  </div>
                  <div className="mt-2 grid grid-cols-2 gap-x-5 sm:grid-cols-4 sm:pl-12">
                    {SLIDERS.map((s) => (
                      <label key={s.key} className="block text-sm text-slate-600">
                        <span className="flex justify-between gap-1">{s.label}<span className="font-semibold tabular-nums text-slate-900">{s.fmt(values[f.id][s.key])}</span></span>
                        <input type="range" id={`${f.id}-${s.key}`} min={s.min} max={s.max} step={s.step} value={values[f.id][s.key]}
                          aria-label={`${s.label} for ${f.name}`} aria-valuetext={s.say(values[f.id][s.key])}
                          onChange={(e) => setValue(f.id, s.key, Number(e.target.value))}
                          className={`h-9 w-full cursor-pointer rounded ${focusRing}`} style={{ accentColor: "#0f766e" }} />
                      </label>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">Reach is clients per quarter. Effort is person-weeks (pw). Items are funded in rank order until the quarter's {capacity} person-weeks run out. You can change that capacity in tab 3.</p>
        </div>
      </section>

      <Feedback tickets={tickets} themeCounts={themeCounts} addTicket={addTicket} removeTicket={removeTicket} />
    </div>
  );
}

function Severity({ s }) {
  const tone = { Blocker: "bg-red-100 text-red-900", Major: "bg-amber-100 text-amber-900", Minor: "bg-slate-200 text-slate-800" }[s];
  return <span className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-sm font-semibold ${tone}`}>{s === "Blocker" && <TriangleAlert size={14} aria-hidden="true" />}{s}</span>;
}

function Feedback({ tickets, themeCounts, addTicket, removeTicket }) {
  const [view, setView] = useState("themes");
  const [q, setQ] = useState("");
  const [theme, setTheme] = useState("All themes");
  const [sev, setSev] = useState("All severities");
  const empty = { segment: CT, theme: T_API, severity: "Major", text: "" };
  const [form, setForm] = useState(empty);
  const [note, setNote] = useState("");
  const [err, setErr] = useState("");
  const max = Math.max(...themeCounts.map((t) => t.n));

  const shown = tickets.filter((t) =>
    (theme === "All themes" || t.theme === theme) && (sev === "All severities" || t.severity === sev) &&
    (!q.trim() || `${t.id} ${t.client} ${t.segment} ${t.text}`.toLowerCase().includes(q.trim().toLowerCase())));

  const submit = (e) => {
    e.preventDefault();
    if (form.text.trim().length < 10) { setErr("Describe the problem in at least 10 characters."); return; }
    const id = addTicket({ ...form, text: form.text.trim() });
    setErr("");
    setForm({ ...empty, segment: form.segment });
    setNote(`${id} added. The figures above now include it.`);
    setTheme("All themes"); setSev("All severities"); setQ("");
    setView("raw");
  };
  const pick = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  return (
    <section aria-labelledby="fb">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2 id="fb" className="text-[22px] font-semibold text-slate-900">Client feedback</h2>
        <div className="flex flex-wrap gap-2">
          {[["themes", "Themes"], ["raw", `Raw tickets (${tickets.length})`], ["add", "Add ticket"]].map(([id, label]) => (
            <button key={id} type="button" aria-pressed={view === id} onClick={() => { setView(id); setNote(""); }}
              className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-md border px-3 py-2 text-[15px] font-semibold ${focusRing} ${view === id ? "border-slate-900 bg-slate-900 text-white" : "border-slate-300 bg-white text-slate-800 hover:border-slate-500"}`}>
              {id === "add" && <Plus size={16} aria-hidden="true" />}{label}
            </button>
          ))}
        </div>
      </div>

      <p role="status" className={note ? "mt-3 text-base text-teal-800" : "sr-only"}>{note}</p>

      {view === "themes" && (
        <div className="mt-4 border-t-2 border-slate-900">
          {themeCounts.map((t) => (
            <button key={t.t} type="button" onClick={() => { setTheme(t.t); setSev("All severities"); setQ(""); setView("raw"); }}
              className={`grid w-full grid-cols-1 items-center gap-x-4 gap-y-1 border-b border-slate-200 py-3 text-left hover:bg-slate-50 sm:grid-cols-12 ${focusRing}`}>
              <span className="text-base font-semibold text-slate-900 sm:col-span-3">{t.t}</span>
              <span className="flex h-5 gap-0.5 sm:col-span-5" aria-hidden="true">
                {t.b > 0 && <span className="h-full bg-slate-900" style={{ width: `${(t.b / max) * 100}%` }} />}
                {t.n > t.b && <span className="h-full rounded-r bg-slate-300" style={{ width: `${((t.n - t.b) / max) * 100}%` }} />}
              </span>
              <span className="text-[15px] text-slate-700 sm:col-span-4">{plural(t.n, "signal")}, {plural(t.b, "blocker")}, feeds {FEATURES.find((f) => f.id === THEMES[t.t]).short}</span>
            </button>
          ))}
          <p className="mt-3 flex flex-wrap gap-x-4 text-sm text-slate-600">
            <span className="flex items-center gap-1.5"><span className="h-3 w-3 bg-slate-900" />Blockers</span>
            <span className="flex items-center gap-1.5"><span className="h-3 w-3 bg-slate-300" />Other signals</span>
            <span>Select a theme to read its tickets</span>
          </p>
        </div>
      )}

      {view === "raw" && (
        <div className="mt-4">
          <div className="grid gap-3 sm:grid-cols-3">
            <label className="relative block">
              <span className="sr-only">Search tickets</span>
              <Search size={17} className="pointer-events-none absolute left-3 top-3.5 text-slate-500" aria-hidden="true" />
              <input id="ticket-search" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search tickets" className={field} style={{ paddingLeft: 36 }} />
            </label>
            <select id="ticket-theme" aria-label="Filter by theme" value={theme} onChange={(e) => setTheme(e.target.value)} className={field}>
              {["All themes", ...Object.keys(THEMES)].map((t) => <option key={t}>{t}</option>)}
            </select>
            <select id="ticket-severity" aria-label="Filter by severity" value={sev} onChange={(e) => setSev(e.target.value)} className={field}>
              {["All severities", ...SEVERITIES].map((t) => <option key={t}>{t}</option>)}
            </select>
          </div>
          <p className="mt-3 text-[15px] text-slate-600" aria-live="polite">{shown.length ? `Showing ${plural(shown.length, "ticket")}` : "No tickets match. Try a shorter search or another filter."}</p>
          <ul className="mt-2 border-t-2 border-slate-900">
            {shown.map((t) => (
              <li key={t.id} className="grid gap-x-5 gap-y-1 border-b border-slate-200 py-3 md:grid-cols-12">
                <p className="text-[15px] leading-snug text-slate-600 md:col-span-3"><strong className="font-semibold text-slate-900">{t.id}</strong>, {t.date}<br />{t.segment} {t.client}</p>
                <p className="text-base leading-relaxed text-slate-800 md:col-span-6">{t.text}</p>
                <p className="flex flex-wrap items-center gap-2 text-[15px] text-slate-700 md:col-span-3 md:content-start">
                  <Severity s={t.severity} /><span>{t.theme}</span>
                  {t.added && <button type="button" onClick={() => { removeTicket(t.id); setNote(`${t.id} removed.`); }} className={`inline-flex min-h-[44px] items-center gap-1 rounded px-2 font-semibold text-slate-800 underline underline-offset-2 ${focusRing}`}><Trash2 size={15} aria-hidden="true" />Remove</button>}
                </p>
              </li>
            ))}
          </ul>
        </div>
      )}

      {view === "add" && (
        <form onSubmit={submit} noValidate className="mt-4 max-w-2xl space-y-4 border-t-2 border-slate-900 pt-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-[15px] font-semibold text-slate-800">Client segment
              <select id="new-segment" value={form.segment} onChange={pick("segment")} className={`${field} mt-1 font-normal`}>{SEGMENTS.map((s) => <option key={s}>{s}</option>)}</select>
            </label>
            <label className="block text-[15px] font-semibold text-slate-800">Severity
              <select id="new-severity" value={form.severity} onChange={pick("severity")} className={`${field} mt-1 font-normal`}>{SEVERITIES.map((s) => <option key={s}>{s}</option>)}</select>
            </label>
          </div>
          <label className="block text-[15px] font-semibold text-slate-800">Theme
            <select id="new-theme" value={form.theme} onChange={pick("theme")} className={`${field} mt-1 font-normal`}>{Object.keys(THEMES).map((s) => <option key={s}>{s}</option>)}</select>
          </label>
          <label className="block text-[15px] font-semibold text-slate-800">What did the client say?
            <textarea id="new-text" rows={4} value={form.text} onChange={pick("text")} aria-invalid={!!err} aria-describedby="new-err" className={`${field} mt-1 font-normal`} />
          </label>
          <p id="new-err" role="alert" className="text-[15px] font-semibold text-red-800">{err}</p>
          <button type="submit" className={btnPrimary}>Add ticket</button>
          <p className="text-sm text-slate-600">Added tickets stay until you reload the page.</p>
        </form>
      )}
    </section>
  );
}

function PrdDrawer({ f, rankNo, signals, onClose }) {
  const panel = useRef(null);
  const [state, setState] = useState("idle");
  const md = prdMarkdown(f, rankNo, signals);

  useEffect(() => {
    const back = document.activeElement;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panel.current.focus();
    return () => {
      document.body.style.overflow = overflow;
      if (back && back.focus) back.focus({ preventScroll: true });
    };
  }, []);

  useEffect(() => {
    const esc = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [onClose]);

  const keys = (e) => {
    if (e.key !== "Tab") return;
    const els = panel.current.querySelectorAll("button, textarea");
    const first = els[0], last = els[els.length - 1];
    if (e.shiftKey && (document.activeElement === first || document.activeElement === panel.current)) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  };
  const copy = async (e) => {
    const btn = e.currentTarget;
    const ok = await copyText(md);
    btn.focus();
    setState(ok ? "done" : "manual");
    if (ok) setTimeout(() => setState("idle"), 2500);
  };
  const Block = ({ title, items, children }) => (
    <section className="border-t border-slate-200 py-5">
      <h3 className="text-lg font-semibold text-slate-900">{title}</h3>
      {children && <p className="mt-1.5 text-base leading-relaxed text-slate-700">{children}</p>}
      {items && <ul className="mt-1.5 list-disc space-y-2 pl-5 text-base leading-relaxed text-slate-700">{items.map((s) => <li key={s}>{s}</li>)}</ul>}
    </section>
  );

  return (
    <div className="fixed inset-0 z-50 flex justify-end" onKeyDown={keys}>
      <style>{`@keyframes fsIn{from{transform:translateX(48px);opacity:0}to{transform:none;opacity:1}}.fs-drawer{animation:fsIn .2s ease-out}@media (prefers-reduced-motion:reduce){.fs-drawer{animation:none}}`}</style>
      <div className="absolute inset-0 bg-slate-900/50" onClick={onClose} aria-hidden="true" />
      <div ref={panel} role="dialog" aria-modal="true" aria-labelledby="prd-title" tabIndex={-1} className="fs-drawer relative flex h-full w-full max-w-xl flex-col bg-white outline-none">
        <header className="flex items-start justify-between gap-4 bg-slate-900 px-5 py-4 text-white">
          <div>
            <h2 id="prd-title" className="text-[22px] font-semibold leading-tight">{f.name}</h2>
            <p className="mt-1 text-[15px] text-slate-300">Mini-PRD, ranked #{rankNo} with a RICE score of {fmtScore(f.score)}</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close PRD" className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-md hover:bg-slate-700 ${focusRing}`}><X size={20} aria-hidden="true" /></button>
        </header>
        <div className="flex-1 overflow-y-auto px-5">
          <p className="py-4 text-[15px] leading-relaxed text-slate-700">
            {f.v.reach} clients a quarter × {f.v.impact} impact × {f.v.conf}% confidence ÷ {f.v.effort} person-weeks. Backed by {plural(signals.total, "client signal")}, including {plural(signals.blockers, "blocker")}.
          </p>
          <Block title="Problem Statement">{f.problem}</Block>
          <Block title="Target Persona">{f.persona}</Block>
          <Block title="User Stories" items={f.stories} />
          <Block title="Key Trade-Offs" items={f.tradeoffs} />
          <Block title="Success KPIs" items={f.kpis} />
          {state === "manual" && (
            <label className="block pb-5 text-[15px] font-semibold text-slate-800">Your browser blocked copying. Select the text below and copy it.
              <textarea id="prd-markdown" readOnly rows={8} value={md} onFocus={(e) => e.target.select()} className={`${field} mt-1 font-normal`} />
            </label>
          )}
        </div>
        <footer className="border-t border-slate-300 px-5 py-3">
          <button type="button" className={`${btnPrimary} w-full`} onClick={copy}>
            {state === "done" ? <Check size={17} aria-hidden="true" /> : <Copy size={17} aria-hidden="true" />}<span aria-live="polite">{state === "done" ? "Copied" : "Copy Markdown"}</span>
          </button>
        </footer>
      </div>
    </div>
  );
}

/* ------------------------------------------------------ tab 3: case study */

function CaseTab({ tickets, ranked, changed, funded, capacity, setCapacity, values, go, reset }) {
  const maxScore = Math.max(...ranked.map((f) => f.score));
  const sweep = ranked.find((f) => f.id === "sweep");
  const bar = ranked.filter((f) => f.id !== "sweep")[2];
  const inTop3 = ranked.indexOf(sweep) < 3;
  const breakEven = (sweep.v.reach * sweep.v.impact * (sweep.v.conf / 100)) / bar.score;
  const certain = (sweep.v.reach * sweep.v.impact) / sweep.v.effort;
  const b = baseline();
  const quick = b.webhook.effort + b.liquidity.effort + b.sso.effort;
  const heavy = b.sweep.effort + b.mmf.effort;

  return (
    <article className="space-y-12">
      <header>
        <PageTitle sub="A one-page memo on how this workbench turns competitor moves and client complaints into a funded roadmap, and where judgment overrides the score.">
          Fix what clients cannot see before building what they cannot yet use
        </PageTitle>
      </header>

      <section className="grid gap-x-10 gap-y-4 border-t-2 border-slate-900 pt-5 lg:grid-cols-12">
        <h2 className="text-[22px] font-semibold text-slate-900 lg:col-span-3">Problem Framing</h2>
        <div className="space-y-4 text-[17px] leading-relaxed text-slate-700 lg:col-span-9">
          <p className="max-w-[72ch]">Institutional product teams hear two stories. The market story says tokenize: in 2026 J.P. Morgan added HKD and RMB to Kinexys, HSBC won a stablecoin license, and Standard Chartered opened tokenized deposits to Hong Kong corporates. The client story is plainer. A webhook failed, a balance was stale, an auditor rejected a CSV upload.</p>
          <p className="max-w-[72ch]">Follow only the first and you ship infrastructure few clients can adopt. Follow only the second and you become a help desk. The workbench puts both through one queue, so a market gap and a support ticket compete on the same four inputs.</p>
          <ol className="grid border-y border-slate-300 sm:grid-cols-3 sm:divide-x sm:divide-slate-300">
            {[
              ["radar", "Discover", `${PLAYERS.length} institutions compared, ${SPACES.length} white spaces found`],
              ["rice", "Prioritize", `${tickets.length} client signals scored into ${FEATURES.length} candidates`],
              [null, "Decide", `${plural(funded.ids.length, "item")} funded within ${capacity} person-weeks`],
            ].map(([to, t, d], i) => (
              <li key={t} className={`py-4 sm:px-5 ${i === 0 ? "sm:pl-0" : "border-t border-slate-200 sm:border-t-0"}`}>
                <p className="text-lg font-semibold text-slate-900">{t}</p>
                <p className="text-base leading-snug">{d}</p>
                {to && <button type="button" onClick={() => go(to)} className={`mt-1 inline-flex min-h-[44px] items-center text-base font-semibold text-teal-800 underline underline-offset-2 ${focusRing}`}>{to === "radar" ? "Open the radar" : "Open the RICE engine"}</button>}
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="grid gap-x-10 gap-y-4 border-t-2 border-slate-900 pt-5 lg:grid-cols-12">
        <h2 className="text-[22px] font-semibold text-slate-900 lg:col-span-3">Key Prioritization Trade-Offs</h2>
        <div className="lg:col-span-9">
          <p className="max-w-[72ch] text-[17px] leading-relaxed text-slate-700">
            The webhook console, the liquidity feed and SSO cost {quick} person-weeks together at baseline. Sweeps and the money market fund bridge cost {heavy} for a first release, and the full programs run for years because custody, quota reporting and fund distribution each need their own approvals. The lighter three also come first by dependency: nobody automates a sweep on balances they do not trust.
          </p>

          {changed && (
            <p className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 bg-amber-50 px-4 py-3 text-base text-amber-950">
              <span>You have changed the scores. The chart shows your inputs, while the memo argues the baseline case.</span>
              <button type="button" onClick={reset} className={`min-h-[44px] font-semibold underline underline-offset-2 ${focusRing}`}>Reset scores</button>
            </p>
          )}

          <div className="mt-6 border border-slate-300 p-4 sm:p-5">
            <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
              <h3 className="text-lg font-semibold text-slate-900">What one quarter of capacity buys</h3>
              <label className="block w-full text-[15px] text-slate-700 sm:w-72">
                <span className="flex justify-between">Team capacity<span className="font-semibold text-slate-900">{capacity} person-weeks</span></span>
                <input id="capacity" type="range" min={5} max={130} step={5} value={capacity} onChange={(e) => setCapacity(Number(e.target.value))} className={`h-9 w-full cursor-pointer ${focusRing}`} style={{ accentColor: "#0f766e" }} />
              </label>
            </div>
            <ol className="mt-3">
              {ranked.map((f, i) => {
                const on = funded.ids.includes(f.id);
                return (
                  <li key={f.id} className="grid grid-cols-12 items-center gap-x-3 gap-y-1 border-t border-slate-200 py-2.5 text-base">
                    <span className="col-span-8 font-semibold text-slate-900 sm:col-span-4">{i + 1}. {f.short}</span>
                    <span className="order-last col-span-12 h-4 bg-slate-100 sm:order-none sm:col-span-3" aria-hidden="true"><span className={`block h-full rounded-r transition-all duration-300 ${on ? "bg-teal-700" : "bg-slate-400"}`} style={{ width: `${Math.max(1, (f.score / maxScore) * 100)}%` }} /></span>
                    <span className="col-span-4 text-right tabular-nums text-slate-900 sm:col-span-1">{fmtScore(f.score)}</span>
                    <span className="col-span-5 text-slate-600 sm:col-span-2 sm:text-right">{f.v.effort} pw</span>
                    <span className={`col-span-7 text-right sm:col-span-2 ${on ? "font-semibold text-teal-800" : "text-slate-600"}`}>{on ? "Funded" : "Deferred"}</span>
                  </li>
                );
              })}
            </ol>
            <p className="border-t border-slate-200 pt-3 text-[15px] text-slate-600" aria-live="polite">{funded.used} of {capacity} person-weeks committed, {capacity - funded.used} left for discovery. Bars show RICE score.</p>
          </div>

          <div className="mt-6 grid gap-x-10 gap-y-5 text-base leading-relaxed text-slate-700 md:grid-cols-2">
            <div>
              <h3 className="text-lg font-semibold text-slate-900">What I gave up</h3>
              <p className="mt-1">A headline launch. Competitors will announce more tokenized products before this roadmap does. I accept that because the first three items make the bank the account clients operate from, and every later bet depends on holding that position.</p>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-slate-900">What would change my mind</h3>
              <p className="mt-1">
                {inTop3
                  ? `With your current inputs, sweeps rank #${ranked.indexOf(sweep) + 1} and already sit in the top three. Check that the effort estimate includes quota reporting before committing.`
                  : `Sweeps reach the top three only if effort falls from ${values.sweep.effort} to ${breakEven < 1 ? "under 1" : `about ${breakEven.toFixed(1)}`} person-weeks. ${certain < bar.score ? `Confidence alone cannot do it: at 100% the score is ${fmtScore(certain)}, against ${fmtScore(bar.score)} for ${bar.short}.` : `Full confidence would also do it, lifting the score to ${fmtScore(certain)}.`}`}
              </p>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-slate-900">Where I override the score</h3>
              <p className="mt-1">RICE ignores timing. China's new cash pooling rules took effect in September 2026 and EnsembleTX moved to 24/7 settlement in November. I would spend leftover capacity on sweep discovery now, with one gate: five eligible treasurers sign a design-partner letter, or it stops.</p>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-slate-900">Where this model is weak</h3>
              <p className="mt-1">Reach counts clients equally, though one large treasury can outweigh twenty small ones. Tickets come from people who complain, not from those who leave quietly. With real data I would weight reach by revenue and add churn interviews.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-x-10 gap-y-4 border-t-2 border-slate-900 pt-5 lg:grid-cols-12">
        <div className="lg:col-span-3">
          <h2 className="text-[22px] font-semibold text-slate-900">Success Metrics Framework</h2>
          <p className="mt-2 text-[15px] leading-relaxed text-slate-600">Three North Star metrics, each with a guardrail. Baselines and targets are illustrative.</p>
        </div>
        <div className="lg:col-span-9">
          {METRICS.map((x, i) => (
            <div key={x.name} className={`grid gap-x-8 gap-y-2 pb-5 md:grid-cols-12 ${i ? "border-t border-slate-200 pt-5" : ""}`}>
              <div className="md:col-span-4">
                <h3 className="text-lg font-semibold leading-tight text-slate-900">{x.name}</h3>
                <p className="mt-1 whitespace-nowrap text-[26px] font-semibold leading-tight text-slate-900"><span className="text-slate-500">{x.from}{x.unit}</span><span className="mx-2 text-lg font-normal text-slate-600">to</span>{x.to}{x.unit}</p>
                <p className="text-[15px] text-slate-600">{x.better === "up" ? "Higher is better" : "Lower is better"}</p>
              </div>
              <div className="text-base leading-relaxed text-slate-700 md:col-span-8">
                <p>{x.def} {x.why}</p>
                <p className="mt-1"><strong className="font-semibold text-slate-900">Guardrail:</strong> {x.guard}.</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </article>
  );
}

/* -------------------------------------------------------------------- app */

const tabFromHash = () => {
  const h = typeof window === "undefined" ? "" : window.location.hash.slice(1);
  return TABS.some((t) => t.id === h) ? h : "radar";
};

export default function FinSightWorkbench() {
  const [tab, setTab] = useState(tabFromHash);
  const [persona, setPersona] = useState("mnc");
  const [values, setValues] = useState(baseline);
  const [tickets, setTickets] = useState(TICKETS);
  const [capacity, setCapacity] = useState(40);
  const [highlight, setHighlight] = useState(null);
  const [sent, setSent] = useState([]);
  const [prd, setPrd] = useState(null);
  const nextId = useRef(1137);

  useEffect(() => {
    const f = () => setTab(tabFromHash());
    window.addEventListener("hashchange", f);
    return () => window.removeEventListener("hashchange", f);
  }, []);

  const go = (id, mark = null) => {
    setHighlight(mark);
    setTab(id);
    try { window.location.hash = id; } catch { /* sandboxed preview */ }
    if (!mark) window.scrollTo(0, 0);
  };
  const send = (id) => { setSent((s) => (s.includes(id) ? s : [...s, id])); go("rice", id); };

  const ranked = useMemo(() => rank(values), [values]);
  const funded = useMemo(() => fundedWithin(ranked, capacity), [ranked, capacity]);
  const changed = FEATURES.some((f) => SLIDERS.some((s) => values[f.id][s.key] !== f.base[s.key]));
  const signalsFor = (id) => {
    const mine = tickets.filter((t) => THEMES[t.theme] === id);
    return { total: mine.length, blockers: mine.filter((t) => t.severity === "Blocker").length };
  };

  /* Retention: each client with a blocker that a funded item fixes, weighted by confidence, times the save rate. */
  const lift = useMemo(() => {
    const best = {};
    tickets.forEach((t) => {
      const id = THEMES[t.theme];
      if (t.severity === "Blocker" && funded.ids.includes(id)) best[t.client] = Math.max(best[t.client] || 0, values[id].conf / 100);
    });
    const kept = Object.values(best).reduce((a, n) => a + n, 0) * SAVE_RATE;
    return { atRisk: Object.keys(best).length, pp: (kept / CLIENT_BASE) * 100 };
  }, [tickets, funded, values]);

  const addTicket = (t) => {
    const n = nextId.current++;
    const date = new Date().toLocaleDateString("en-GB", { day: "numeric", month: "short" });
    setTickets((all) => [{ ...t, id: `FS-${n}`, client: `NEW-${n - 1136}`, date, added: true }, ...all]);
    return `FS-${n}`;
  };

  const tabKeys = (e) => {
    const i = TABS.findIndex((t) => t.id === tab);
    const n = { ArrowRight: (i + 1) % 3, ArrowLeft: (i + 2) % 3, Home: 0, End: 2 }[e.key];
    if (n === undefined) return;
    e.preventDefault();
    go(TABS[n].id);
    document.getElementById(`tab-${TABS[n].id}`).focus();
  };

  const open = prd && ranked.find((f) => f.id === prd);
  const wrap = "mx-auto w-full max-w-[1280px] px-4 sm:px-6 lg:px-8";

  return (
    <div className="min-h-screen bg-white text-slate-900" style={{ fontFamily: '"Source Sans 3", "Source Sans Pro", system-ui, sans-serif', colorScheme: "light" }}>
      <header className="bg-slate-900 text-white">
        <div className={`${wrap} flex flex-wrap items-center gap-x-4 gap-y-2 pb-3 pt-4`}>
          <p className="text-[22px] font-semibold tracking-tight">FinSight PM Workbench</p>
          <p className="rounded border border-teal-400 px-2 py-0.5 text-sm text-teal-100">End-to-End PM Case Study • APAC Institutional Banking</p>
          <p className="text-[15px] text-slate-200 md:ml-auto">Prepared by <span className="font-semibold text-white">Minudhi Fernando</span></p>
        </div>
        <div role="tablist" aria-label="Product lifecycle" onKeyDown={tabKeys} className={`${wrap} grid grid-cols-1 gap-1 pb-2 sm:grid-cols-3 sm:pb-0`}>
          {TABS.map(({ id, label, stage, Icon }) => {
            const on = tab === id;
            return (
              <button key={id} id={`tab-${id}`} type="button" role="tab" aria-selected={on} aria-controls="panel" tabIndex={on ? 0 : -1} onClick={() => go(id)}
                className={`flex min-h-[44px] items-center gap-2.5 rounded px-3 py-2 text-left sm:rounded-b-none sm:rounded-t-md sm:py-2.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-teal-500 ${on ? "bg-white text-slate-900" : "text-slate-200 hover:bg-slate-800"}`}>
                <Icon size={19} className={`hidden shrink-0 lg:block ${on ? "text-teal-700" : "text-teal-300"}`} aria-hidden="true" />
                <span className="min-w-0"><span className="block text-base font-semibold leading-tight">{label}</span><span className={`hidden text-sm sm:block ${on ? "text-slate-600" : "text-slate-300"}`}>{stage}</span></span>
              </button>
            );
          })}
        </div>
      </header>

      <main id="panel" role="tabpanel" aria-labelledby={`tab-${tab}`} className={`${wrap} py-8 lg:py-10`}>
        {tab === "radar" && <RadarTab persona={persona} setPersona={setPersona} sent={sent} onSend={send} />}
        {tab === "rice" && (
          <RiceTab tickets={tickets} addTicket={addTicket} removeTicket={(id) => setTickets((all) => all.filter((t) => t.id !== id))}
            values={values} setValue={(id, k, n) => setValues((v) => ({ ...v, [id]: { ...v[id], [k]: n } }))}
            reset={() => setValues(baseline())} changed={changed} ranked={ranked} funded={funded} capacity={capacity} lift={lift}
            signalsFor={signalsFor} highlight={highlight} sent={sent} openPrd={setPrd} />
        )}
        {tab === "case-study" && <CaseTab tickets={tickets} ranked={ranked} changed={changed} funded={funded} capacity={capacity} setCapacity={setCapacity} values={values} go={go} reset={() => setValues(baseline())} />}
      </main>

      <footer className="border-t border-slate-300 bg-slate-50">
        <p className={`${wrap} py-5 text-sm leading-relaxed text-slate-600`}>
          Independent portfolio project by Minudhi Fernando, not affiliated with any institution named. Competitor information comes from public sources checked in December 2026. Client tickets, reach estimates and metric baselines are synthetic.
        </p>
      </footer>

      {open && <PrdDrawer f={open} rankNo={ranked.indexOf(open) + 1} signals={signalsFor(open.id)} onClose={() => setPrd(null)} />}
    </div>
  );
}
