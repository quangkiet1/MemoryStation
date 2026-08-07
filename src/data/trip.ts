import type {
  GalleryCategory,
  TripChapter,
  TripData,
  TripDay,
  TripDeparture,
  TripImage,
} from "@/types/trip";
import { generatedTripImageSummary } from "@/data/generated/trip-images";
import { resolveTripGallery } from "@/data/trip-gallery";
import {
  formatVietnameseDate,
  formatVietnameseDateRange,
  formatVietnameseShortDate,
} from "@/utils/date";

const START_DATE = "2026-07-06";
const PLANNED_END_DATE = "2026-07-09";
const ACTUAL_END_DATE = "2026-07-08";
const DEPARTURE_DATE = START_DATE;
const DEPARTURE_TIME = "23:45";
const ARRIVAL_DATE = "2026-07-07";
const ARRIVAL_PERIOD = "Sáng sớm";
const RETURN_DATE = ACTUAL_END_DATE;
const RETURN_PERIOD = "Sáng sớm";
const PLANNED_CALENDAR_DAYS = 4;
const ACTUAL_CALENDAR_DAYS = 3;
const TOTAL_PEOPLE = 10;
const TOTAL_PHOTOS = generatedTripImageSummary.uniqueProcessedFiles;

const LEGACY_SECOND_TRIP_DAY = "2026-07-08";

// Các số liệu mẫu cũ được giữ lại để đối chiếu, không còn hiển thị như dữ liệu thật.
export const preservedLegacyTripFacts = {
  totalLocations: 12,
  totalPhotos: TOTAL_PHOTOS,
} as const;

const heroImage = {
  id: "hero-dalat",
  src: "/images/hero/imgFirst.jpg",
  alt: "Thung lũng Đà Lạt phủ sương dưới nắng sớm",
  caption: "Thành phố hiện ra sau một lớp sương mỏng.",
  location: "Đà Lạt, Lâm Đồng",
  categories: ["joyful-day", "group"],
  width: 1920,
  height: 1080,
  objectPosition: "center 48%",
} satisfies TripImage;

const introductionImages = [
  {
    id: "intro-window",
    src: "/images/intro/_DSF1614.JPG",
    alt: "Buổi sáng nhiều sương nhìn từ cửa sổ homestay",
    caption: "Buổi sáng đầu tiên, bình yên nằm ngay ngoài ô cửa.",
    location: "Homestay",
    categories: ["joyful-day", "candid"],
    width: 1200,
    height: 900,
  },
  {
    id: "intro-luggage",
    src: "/images/intro/_DSF1564.JPG",
    alt: "Những chiếc ba lô của nhóm đặt cạnh nhau",
    caption: "Mười chiếc ba lô và rất nhiều điều chưa biết đang chờ.",
    location: "Homestay",
    categories: ["joyful-day", "group"],
    width: 900,
    height: 1200,
  },
  {
    id: "intro-pine-road",
    src: "/images/intro/_DSF1557.JPG",
    alt: "Con đường nhỏ uốn qua rừng thông Đà Lạt",
    caption: "Con đường đầu tiên dẫn cả nhóm vào màu xanh của phố núi.",
    location: "Đường vào trung tâm Đà Lạt",
    categories: ["joyful-day", "candid"],
    width: 1200,
    height: 800,
  },
] satisfies TripImage[];

const day01Gallery = [
  {
    id: "day-01-di-an",
    src: "/images/days/day-01/_DSF1614.JPG",
    alt: "Cả nhóm đi ăn bánh xá xíu",
    caption: "Tấm ảnh nhóm đầu tiên, buổi đi ăn đầy hào hứng.",
    location: "",
    categories: ["joyful-day", "group"],
    width: 1200,
    height: 900,
    objectPosition: "center 58%",
  },
  {
    id: "day-01-cheo-veo",
    src: "/images/days/day-01/DSCF0068.JPG",
    alt: "tấm ảnh đi coffe",
    caption: "Những tấm hình thật vui nhộn và đầy ấp kỉ niệm.",
    location: "Quán coffe Cheo Veo",
    categories: ["joyful-day", "food"],
    width: 900,
    height: 1200,
  },
  {
    id: "day-01-de-thuong",
    src: "/images/days/day-01/DSCF0318.JPG",
    alt: "Những tấm hình dễ thương",
    caption: "Những bước hình dễ thương biết bao giờ có lại.",
    location: "Quán coffe Cheo Veo",
    categories: ["joyful-day", "candid"],
    width: 1200,
    height: 800,
  },
] satisfies TripImage[];

