/** Carries what someone set up in the ad mixer, planner or budget check into the contact form. */
export interface Brief { kind: string; text: string }
let current: Brief | null = null;
export const setBrief = (b: Brief) => { current = b; dispatchEvent(new Event('brief')); };
export const getBrief = () => current;
