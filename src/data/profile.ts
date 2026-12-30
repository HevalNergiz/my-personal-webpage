export interface TrackItem {
  id: string;
  artist: string;
  title: string;
  album: string;
  /** Full song length; the player itself streams a 30 second preview */
  durationSec: number;
  cover: string;
  previewUrl: string;
  appleMusicUrl: string;
}

export interface AffiliationPhoto {
  src: string;
  alt: string;
  /** Handwritten caption on the instant frame */
  caption: string;
  /** Orange film-camera date imprint */
  stamp: string;
}

export interface AffiliationItem {
  id: string;
  name: string;
  shortName: string;
  role: string;
  summary: string;
  href: string;
  photo: AffiliationPhoto;
}

export const PROFILE = {
  name: "Heval Nergiz",
  email: "hello@hevalnergiz.com",
  portrait: "/images/portraits/heval-editorial.webp",
  socials: [
    { label: "Twitter", href: "https://twitter.com/HevalNergizz" },
    { label: "GitHub", href: "https://github.com/HevalNergiz" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/hevalnergiz/" },
    { label: "Instagram", href: "https://www.instagram.com/hevalnergiz.css/" },
  ],
};

export const AFFILIATIONS: AffiliationItem[] = [
  {
    id: "saga",
    name: "Saga",
    shortName: "Saga",
    role: "Software Developer",
    summary: "AI legal software with a small product team from Oslo.",
    href: "https://www.sagalegal.io",
    photo: {
      src: "/images/part-of/saga-real.webp",
      alt: "The Saga team around a fire pit on a snowy Norwegian mountain at sunset",
      caption: "team offsite, Norway",
      stamp: "'26 01 24",
    },
  },
  {
    id: "tum",
    name: "Technical University of Munich",
    shortName: "TUM",
    role: "Information Engineering",
    summary: "Studying Information Engineering at TUM Campus Heilbronn.",
    href: "https://www.tum.de",
    photo: {
      src: "/images/part-of/tum-real.webp",
      alt: "Welcome Day 2026 at TUM Campus Heilbronn auditorium",
      caption: "welcome day, Heilbronn",
      stamp: "'26 10 12",
    },
  },
  {
    id: "rotaract",
    name: "Rotaract Club of Karşıyaka",
    shortName: "Rotaract",
    role: "Volunteer",
    summary: "Community projects and charity drives with friends in İzmir.",
    href: "https://karsiyakarotaract.com",
    photo: {
      src: "/images/part-of/rotaract-real.webp",
      alt: "Rotaract Club of Karşıyaka members at a club meeting",
      caption: "club meeting, Karşıyaka",
      stamp: "'26 07 08",
    },
  },
  {
    id: "ial",
    name: "İzmir Atatürk High School Alumni Association",
    shortName: "İAL",
    role: "Alumni Member",
    summary: "Alumni initiatives that support current students' education.",
    href: "https://www.ialmezun.org.tr",
    photo: {
      src: "/images/part-of/ial-real.webp",
      alt: "Historic yellow facade of İzmir Atatürk High School on its 131st year",
      caption: "131 years, İzmir",
      stamp: "'19 04 23",
    },
  },
];

/* Official previews and artwork, streamed from Apple's iTunes Search API CDN (nothing is self-hosted) */
export const ROCK_TRACKS: TrackItem[] = [
  {
    id: "lost-horse",
    artist: "Asaf Avidan",
    title: "Lost Horse",
    album: "Anagnorisis",
    durationSec: 232,
    cover: "https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/7a/77/f7/7a77f7e6-fc07-2760-08c8-2264169eb69e/199538461190.jpg/300x300bb.jpg",
    previewUrl:
      "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/50/f2/5c/50f25ce0-88d5-5560-4e84-4204da3ccb6e/mzaf_2297074519804156757.plus.aac.p.m4a",
    appleMusicUrl: "https://music.apple.com/us/album/lost-horse/1831731302?i=1831731305",
  },
  {
    id: "ben-zargana",
    artist: "Teoman",
    title: "Ben, Zargana, Deus Ex Machina",
    album: "ben, zargana, deus ex machina",
    durationSec: 339,
    cover: "https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/09/45/8c/09458c9b-77e7-7ae2-c4a2-c6949691c4c5/0.jpg/300x300bb.jpg",
    previewUrl:
      "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/14/da/1d/14da1df4-6627-f750-60c3-a0518bcc5e32/mzaf_11580696332462809754.plus.aac.p.m4a",
    appleMusicUrl: "https://music.apple.com/tr/album/ben-zargana-deus-ex-machina/6849735381?i=6849735382",
  },
  {
    id: "viva-la-vida",
    artist: "Coldplay",
    title: "Viva la Vida",
    album: "Viva la Vida or Death and All His Friends",
    durationSec: 241,
    cover: "https://is1-ssl.mzstatic.com/image/thumb/Music115/v4/52/aa/85/52aa851f-15b7-6322-f91f-df84b15b7b19/190295978044.jpg/300x300bb.jpg",
    previewUrl:
      "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/a3/30/8e/a3308eed-d8b7-e0b3-f09d-5e1b0f4d660a/mzaf_8517946447501075134.plus.aac.p.m4a",
    appleMusicUrl: "https://music.apple.com/us/album/viva-la-vida/1122773394?i=1122773680",
  },
  {
    id: "we-could-be-the-same",
    artist: "maNga",
    title: "We Could Be the Same",
    album: "We Could Be the Same - EP",
    durationSec: 183,
    cover: "https://is1-ssl.mzstatic.com/image/thumb/Music113/v4/4b/ca/d2/4bcad2e5-59f6-42c9-65f7-9544e2ce7dee/cover.jpg/300x300bb.jpg",
    previewUrl:
      "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview125/v4/6d/c2/63/6dc263be-9409-e8c3-a592-757d5771c4a8/mzaf_16551828707910069492.plus.aac.p.m4a",
    appleMusicUrl: "https://music.apple.com/tr/album/we-could-be-the-same-istanbul/1517067170?i=1517067180",
  },
  {
    id: "i-wanna-be-yours",
    artist: "Arctic Monkeys",
    title: "I Wanna Be Yours",
    album: "AM",
    durationSec: 184,
    cover: "https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/69/9c/b5/699cb5d6-115c-ff73-9d26-e57ea4350d72/887828031795.png/300x300bb.jpg",
    previewUrl:
      "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/8b/0c/df/8b0cdfe6-f619-1ab0-366a-73be84c04dec/mzaf_14055369509528206797.plus.aac.p.m4a",
    appleMusicUrl: "https://music.apple.com/us/album/i-wanna-be-yours/663097964?i=663098065",
  },
  {
    id: "the-unforgiven",
    artist: "Metallica",
    title: "The Unforgiven",
    album: "Metallica",
    durationSec: 387,
    cover: "https://is1-ssl.mzstatic.com/image/thumb/Music125/v4/9e/80/1b/9e801b06-67fa-0990-2d15-85480ad3cd46/850007452025.png/300x300bb.jpg",
    previewUrl:
      "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/e1/40/05/e140059b-26a0-c172-971d-36729e592efb/mzaf_18093629255421562770.plus.aac.p.m4a",
    appleMusicUrl: "https://music.apple.com/us/album/the-unforgiven/1572046434?i=1572046440",
  },
];

export const WATCH_CALIBRES = [
  { id: "vintage", label: "18,000 vph", sub: "Cal. 266 · 2.5 Hz", beatRate: 5 },
  { id: "modern", label: "28,800 vph", sub: "4 Hz Sweep", beatRate: 8 },
  { id: "step", label: "1 Hz", sub: "Deadbeat", beatRate: 1 },
];