const day02Gallery = [
  {
    id: "day-02-clouds",
    src: "/images/days/day-02/day-02-01.svg",
    alt: "Cả nhóm ngắm biển mây từ đồi Đa Phú",
    caption: "Một buổi sáng nhiều sương đã mở đầu cho những khung hình đáng nhớ.",
    location: "Đồi Đa Phú",
    categories: ["day-02", "group"],
    width: 1200,
    height: 900,
  },
  {
    id: "day-02-tea-hill",
    src: "/images/days/day-02/day-02-02.svg",
    alt: "Một người đi giữa những luống chè xanh ở Cầu Đất",
    caption: "Gió chạy dọc những luống chè, còn chúng mình chạy theo nắng.",
    location: "Đồi chè Cầu Đất",
    categories: ["day-02", "candid"],
    width: 900,
    height: 1200,
  },
  {
    id: "day-02-linh-phuoc",
    src: "/images/days/day-02/day-02-03.svg",
    alt: "Chi tiết mái ngói nhiều màu của chùa Linh Phước",
    caption: "Một khoảng lặng nhiều màu ở cuối buổi chiều.",
    location: "Chùa Linh Phước",
    categories: ["day-02", "candid"],
    width: 1200,
    height: 800,
  },
] satisfies TripImage[];

const day03Gallery = [
  {
    id: "day-03-coffee",
    src: "/images/days/day-03/day-03-01.svg",
    alt: "Những ly cà phê bên cửa kính nhìn ra đồi",
    caption: "Những ly cà phê, một chiếc bàn dài và buổi sáng không cần vội.",
    location: "Tiệm cà phê Túi Mơ To",
    categories: ["day-03", "food"],
    width: 1200,
    height: 900,
  },
  {
    id: "day-03-pine-picnic",
    src: "/images/days/day-03/day-03-02.svg",
    alt: "Cả nhóm ngồi trên tấm thảm giữa đồi thông",
    caption: "Không có lịch trình, chỉ có đồ ăn và những câu chuyện rất dài.",
    location: "Đồi thông ngoại ô",
    categories: ["day-03", "group"],
    width: 900,
    height: 1200,
    objectPosition: "center 40%",
  },
  {
    id: "day-03-market",
    src: "/images/days/day-03/day-03-03.svg",
    alt: "Xiên nướng bốc khói dưới ánh đèn chợ đêm",
    caption: "Mùi đồ nướng dẫn đường tốt hơn mọi chiếc bản đồ.",
    location: "Chợ Đà Lạt",
    categories: ["day-03", "food", "candid"],
    width: 1200,
    height: 800,
  },
] satisfies TripImage[];

const departureCoverImage = {
  id: "departure-cover",
  src: "/images/intro/night.png",
  alt: introductionImages[1].alt,
  caption: "Hành lý đã sẵn sàng cho chuyến xe đêm.",
  location: introductionImages[1].location,
  categories: ["departure", "group", "candid"],
  width: 960,
  height: 960,
} satisfies TripImage;

export const preservedLegacyDeparture = {
  id: "departure",
  date: DEPARTURE_DATE,
  time: DEPARTURE_TIME,
  arrivalDate: ARRIVAL_DATE,
  arrivalPeriod: ARRIVAL_PERIOD,
  label: "ĐÊM KHỞI HÀNH",
  title: "Chuyến xe đêm đưa chúng mình đến Đà Lạt",
  description: `Lúc ${DEPARTURE_TIME} ngày ${formatVietnameseDate(DEPARTURE_DATE)}, ${TOTAL_PEOPLE} thành viên cùng bước lên chuyến xe đi Đà Lạt. Chuyến đi bắt đầu trong đêm, khi mọi người mang theo hành lý, sự háo hức và rất nhiều dự định cho những ngày sắp tới.\n\nSau một đêm di chuyển, cả nhóm đến Đà Lạt vào sáng sớm ngày ${formatVietnameseDate(ARRIVAL_DATE)}. Đây cũng là lúc ngày vui chơi đầu tiên của hành trình chính thức bắt đầu.`,
  schedule: [
    {
      time: `Trước ${DEPARTURE_TIME}`,
      activity: "Cả nhóm tập trung và kiểm tra hành lý",
    },
    {
      time: DEPARTURE_TIME,
      activity: "Lên xe khởi hành đi Đà Lạt",
    },
    {
      time: "Trong đêm",
      activity: "Di chuyển đến Đà Lạt",
    },
    {
      time: `Sáng sớm ${formatVietnameseShortDate(ARRIVAL_DATE)}`,
      activity: "Đến Đà Lạt",
    },
  ],
  coverImage: {
    id: "departure-cover",
    src: "/images/intro/night.png",
    alt: introductionImages[1].alt,
    caption: "Hành lý đã sẵn sàng cho chuyến xe đêm.",
    location: introductionImages[1].location,
    categories: ["group", "candid"],
    width: introductionImages[1].width,
    height: introductionImages[1].height,
  },
} satisfies TripDeparture;

