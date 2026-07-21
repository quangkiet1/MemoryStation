export type GalleryCategoryId =
  | "all"
  | "departure"
  | "joyful-day"
  | "evening"
  | "return"
  | "day-01"
  | "day-02"
  | "day-03"
  | "group"
  | "food"
  | "candid"
  | "unassigned";

export type ImageCategoryId = Exclude<GalleryCategoryId, "all">;

export type TripImage = {
  id: string;
  src: string;
  thumbnailSrc?: string;
  alt: string;
  caption: string;
  location?: string;
  date?: string;
  time?: string;
  categories: ImageCategoryId[];
  width: number;
  height: number;
  objectPosition?: string;
};

export type SectionAnchor =
  | "top"
  | "introduction"
  | "journey"
  | "gallery"
  | "members"
  | "memories"
  | "video"
  | "route"
  | "letter"
  | "closing"
  | "departure"
  | `chapter-${number}`
  | `day-${number}`;

export type TripAction = {
  label: string;
  href: `#${SectionAnchor}`;
};

export type TripScheduleItem = {
  id: string;
  time?: string;
  timeLabel?: string;
  activity?: string;
  location?: string;
  description?: string;
};

export type TripDeparture = {
  id: string;
  date: string;
  time: string;
  arrivalDate: string;
  arrivalPeriod: string;
  label: string;
  title: string;
  description: string;
  schedule: {
    time?: string;
    activity: string;
  }[];
  coverImage: TripImage;
};

export type TripDay = {
  id: string;
  dayNumber: number;
  date: string;
  dateTime: string;
  shortTitle: string;
  overviewDescription: string;
  title: string;
  introduction: string;
  weather: string;
  mood: string;
  favoriteFood: string;
  favoriteMoment: string;
  quote: string;
  locations: string[];
  schedule: TripScheduleItem[];
  coverImage: TripImage;
  galleryImages: TripImage[];
};

export type TripChapterMood =
  | "excited"
  | "joyful"
  | "quiet"
  | "bittersweet";

export type TripChapterScheduleItem = {
  id: string;
  time?: string;
  activity: string;
  location?: string;
  description?: string;
};

export type TripChapterDetail = {
  label: string;
  value: string;
};

export type TripChapter = {
  id: string;
  order: number;
  label: string;
  date: string;
  timeLabel?: string;
  shortTitle: string;
  overviewDescription: string;
  title: string;
  description: string;
  quote?: string;
  mood: TripChapterMood;
  coverImage: TripImage;
  schedule?: TripChapterScheduleItem[];
  galleryImages: TripImage[];
  details?: TripChapterDetail[];
};

export type TripMember = {
  id: string;
  name: string;
  nickname?: string;
  role: string;
  quote: string;
  avatar: string;
  favoriteMoment?: string;
};

export type TripStatistic = {
  id: string;
  value: string;
  label: string;
  detail?: string;
};

export type RoutePoint = {
  id: string;
  order: number;
  name: string;
  dayLabel: string;
  description?: string;
};

export type GalleryCategory = {
  id: GalleryCategoryId;
  label: string;
};

export type GalleryCategoryCounts = Partial<
  Record<GalleryCategoryId, number>
>;

export type TripGalleryPage = {
  images: TripImage[];
  total: number;
  hasMore: boolean;
};

export type NavigationItem = {
  id: string;
  label: string;
  href: `#${SectionAnchor}`;
};

export type HeroContent = {
  eyebrow: string;
  title: string;
  subtitle: string;
  dateLabel: string;
  planNote: string;
  facts: string;
  compactFacts: string;
  description: string;
  image: TripImage;
  primaryAction: TripAction;
  secondaryAction: TripAction;
};

export type IntroductionContent = {
  eyebrow: string;
  title: string;
  body: string[];
  dateLabel: string;
  images: TripImage[];
};

export type SectionIntro = {
  eyebrow: string;
  title: string;
  description: string;
};

export type RouteContent = SectionIntro & {
  points: RoutePoint[];
};

export type VideoContent = {
  eyebrow: string;
  title: string;
  description: string;
  poster: TripImage;
  src?: string;
  captionsSrc?: string;
  durationLabel: string;
  emptyMessage: string;
};

export type LetterContent = {
  eyebrow: string;
  title: string;
  paragraphs: string[];
  signature: string;
};

export type ClosingContent = {
  eyebrow: string;
  title: string;
  description: string;
  image: TripImage;
  actions: TripAction[];
};

export type FooterContent = {
  note: string;
  backToTopLabel: string;
};

export type TripData = {
  siteName: string;
  destination: string;
  startDate: string;
  plannedEndDate: string;
  actualEndDate: string;
  departureDate: string;
  departureTime: string;
  arrivalDate: string;
  arrivalPeriod: string;
  returnDate: string;
  returnPeriod: string;
  dateRangeLabel: string;
  description: string;
  heroImage: string;
  totalPeople: number;
  totalPhotos: number;
  plannedCalendarDays: number;
  actualCalendarDays: number;
  navigation: NavigationItem[];
  hero: HeroContent;
  introduction: IntroductionContent;
  journeyOverview: SectionIntro;
  chapters: TripChapter[];
  route: RouteContent;
  gallerySection: SectionIntro;
  galleryCategories: GalleryCategory[];
  gallery: TripImage[];
  membersSection: SectionIntro;
  members: TripMember[];
  statisticsSection: SectionIntro;
  statistics: TripStatistic[];
  video: VideoContent;
  letter: LetterContent;
  closing: ClosingContent;
  footer: FooterContent;
};
