/**
 * SAAY content configuration.
 *
 * Everything the business owns lives here: photos, service names, prices,
 * subscription packages and contact details. Replace values in this file —
 * no layout changes needed.
 *
 * To swap a photo: replace the `src` string with the new image URL (or an
 * imported asset) and update `alt`.
 */

export type Photo = { src: string; alt: string };

const balconyImg = "/saay-assets/Balcony.jpg";
const corner2Img = "/saay-assets/Corner (2).jpg";
const cornerImg = "/saay-assets/Corner.jpg";
const girlsRoomImg = "/saay-assets/Girls Room.jpg";
const meetingRoomImg = "/saay-assets/Meeting Room.jpg";
const rec2Img = "/saay-assets/Rec (2).jpg";
const recImg = "/saay-assets/Rec.jpg";
const sharedArea2Img = "/saay-assets/Shared Area (2).jpg";
const sharedArea3Img = "/saay-assets/Shared Area (3).jpg";
const sharedAreaImg = "/saay-assets/Shared Area.jpg";
const silentRoomImg = "/saay-assets/Silent Room.jpg";

export const carouselPhotos = [
  { src: balconyImg, alt: "Balcony" },
  { src: recImg, alt: "Reception" },
  { src: rec2Img, alt: "Reception area" },
  { src: sharedArea2Img, alt: "Shared area view 2" },
  { src: sharedArea3Img, alt: "Shared area view 3" },
  { src: silentRoomImg, alt: "Silent Room" },
];

/** Temporary real-photography placeholders. Replace with real SAAY photos. */
export const photos = {
  heroMain: {
    src: balconyImg,
    alt: "Open workspace with desks and natural light",
  },
  heroDetail: {
    src: recImg,
    alt: "Desk detail with notebook and coffee",
  },
  silentRoom: {
    src: silentRoomImg,
    alt: "Individual workspace designed for quiet focus",
  },
  meeting6: {
    src: meetingRoomImg, // Task specifies "use the 'meeting room' photo for the meeting room section", so using it for both.
    alt: "Meeting room set up for a team session",
  },
  shared: {
    src: sharedAreaImg,
    alt: "People working together in a shared workspace",
  },
  quietRoom: {
    src: girlsRoomImg,
    alt: "Calm working room with soft daylight",
  },
  experienceWide: {
    src: sharedArea2Img,
    alt: "Lounge area with comfortable seating",
  },
  experienceLounge: {
    src: sharedArea3Img,
    alt: "Lounge corner with plants and armchairs",
  },
  coffee: {
    src: cornerImg,
    alt: "Freshly poured coffee on a wooden counter",
  },
  fridge: {
    src: corner2Img,
    alt: "Cold drinks and refreshments",
  },
  membership: {
    src: recImg,
    alt: "Team working around a table",
  },
} satisfies Record<string, Photo>;

export type Service = {
  id: string;
  name: string;
  capacity: string;
  description: string;
  /** Editable. Leave as a placeholder until final pricing is confirmed. */
  price: string;
  priceNote: string;
  photo: Photo;
  hasPeopleCount: boolean;
};

export const services: Service[] = [
  {
    id: "silent-room",
    name: "Silent Room",
    capacity: "Single seat",
    description:
      "An individual workspace designed for quiet focus, providing a private environment without interruptions.",
    price: "Price on request",
    priceNote: "Hourly booking",
    photo: photos.silentRoom,
    hasPeopleCount: false,
  },
  {
    id: "shared-space",
    name: "Shared Space",
    capacity: "Single seat",
    description:
      "A comfortable seat in the shared workspace — for the days you need a proper place to work, without an office.",
    price: "Price on request",
    priceNote: "Hourly or flat rate",
    photo: photos.shared,
    hasPeopleCount: false,
  },
  {
    id: "girls-room",
    name: "Girl's Room / Shared Space",
    capacity: "Single seat",
    description:
      "A dedicated shared area offered by SAAY for women who prefer a quieter, more private place to work.",
    price: "Price on request",
    priceNote: "Hourly or flat rate",
    photo: photos.quietRoom,
    hasPeopleCount: false,
  },
  {
    id: "meeting-8",
    name: "Meeting Room (Up to 8)",
    capacity: "Up to 8 people",
    description:
      "Room to spread out for team meetings, presentations and workshops, with space to think out loud.",
    price: "Price on request",
    priceNote: "Hourly booking",
    photo: photos.meeting6,
    hasPeopleCount: true,
  },
  {
    id: "meeting-15",
    name: "Meeting Room (Up to 15)",
    capacity: "Up to 15 people",
    description:
      "A larger space ideal for bigger team sessions, strategy meetings, and collaborative workshops.",
    price: "Price on request",
    priceNote: "Hourly booking",
    photo: photos.meeting6,
    hasPeopleCount: true,
  },
  {
    id: "meeting-25",
    name: "Meeting Room (20-25 People)",
    capacity: "20-25 people",
    description:
      "Our largest space, perfect for large groups, mini-conferences, or major team events.",
    price: "Price on request",
    priceNote: "Hourly booking",
    photo: photos.meeting6,
    hasPeopleCount: true,
  },
];

export type Plan = {
  id: string;
  name: string;
  tagline: string;
  price: string;
  period: string;
  features: string[];
  featured?: boolean;
};

/** Placeholder packages — replace names, prices and features when confirmed. */
export const plans: Plan[] = [
  {
    id: "flex",
    name: "Flex",
    tagline: "For the days you need a desk.",
    price: "TBC",
    period: "per month",
    features: [
      "Shared space access — days per month TBC",
      "Coffee corner included",
      "Fridge refreshments at member rates",
      "Book meeting rooms at member rates",
    ],
  },
  {
    id: "resident",
    name: "Resident",
    tagline: "For people who work here most weeks.",
    price: "TBC",
    period: "per month",
    features: [
      "Full-week shared space access",
      "Monthly meeting room hours included",
      "Coffee corner included",
      "Priority booking",
      "Guest passes — number TBC",
    ],
    featured: true,
  },
  {
    id: "team",
    name: "Team",
    tagline: "For small teams that meet often.",
    price: "TBC",
    period: "per month",
    features: [
      "Multiple member seats",
      "Larger meeting room allowance",
      "Shared invoicing",
      "Reserved space for team days",
    ],
  },
];

export const contact = {
  name: "SAAY",
  tagline: "Not only a coworking space.",
  description:
    "A calm, well-made place to work, meet and take a break — built for people who actually spend their day here.",
  address: "409 ش رمسيس العباسية, Cairo, Egypt",
  phone: "011 0836 2364",
  email: "saaywith3bqarino@gmail.com",
  hours: "Opening hours to be confirmed",
  socials: [
    { label: "Instagram", href: "https://www.instagram.com/saay.space" },
    { label: "Facebook", href: "#" },
    { label: "LinkedIn", href: "#" },
  ],
};
