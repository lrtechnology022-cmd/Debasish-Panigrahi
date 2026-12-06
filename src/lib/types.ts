export interface Settings {
  about: string;
  wa: string; // WhatsApp channel link
  email: string;
  phone: string;
  fb: string;
  ig: string;
  yt: string;
  logo: string; // media key
  hideBanner: boolean; // hide the built-in banner from the hero slider
}

export interface PressItem {
  id: string;
  kind: "video" | "clip";
  title: string;
  outlet: string;
  date: string;
  url: string;
  asset: string;
  ts: number;
}

export interface PhotoItem {
  id: string;
  asset: string;
  caption: string;
  ts: number;
}

export interface TimelineItem {
  id: string;
  year: string;
  title: string;
  text: string;
  asset: string;
  ts: number;
}

export interface Content {
  settings: Settings;
  texts: Record<string, string>;
  press: PressItem[];
  slides: PhotoItem[];
  gallery: PhotoItem[];
  timeline: TimelineItem[];
}

export type Collection = "press" | "slides" | "gallery" | "timeline";

export interface Application {
  id: string;
  name: string;
  phone: string;
  email: string;
  place: string;
  role: string;
  why: string;
  ts: number;
  status: "new" | "done" | "hidden";
}

export interface VolunteerCard {
  id: string; // same id as the application
  no: string;
  name: string;
  role: string;
  area: string;
  phone: string;
  issued: string;
  ts: number;
}