const chapters = [
  {
    id: "chapter-01",
    order: 1,
    label: "CHƯƠNG 01",
    date: DEPARTURE_DATE,
    timeLabel: DEPARTURE_TIME,
    shortTitle: "ĐÊM KHỞI HÀNH",
    overviewDescription: `${DEPARTURE_TIME} lên xe · Tâm trạng háo hức`,
    title: "Chúng mình mang theo cả sự háo hức lên chuyến xe đêm",
    description: `Lúc ${DEPARTURE_TIME} ngày ${formatVietnameseDate(DEPARTURE_DATE)}, ${TOTAL_PEOPLE} thành viên cùng mang hành lý bước lên chuyến xe đi Đà Lạt. Không ai biết những ngày phía trước sẽ diễn ra như thế nào, chỉ biết lúc ấy tất cả đều rất háo hức.\n\nSau một đêm di chuyển, cả nhóm đến Đà Lạt vào sáng sớm ngày ${formatVietnameseShortDate(ARRIVAL_DATE)}. Cái lạnh đầu ngày và cảm giác vừa đặt chân đến thành phố đã mở đầu cho hành trình mà mọi người mong chờ từ lâu.`,
    mood: "excited",
    coverImage: departureCoverImage,
    schedule: [
      {
        id: "chapter-01-gather",
        time: `Trước ${DEPARTURE_TIME}`,
        activity: "Tập trung và kiểm tra hành lý",
      },
      {
        id: "chapter-01-board",
        time: DEPARTURE_TIME,
        activity: "Lên xe đi Đà Lạt",
      },
      {
        id: "chapter-01-overnight",
        time: "Trong đêm",
        activity: "Cùng nhau di chuyển",
      },
      {
        id: "chapter-01-arrival",
        time: `Sáng sớm ${formatVietnameseShortDate(ARRIVAL_DATE)}`,
        activity: "Đến Đà Lạt",
      },
    ],
    galleryImages: [],
  },
  {
    id: "chapter-02",
    order: 2,
    label: "CHƯƠNG 02",
    date: ARRIVAL_DATE,
    shortTitle: "NGÀY RỰC RỠ NHẤT",
    overviewDescription:
      "Ăn uống, vui chơi và nhậu cùng nhau · Ngày có nhiều tiếng cười nhất",
    title: "Ngày mà tất cả chúng mình đã cười thật nhiều",
    description: `Sau những giấc ngủ chập chờn lướt qua màn đêm, mười đứa mình chính thức mở mắt đón bình minh Đà Lạt vào rạng sáng ${formatVietnameseShortDate(ARRIVAL_DATE)}. Bước xuống xe, hơi lạnh đặc trưng của phố núi lùa qua từng nếp áo.\n\nGiữa những con đường vẫn đang chìm trong vẻ tĩnh mịch tinh khôi, mười mảnh ghép vô thức kéo cao cổ áo, nép sát vào nhau hơn một chút. Bao nhiêu mệt mỏi bỗng chốc tan biến, chỉ còn lại những ánh mắt lấp lánh nụ cười. Ngày rong chơi đầu tiên của chúng mình đã bắt đầu bằng một sớm mai trong trẻo và ấm áp như thế.\n\nSau khi đến Đà Lạt vào sáng sớm, cả nhóm bắt đầu một ngày đầy năng lượng. Chúng mình cùng nhau đi chơi, ăn uống, chụp ảnh và tận hưởng không khí của thành phố.\n\nBuổi tối, cả nhóm ngồi lại cùng nhau, ăn uống, nhậu và kể đủ thứ chuyện. Có những khoảnh khắc lúc ấy chỉ thấy vui, nhưng sau này nhìn lại mới nhận ra đó chính là phần rực rỡ nhất của cả chuyến đi.`,
    quote:
      "Ngày hôm đó, chúng mình đã vui như thể chuyến đi vẫn còn rất dài.",
    mood: "joyful",
    coverImage: {
      id: "day-01-cover",
      src: "/images/days/day-01/_DSF1565.JPG",
      alt: "Hồ Xuân Hương trong màn sương buổi sớm",
      caption: "Ngày vui chơi đầu tiên bắt đầu trong màn sương sớm.",
      location: "Đà Lạt",
      categories: ["joyful-day"],
      width: 1200,
      height: 900,
    },
    schedule: [
      {
        id: "chapter-02-arrival",
        time: "Sáng sớm",
        activity: "Đến Đà Lạt",
      },
      {
        id: "chapter-02-morning",
        time: "Buổi sáng",
        activity: "Ăn sáng và bắt đầu đi chơi",
      },
      {
        id: "chapter-02-noon",
        time: "Buổi trưa",
        activity: "Ăn uống cùng nhau",
      },
      {
        id: "chapter-02-afternoon",
        time: "Buổi chiều",
        activity: "Tham quan và chụp ảnh",
      },
      {
        id: "chapter-02-evening",
        time: "Buổi tối",
        activity: "Cả nhóm ăn uống, nhậu và trò chuyện",
      },
    ],
    galleryImages: day01Gallery,
    details: [
      { label: "Thời tiết", value: "18°C, nhiều sương mù" },
      { label: "Tâm trạng", value: "Hóa hức, tò mò, rộn rã" },
      { label: "Món nhớ nhất", value: "Bánh mì xíu mại" },
      { label: "Khoảnh khắc", value: "Cùng nhau đi ăn" },
    ],
  },
  {
    id: "chapter-03",
    order: 3,
    label: "CHƯƠNG 03",
    date: ARRIVAL_DATE,
    timeLabel: "Cuối ngày",
    shortTitle: "KHOẢNH KHẮC MỌI THỨ ĐỔI HƯỚNG",
    overviewDescription:
      "Một người bạn nhận tin buồn · Chuyến đi phải thay đổi",
    title: "Niềm vui chậm lại sau một tin buồn",
    description: `Ngày đầu tiên đã diễn ra với rất nhiều tiếng cười. Nhưng đến cuối ngày, một người bạn trong nhóm bất ngờ nhận được tin buồn.\n\nKhông ai chuẩn bị trước cho khoảnh khắc ấy. Chuyến đi vốn được dự kiến kéo dài đến ngày ${formatVietnameseShortDate(PLANNED_END_DATE)} buộc phải thay đổi. Cả nhóm quyết định thu xếp hành lý và trở về Sài Gòn sớm vào sáng hôm sau.\n\nKhông cần kể rõ điều gì đã xảy ra. Chỉ cần nhớ rằng từ khoảnh khắc đó, không khí của chuyến đi đã chậm lại.`,
    quote:
      "Có những khoảnh khắc khiến một chuyến đi đang vui bỗng trở nên thật yên lặng.",
    mood: "quiet",
    coverImage: introductionImages[2],
    galleryImages: [],
  },
  {
    id: "chapter-04",
    order: 4,
    label: "CHƯƠNG 04",
    date: RETURN_DATE,
    timeLabel: RETURN_PERIOD,
    shortTitle: "CHUYẾN XE TRỞ VỀ SỚM",
    overviewDescription:
      "Trở về Sài Gòn · Một đoạn kết nhiều tiếc nuối",
    title: "Đà Lạt vẫn còn đó, nhưng chuyến đi đã phải dừng lại",
    description: `Sáng sớm ngày ${formatVietnameseDate(RETURN_DATE)}, cả nhóm thu dọn hành lý và lên xe trở về Sài Gòn.\n\nTheo kế hoạch ban đầu, chúng mình vẫn còn thêm thời gian ở Đà Lạt. Vẫn còn những địa điểm chưa đi, những bức ảnh chưa chụp và những câu chuyện chưa kịp kể.\n\nChuyến xe rời khỏi thành phố sớm hơn dự kiến. Không ai nói quá nhiều, nhưng có lẽ trong lòng mỗi người đều có một chút tiếc nuối.`,
    quote:
      "Chúng mình rời Đà Lạt sớm hơn dự định, mang theo cả niềm vui lẫn những điều còn dang dở.",
    mood: "bittersweet",
    coverImage: introductionImages[1],
    schedule: [
      {
        id: "chapter-04-packing",
        time: RETURN_PERIOD,
        activity: "Thu dọn hành lý",
      },
      {
        id: "chapter-04-leave-stay",
        activity: "Chuẩn bị rời nơi ở",
      },
      {
        id: "chapter-04-board",
        activity: "Lên xe trở về Sài Gòn",
      },
      {
        id: "chapter-04-end",
        activity: "Chuyến đi chính thức kết thúc sớm",
      },
    ],
    galleryImages: [],
  },
] satisfies TripChapter[];

