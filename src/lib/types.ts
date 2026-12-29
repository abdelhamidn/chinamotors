export type Energy = "petrol" | "diesel" | "hev" | "phev" | "reev" | "ev";
export type Body = "suv" | "sedan" | "city" | "pickup" | "mpv" | "roadster";

export type Version = { n: string; p: number; l?: number };

/** Short keys keep the payload sent to the browser small. */
export type Car = {
  id: string; // brand/slug
  b: string; // brand id
  n: string; // model name
  y?: number; // year of the generation sold in Morocco
  e: Energy;
  t: Body;
  p: number; // lowest price, DH
  pm: number; // highest price, DH
  v: Version[];
  hp?: number;
  nm?: number;
  cv?: number; // fiscal horsepower
  acc?: number; // 0-100 km/h, seconds
  vmax?: number;
  bat?: number; // kWh
  r?: number; // electric range, km
  rc?: number; // city-only electric range, km
  cons?: number; // l or kWh per 100 km
  seats?: number;
  kg?: number;
  L?: number;
  W?: number;
  H?: number;
  wb?: number;
  boot?: number;
  tank?: number;
  awd: boolean;
  fast?: string; // 10-80 % on a fast charger
  w?: [number, number | null]; // years, km (-1 = unlimited)
  wb8?: [number, number | null];
};

export type Photo = { u: string; w: number; a: string; l: string; lu?: string; p: string };

export type Service = {
  oil: boolean;
  km?: [number, number];
  mo?: number;
  /** oil changes over 100,000 km when driving 20,000 km a year */
  n: [number, number];
  s?: string;
  /** true when the source is Moroccan */
  ma?: boolean;
  general?: boolean;
};

/** What the comparison and the catalogue need in the browser. */
export type SlimCar = Omit<Car, "v" | "wb" | "W" | "H" | "tank" | "cv"> & {
  bn: string;
  cn: boolean;
  img?: [string, number]; // photo path, original width
  svc: Service;
};
