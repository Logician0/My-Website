/** Content for the ad mixer and the campaign planner. All of it is example material. */

export interface Shot { name: string; sec: number; film: string; make: string; hybrid: 'film' | 'make' }

export const shots: Shot[] = [
  { name: 'Sunrise over a mountain spring', sec: 3, film: 'Travel and a location permit', make: 'The mountain location', hybrid: 'make' },
  { name: 'Bottle rises out of the water', sec: 2, film: 'A water tank and a macro lens', make: 'The water shot', hybrid: 'make' },
  { name: 'She puts it on', sec: 4, film: 'An actor and a make-up artist', make: 'The actor', hybrid: 'film' },
  { name: 'Ingredients burst apart', sec: 3, film: 'A high-speed camera', make: 'The slow-motion burst', hybrid: 'make' },
  { name: 'The founder says why', sec: 5, film: 'You, in one room, with one light', make: "The founder's line, as an AI presenter", hybrid: 'film' },
  { name: 'Bottle and offer', sec: 3, film: 'A product table and lights', make: 'The product shot, from your photos', hybrid: 'make' },
];

export interface Plan {
  id: string; label: string; brand: string;
  topics: string[]; hook: string; cta: string;
  page: { title: string; text: string; fields: string[]; button: string };
  chat: { them: string; us: string; done: string };
}

export const plans: Plan[] = [
  { id: 'skin', label: 'A skincare brand', brand: 'Your skincare brand',
    topics: ['Why your face feels tight after washing', 'The founder reads a one-star review', 'A morning routine in 15 seconds'],
    hook: "Tight skin isn't clean skin.", cta: 'Shop now',
    page: { title: 'The face wash that leaves skin soft', text: 'Free delivery on your first order', fields: ['Size', 'Pin code'], button: 'Order now' },
    chat: { them: 'Is this okay for oily skin?', us: "Yes, it's made for daily use. Here's your order link.", done: 'Order placed' } },
  { id: 'homes', label: 'A property firm', brand: 'Your property firm',
    topics: ['Three papers to check before you book', 'What this budget buys in this area', 'A full site tour in 30 seconds'],
    hook: 'Check three papers before you book a flat.', cta: 'Get the list',
    page: { title: 'The free pre-booking checklist', text: 'Sent to your WhatsApp', fields: ['Name', 'Phone'], button: 'Send it to me' },
    chat: { them: 'Got it. Can I visit on Sunday?', us: 'Yes. Does 11 am or 4 pm suit you?', done: 'Site visit booked' } },
  { id: 'food', label: 'A restaurant', brand: 'Your restaurant',
    topics: ['Why the biryani takes six hours', 'The chef tries a street version', 'What to order on a first visit'],
    hook: "Tonight's biryani started at 5 am.", cta: 'Book a table',
    page: { title: 'Book a table for tonight', text: 'Takes under a minute', fields: ['Guests', 'Time'], button: 'Hold my table' },
    chat: { them: 'Table for four tonight?', us: '8:30 is open. Shall I hold it for you?', done: 'Table booked' } },
  { id: 'class', label: 'A coaching class', brand: 'Your institute',
    topics: ['Why good students freeze in exams', 'One hard question, solved in a minute', 'A topper shows their notebook'],
    hook: 'You know the answer. Then the clock starts.', cta: 'Join a free class',
    page: { title: 'Free exam-practice class', text: 'Live this Saturday', fields: ['Student name', 'Class'], button: 'Save my seat' },
    chat: { them: 'Is it live or recorded?', us: 'Live, so you can ask questions. Your seat is saved.', done: 'Seat confirmed' } },
];