// Dữ liệu minh họa cũ được giữ nguyên để người dùng đối chiếu, nhưng không được
// đưa vào câu chuyện thực tế vì nhóm đã trở về từ sáng sớm 08/07/2026.
export const preservedLegacyPlannedDays = [
  {
    id: "day-02",
    dayNumber: 2,
    date: formatVietnameseDate(LEGACY_SECOND_TRIP_DAY),
    dateTime: LEGACY_SECOND_TRIP_DAY,
    shortTitle: "Trọn một ngày tại Đà Lạt",
    overviewDescription: "",
    title: "Một ngày ở giữa những kỷ niệm",
    introduction:
      "Ngày thứ hai tại Đà Lạt là lúc cả nhóm tiếp tục khám phá những địa điểm mới, cùng nhau ăn uống, chụp ảnh và lưu lại những khoảnh khắc tự nhiên nhất của chuyến đi.\n\nCác địa điểm và hoạt động cụ thể sẽ được cập nhật sau.",
    weather: "",
    mood: "",
    favoriteFood: "",
    favoriteMoment: "",
    quote: "",
    locations: [],
    schedule: [],
    coverImage: {
      id: "day-02-cover",
      src: "/images/days/day-02/day-02-cover.svg",
      alt: "Biển mây và rừng thông nhìn từ đồi Đa Phú",
      caption: "Một ngày ở giữa những kỷ niệm.",
      location: "Đà Lạt",
      categories: ["day-02"],
      width: 1200,
      height: 900,
    },
    galleryImages: day02Gallery,
  },
  {
    id: "day-03",
    dayNumber: 3,
    date: formatVietnameseDate(PLANNED_END_DATE),
    dateTime: PLANNED_END_DATE,
    shortTitle: "Ngày cuối và lên xe trở về",
    overviewDescription: "",
    title: "Ngày cuối cùng, chúng mình bắt đầu thấy nhớ",
    introduction:
      "Ngày 09/07/2026 là ngày cuối của cả nhóm tại Đà Lạt. Mọi người tiếp tục những hoạt động còn lại, chụp những bức ảnh cuối, thu dọn hành lý và chuẩn bị lên xe trở về.",
    weather: "",
    mood: "",
    favoriteFood: "",
    favoriteMoment: "",
    quote: "",
    locations: [],
    schedule: [
      {
        id: "day-03-morning",
        timeLabel: "Buổi sáng",
        activity: "Bắt đầu ngày cuối tại Đà Lạt",
      },
      {
        id: "day-03-daytime",
        timeLabel: "Trong ngày",
        activity: "Tiếp tục tham quan và chụp ảnh",
      },
      {
        id: "day-03-packing",
        timeLabel: "Cuối hành trình",
        activity: "Thu dọn hành lý",
      },
      {
        id: "day-03-return",
        activity: "Lên xe trở về",
      },
    ],
    coverImage: {
      id: "day-03-cover",
      src: "/images/days/day-03/day-03-cover.svg",
      alt: "Những người bạn ngồi cạnh nhau giữa đồi thông",
      caption: "Ngày cuối cùng, chúng mình bắt đầu thấy nhớ.",
      location: "Đà Lạt",
      categories: ["day-03", "group"],
      width: 1200,
      height: 900,
      objectPosition: "center 45%",
    },
    galleryImages: day03Gallery,
  },
] satisfies TripDay[];

