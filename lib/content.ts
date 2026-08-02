/**
 * Every word in the experience lives here.
 *
 * The letter is written the way a younger brother actually talks: short
 * sentences, nothing poetic, one small specific detail instead of a big
 * abstract claim. If you're adapting this, swap the specifics for your own —
 * that is the whole difference between a tribute and a letter.
 */

export const OPENING_LINES = [
  'Some debts can never be repaid.',
  'But they deserve to be remembered.',
] as const;

export const RECEIPT = {
  merchant: 'Sister & Co.',
  tagline: 'open since the day i was born',
  meta: [
    { label: 'Receipt No.', value: '#000001' },
    { label: 'Date', value: 'Ongoing' },
    { label: 'Customer', value: 'A Lucky Younger Brother' },
    { label: 'Cashier', value: 'The Best Sister' },
  ],
  items: [
    { label: 'Patience', value: '∞' },
    { label: 'Late-night Talks', value: 'Countless' },
    { label: 'Belief In Me', value: '100%' },
    { label: 'Financial Support', value: 'More Than Money' },
    { label: 'Life Advice', value: 'Unlimited' },
    { label: 'Encouragement', value: 'Every Time I Needed It' },
    { label: 'Sacrifices', value: 'Too Many To Count' },
    { label: 'Love', value: 'Infinite' },
  ],
  totals: [
    { label: 'Subtotal', value: 'More Than I Knew' },
    { label: 'Discount', value: 'Never Once Asked For' },
  ],
  total: { label: 'Total', value: 'Impossible To Repay' },
  status: { label: 'Status', value: 'Already Paid.' },
  footer: ['* no refunds · no returns *', 'she wouldn’t accept one anyway'],
  barcodeCaption: '0001 · DIDI · PAID IN FULL',
} as const;

export const LETTER = {
  salutation: 'Dear Didi,',
  paragraphs: [
    'I don’t say this kind of thing out loud. So I’m writing it.',
    'I know what it cost you.',
    'Not just the money. Though there was money, and you never brought it up again. Not once.',
    'You just sent it. Then you asked if I’d eaten.',
    'I got to be the kid in this family. You didn’t get that. I only worked out recently what you gave up so I could.',
    'You picked up at 2am. Every time. You never made me feel like I was too much.',
    'I tried to work out how to pay you back. I’ve done the maths. It doesn’t work.',
    'So this is what I have instead. I’m okay now. Most of that is you.',
    'And I’m going to make you proud. That’s the whole plan.',
  ],
  closing: ['Happy Sister’s Day, Didi.', 'I love you. Sorry I’m weird about saying it.'],
  signature: '— Nehal',
} as const;

export const CREDITS = [
  { role: 'Inspired By', name: 'The strongest woman I’ve ever known.' },
  { role: 'Produced By', name: 'My Sister.' },
  { role: 'Supported By', name: 'My Sister.' },
  { role: 'Never Gave Up On', name: 'Me.' },
  { role: 'Thank You For', name: 'Everything.' },
] as const;

/** Shown after the roll, in silence, before the wish. */
export const CREDITS_CLOSING = [
  'There are people who change your life without ever asking for recognition.',
  'This is for one of them.',
] as const;

export const CREDITS_WISH = 'Happy Sister’s Day.';

export const FINALE = {
  lines: ['For everything you’ve done...', 'Thank you.'],
  signature: '— Nehal',
  action: 'Fold the Letter',
} as const;

export const FOLD = {
  /** The initial pressed into the wax. */
  monogram: 'N',
  closing: 'Some things are better kept close to the heart.',
} as const;