export const galleryCategories = [
  { id: "all", label: "Tất cả" },
  { id: "departure", label: "Đêm khởi hành" },
  { id: "joyful-day", label: "Ngày vui nhất" },
  { id: "food", label: "Ăn uống" },
  { id: "evening", label: "Buổi tối cùng nhau" },
  { id: "group", label: "Ảnh nhóm" },
  { id: "candid", label: "Ảnh chụp lén" },
  { id: "return", label: "Chuyến xe trở về" },
  { id: "unassigned", label: "Chưa phân loại" },
] satisfies GalleryCategory[];

const gallery = resolveTripGallery([...day01Gallery, departureCoverImage]);

export const preservedLegacyGallery = [
  ...day02Gallery,
  ...day03Gallery,
] satisfies TripImage[];

const TRIP_DESCRIPTION =
  "Có những chuyến đi không diễn ra trọn vẹn như dự định, nhưng những gì đã cùng nhau trải qua vẫn đủ để trở thành một kỷ niệm dài.";

// Hai đoạn giới thiệu cũ được lưu để đối chiếu vì có chi tiết thời lượng không
// còn đúng với hành trình thực tế. Nội dung này không được render.
export const preservedLegacyIntroduction = [
  `Đồng hồ điểm ${DEPARTURE_TIME} ngày ${formatVietnameseDate(DEPARTURE_DATE)}, chuyến xe mang theo thanh xuân của chúng mình lăn bánh. Từ những chiếc vali ních chặt đồ được chuẩn bị vội vã, đến khoảnh khắc 10 đứa cười nói rôm rả bước lên xe, giấc mơ Đà Lạt đã không còn là những dòng tin nhắn dang dở. Bốn ngày trôi qua tựa như một cái chớp mắt, nhưng lại đong đầy hơi ấm. Đủ để 10 người kề vai nhau đi qua những đoạn đèo mù sương, hít hà cái se lạnh của sớm mai, và rộn vang tiếng cười bên mâm cơm nghi ngút khói.`,
  `Ngày ${formatVietnameseShortDate(PLANNED_END_DATE)}, tụi mình lên xe trở về. Hành trang mang theo giờ đây nặng trĩu những khung hình và vô vàn câu chuyện chưa kể hết. Để rồi mai này, dù thời gian có trôi đi bao lâu, chỉ cần lật giở lại những ký ức này, tim mình vẫn sẽ rung lên những nhịp đập rộn rã, và chúng ta vẫn sẽ cười tươi hệt như ngày hôm đó.`,
] as const;

export const preservedLegacyCopy = {
  introductionTitle: "Một chuyến đi bắt đầu từ những cuộc trò chuyện vu vơ",
  firstDay: {
    shortTitle: "Đến Đà Lạt vào sáng sớm",
    overviewDescription: "Ngày vui chơi đầu tiên",
    title: "Buổi sáng đầu tiên tại Đà Lạt",
    schedule: ["Đến Đà Lạt", "Bắt đầu hành trình ngày đầu tiên"],
  },
} as const;

export const tripData = {
  siteName: "ĐÀ LẠT — CHUYẾN ĐI NGẮN, KỶ NIỆM DÀI",
  destination: "Đà Lạt",
  startDate: START_DATE,
  plannedEndDate: PLANNED_END_DATE,
  actualEndDate: ACTUAL_END_DATE,
  departureDate: DEPARTURE_DATE,
  departureTime: DEPARTURE_TIME,
  arrivalDate: ARRIVAL_DATE,
  arrivalPeriod: ARRIVAL_PERIOD,
  returnDate: RETURN_DATE,
  returnPeriod: RETURN_PERIOD,
  dateRangeLabel: formatVietnameseDateRange(START_DATE, ACTUAL_END_DATE),
  description: TRIP_DESCRIPTION,
  heroImage: heroImage.src,
  totalPeople: TOTAL_PEOPLE,
  totalPhotos: TOTAL_PHOTOS,
  plannedCalendarDays: PLANNED_CALENDAR_DAYS,
  actualCalendarDays: ACTUAL_CALENDAR_DAYS,
  navigation: [
    { id: "nav-departure", label: "Khởi hành", href: "#chapter-01" },
    { id: "nav-joyful", label: "Ngày vui nhất", href: "#chapter-02" },
    { id: "nav-turn", label: "Đổi hướng", href: "#chapter-03" },
    { id: "nav-return", label: "Trở về", href: "#chapter-04" },
  ],
  hero: {
    eyebrow: "A SHORT TRIP, A LONG MEMORY",
    title: "ĐÀ LẠT",
    subtitle: "CHUYẾN ĐI NGẮN, KỶ NIỆM DÀI",
    dateLabel: formatVietnameseDateRange(START_DATE, ACTUAL_END_DATE, "."),
    planNote: `Dự kiến trở về ${formatVietnameseShortDate(PLANNED_END_DATE)} · Thực tế trở về sớm vào sáng ${formatVietnameseShortDate(RETURN_DATE)}`,
    facts: `${TOTAL_PEOPLE} người · 01 chuyến xe đêm · 01 ngày rực rỡ · Một đoạn kết dang dở`,
    compactFacts: `${TOTAL_PEOPLE} người · 06–08/07/2026`,
    description: TRIP_DESCRIPTION,
    image: heroImage,
    primaryAction: { label: "Bắt đầu câu chuyện", href: "#introduction" },
    secondaryAction: {
      label: "Xem những khoảnh khắc vui nhất",
      href: "#chapter-02",
    },
  },
  introduction: {
    eyebrow: "CHƯƠNG MỞ ĐẦU",
    title: "Một hành trình không trọn vẹn nhưng để lại cho mọi người nhiều kỷ niệm",
    body: [
      "Ban đầu, 10 mảnh ghép đã 'set kèo' sẽ càn quét Đà Lạt đến hết ngày 09/07/2026. Chuyến xe đêm 23:45 ngày 06/07 chở theo mười chiếc vali chứa đầy sự háo hức đã lăn bánh suôn sẻ. Ngày đầu tiên trôi qua hệt như một giấc mơ: không khí se lạnh, những bữa ăn ồn ào như vỡ chợ, và một buổi tối quây quần bên nhau cười đến nội thương.",
      "Nhưng chuyến đi này lại quyết định chơi hệ 'bất ngờ chưa bà già'. Một tin không vui ập đến vào cuối ngày khiến cả đám phải hối hả cuốn gói, chào tạm biệt Đà Lạt vội vàng vào ngay sáng 08/07. Dù hụt hẫng, dù đồ đẹp mang theo chưa kịp mặc hết, nhưng đó lại là lúc tụi mình thấy rõ nhất sự quan tâm và gắn kết dành cho nhau.",
      "Trang web này được code ra để lưu giữ một hành trình tuy bị 'cắt sóng' giữa chừng nhưng lại cực kỳ đậm sâu. Nơi đây giữ lại nụ cười rạng rỡ của ngày mùng 7, những cái ôm an ủi vội vã của sáng mùng 8, và cất giùm chúng mình những tọa độ chưa kịp đến.",
      "Hẹn Đà Lạt một ngày không xa, 10 đứa mình sẽ quay lại để viết nốt đoạn kết còn đang bỏ ngỏ!",
    ],
    dateLabel: `Khởi hành ${formatVietnameseShortDate(DEPARTURE_DATE)} · Đến Đà Lạt ${formatVietnameseShortDate(ARRIVAL_DATE)} · Trở về sớm ${formatVietnameseDate(RETURN_DATE)}`,
    images: introductionImages,
  },
  journeyOverview: {
    eyebrow: "BỐN CHƯƠNG CẢM XÚC",
    title: "Một chuyến đi, bốn nhịp cảm xúc",
    description:
      "Từ háo hức, rực rỡ đến khoảng lặng và chuyến xe trở về sớm — mọi phần của câu chuyện đều được giữ lại theo đúng thứ tự đã xảy ra.",
  },
  chapters,
  route: {
    eyebrow: "DÒNG THỜI GIAN",
    title: "Từ đêm háo hức đến chuyến xe trở về sớm",
    description:
      "Bốn cột mốc giữ lại nhịp cảm xúc của một hành trình đã đổi hướng sớm hơn dự kiến.",
    points: [
      {
        id: "timeline-chapter-01",
        order: 1,
        name: "Đêm khởi hành",
        dayLabel: `${DEPARTURE_TIME} · ${formatVietnameseDate(DEPARTURE_DATE)}`,
      },
      {
        id: "timeline-chapter-02",
        order: 2,
        name: "Ngày rực rỡ nhất",
        dayLabel: formatVietnameseDate(ARRIVAL_DATE),
      },
      {
        id: "timeline-chapter-03",
        order: 3,
        name: "Khoảnh khắc mọi thứ đổi hướng",
        dayLabel: `Cuối ngày ${formatVietnameseDate(ARRIVAL_DATE)}`,
      },
      {
        id: "timeline-chapter-04",
        order: 4,
        name: "Chuyến xe trở về sớm",
        dayLabel: `${RETURN_PERIOD} · ${formatVietnameseDate(RETURN_DATE)}`,
      },
    ],
  },
  gallerySection: {
    eyebrow: "ALBUM KÝ ỨC",
    title: "Những khoảnh khắc vẫn đáng nhớ",
    description:
      "Những khung hình thật từ đêm khởi hành và ngày vui nhất: có ảnh nhóm, ảnh ăn uống và cả những khoảnh khắc tự nhiên không ai kịp nhìn vào máy.",
  },
  galleryCategories,
  gallery,
  membersSection: {
    eyebrow: "MƯỜI MẢNH GHÉP",
    title: `${TOTAL_PEOPLE} người — ${PLANNED_CALENDAR_DAYS} ngày — Một hành trình`,
    description:
      "Mỗi người một tính cách, một vai trò, nhưng cùng nhau tạo nên những kỷ niệm không thể thay thế.",
  },
  members: [
    {
      id: "member-01",
      name: "Chị Suzie",
      role: "Chủ mưu",
      quote: "Kỷ niệm riêng đang chờ được bổ sung.",
      avatar: "/images/placeholders/member-1.jpg",
    },
    {
      id: "member-02",
      name: "Mai Linh",
      role: "TikToker chính hiệu",
      quote: "Kỷ niệm riêng đang chờ được bổ sung.",
      avatar: "/images/placeholders/member-2.JPG",
    },
    {
      id: "member-03",
      name: "Chị Zen",
      role: "Chị Zen ngầu lòi",
      quote: "Kỷ niệm riêng đang chờ được bổ sung.",
      avatar: "/images/placeholders/member-3.jpg",
    },
    {
      id: "member-04",
      name: "Thảo Linh",
      role: "MLinh đáng yêu",
      quote: "Kỷ niệm riêng đang chờ được bổ sung.",
      avatar: "/images/placeholders/member-4.jpg",
    },
    {
      id: "member-05",
      name: "AZui",
      role: "Gấu trắng gang gang",
      quote: "Kỷ niệm riêng đang chờ được bổ sung.",
      avatar: "/images/placeholders/member-5.jpg",
    },
    {
      id: "member-06",
      name: "Vy",
      role: "Bạn đồng hành của anh Bin",
      quote: "Kỷ niệm riêng đang chờ được bổ sung.",
      avatar: "/images/placeholders/member-6.jpg",
    },
    {
      id: "member-07",
      name: "Anh Bin",
      role: "Bin đáng yêu",
      quote: "Kỷ niệm riêng đang chờ được bổ sung.",
      avatar: "/images/placeholders/member-7.jpg",
    },
    {
      id: "member-08",
      name: "Hoàng Minh",
      role: "Gấu nâu năng động",
      quote: "Kỷ niệm riêng đang chờ được bổ sung.",
      avatar: "/images/placeholders/member-8.jpg",
    },
    {
      id: "member-09",
      name: "Hoài Phúc",
      role: "Thư kí Gấu Trúc",
      quote: "Kỷ niệm riêng đang chờ được bổ sung.",
      avatar: "/images/placeholders/member-9.jpg",
    },
    {
      id: "member-10",
      name: "Quang Kiệt",
      role: "Anh photograper trầm tính",
      quote: "Kỷ niệm riêng đang chờ được bổ sung.",
      avatar: "/images/placeholders/member-10.jpg",
    },
  ],
  statisticsSection: {
    eyebrow: "NHỮNG CON SỐ ĐÁNG NHỚ",
    title: "Một chuyến đi ngắn, nhiều điều còn ở lại",
    description:
      "Không cần những con số được đặt ra cho đủ đầy; chỉ giữ lại các dấu mốc thật và những điều cả nhóm vẫn nhớ.",
  },
  statistics: [
    { id: "stat-people", value: String(TOTAL_PEOPLE), label: "thành viên" },
    { id: "stat-departure-time", value: DEPARTURE_TIME, label: "giờ khởi hành" },
    {
      id: "stat-night-bus",
      value: "01",
      label: "chuyến xe đêm",
    },
    {
      id: "stat-joyful-day",
      value: "01",
      label: "ngày rực rỡ",
    },
    {
      id: "stat-ended-early",
      value: "02",
      label: "ngày kết thúc sớm hơn dự kiến",
    },
    {
      id: "stat-return-date",
      value: formatVietnameseShortDate(RETURN_DATE),
      label: "ngày trở về",
    },
    {
      id: "stat-unvisited-places",
      value: "Nhiều",
      label: "địa điểm còn chưa kịp đến",
    },
    {
      id: "stat-memorable-moments",
      value: String(TOTAL_PHOTOS),
      label: "ảnh từ kho gốc",
    },
  ],
  video: {
    eyebrow: "THƯỚC PHIM KỶ NIỆM",
    title: "Một phút để trở lại hành trình ấy",
    description:
      "Những đoạn phim ngắn từ chuyến xe đêm đến ngày vui nhất, cùng tiếng cười và những khoảnh khắc máy quay vô tình giữ lại.",
    src: "/images/video/0802.mp4",
    poster: {
      id: "video-poster",
      src: "/images/video/video-poster.svg",
      alt: "Ảnh bìa video với rừng thông và nhóm bạn ở Đà Lạt",
      caption: "Một chuyến đi ngắn được kể lại trong một thước phim kỷ niệm.",
      location: "Đà Lạt",
      categories: ["group"],
      width: 1600,
      height: 900,
    },
    durationLabel: "01:24",
    emptyMessage:
      "Video kỷ niệm đang được hoàn thiện. Hãy thay đường dẫn video trong src/data/trip.ts khi tệp đã sẵn sàng.",
  },
  letter: {
    eyebrow: "MỘT TRANG NHẬT KÝ",
    title: "Gửi chuyến đi thanh xuân rực rỡ của 10 đứa mình",
    paragraphs: [
      "Chúng mình đã bắt đầu hành trình bằng tất cả sự háo hức. Chuyến xe đêm rộn rã, buổi sáng se lạnh đầu tiên chạm ngõ Đà Lạt, những bữa ăn ồn ào tiếng cười và cả buổi tối quây quần bên nhau... mọi thứ đều trọn vẹn và vui vẻ đến lạ.",
      "Sáng ngày 08/07, chúng mình rời Đà Lạt sớm hơn dự định một chút. Hành trang mang về vẫn còn nợ lại vài điểm chưa kịp đi, vài bức ảnh chưa kịp bấm máy và những câu chuyện dở dang. Nhưng có lẽ, để lại một chút tiếc nuối như thế chính là cái cớ hoàn hảo nhất để tụi mình hẹn nhau quay trở lại vào một ngày không xa.",
      "Điều tuyệt vời nhất suy cho cùng không phải là chuyến đi kéo dài bao lâu, mà là trong những ngày tháng ngắn ngủi ấy, **10 đứa mình** đã thực sự trọn vẹn kề vai bên nhau.",
      "Sau này khi nhìn lại, chắc chắn chúng ta sẽ chỉ nhớ rằng: Mùa hè năm ấy, tụi mình đã có một chuyến đi vô cùng đáng giá!",
    ],
    signature: "Đà Lạt · 06/07/2026 — 08/07/2026",
  },
  closing: {
    eyebrow: "VÀ CÂU CHUYỆN VẪN CÒN",
    title: "Chuyến đi dừng lại sớm. Kỷ niệm thì không.",
    description:
      "Chúng mình đã rời Đà Lạt trước dự định, nhưng những tiếng cười của ngày hôm đó vẫn còn ở lại.",
    image: {
      id: "closing-group",
      src: "/images/closing/closing_DatLat.jpg",
      alt: "Nhóm bạn đứng nhìn thung lũng Đà Lạt lúc chiều muộn",
      caption: "Một lần ngoái lại trước khi trở về.",
      location: "Đà Lạt",
      categories: ["return", "group"],
      width: 1920,
      height: 1100,
      objectPosition: "center 45%",
    },
    actions: [
      { label: "Xem lại từ đầu", href: "#top" },
      { label: "Xem ngày vui nhất", href: "#chapter-02" },
      { label: "Mở album ảnh", href: "#gallery" },
    ],
  },
  footer: {
    note: "Được tạo để lưu giữ những ngày đáng nhớ.",
    backToTopLabel: "Trở về đầu trang",
  },
} satisfies TripData;

export default tripData;
