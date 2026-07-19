import type {
  GalleryCategory,
  TripData,
  TripDay,
  TripDeparture,
  TripImage,
} from "@/types/trip";
import {
  formatVietnameseDate,
  formatVietnameseDateRange,
  formatVietnameseShortDate,
} from "@/utils/date";

const START_DATE = "2026-07-06";
const END_DATE = "2026-07-09";
const DEPARTURE_DATE = START_DATE;
const DEPARTURE_TIME = "23:45";
const ARRIVAL_DATE = "2026-07-07";
const ARRIVAL_PERIOD = "Sáng sớm";
const FIRST_TRIP_DAY = ARRIVAL_DATE;
const SECOND_TRIP_DAY = "2026-07-08";
const RETURN_DATE = END_DATE;
const TOTAL_CALENDAR_DAYS = 4;
const TOTAL_TRIP_DAYS = 3;
const TOTAL_PEOPLE = 11;
const TOTAL_LOCATIONS = 12;
const TOTAL_PHOTOS = 486;

const heroImage = {
  id: "hero-dalat",
  src: "/images/hero/imgFirst.jpg",
  alt: "Thung lũng Đà Lạt phủ sương dưới nắng sớm",
  caption: "Thành phố hiện ra sau một lớp sương mỏng.",
  location: "Đà Lạt, Lâm Đồng",
  categories: ["day-01", "group"],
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
    categories: ["day-01", "candid"],
    width: 1200,
    height: 900,
  },
  {
    id: "intro-luggage",
    src: "/images/intro/_DSF1564.JPG",
    alt: "Những chiếc ba lô của nhóm đặt cạnh nhau",
    caption: "Mười một chiếc ba lô và rất nhiều điều chưa biết đang chờ.",
    location: "Homestay",
    categories: ["day-01", "group"],
    width: 900,
    height: 1200,
  },
  {
    id: "intro-pine-road",
    src: "/images/intro/_DSF1557.JPG",
    alt: "Con đường nhỏ uốn qua rừng thông Đà Lạt",
    caption: "Con đường đầu tiên dẫn cả nhóm vào màu xanh của phố núi.",
    location: "Đường vào trung tâm Đà Lạt",
    categories: ["day-01", "candid"],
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
    categories: ["day-01", "group"],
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
    categories: ["day-01", "food"],
    width: 900,
    height: 1200,
  },
  {
    id: "day-01-de-thuong",
    src: "/images/days/day-01/DSCF0318.JPG",
    alt: "Những tấm hình dễ thương",
    caption: "Những bước hình dễ thương biết bao giờ có lại.",
    location: "Quán coffe Cheo Veo",
    categories: ["day-01", "candid"],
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

const departure = {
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

const days = [
  {
    id: "day-01",
    dayNumber: 1,
    date: formatVietnameseDate(FIRST_TRIP_DAY),
    dateTime: FIRST_TRIP_DAY,
    shortTitle: "Đến Đà Lạt vào sáng sớm",
    overviewDescription: "Ngày vui chơi đầu tiên",
    title: "Buổi sáng đầu tiên tại Đà Lạt",
    introduction: `Sau những giấc ngủ chập chờn lướt qua màn đêm, mười một đứa mình chính thức mở mắt đón bình minh Đà Lạt vào rạng sáng ${formatVietnameseShortDate(DEPARTURE_DATE)}. Bước xuống xe, hơi lạnh đặc trưng của phố núi lùa qua từng nếp áo.\n\nGiữa những con đường vẫn đang chìm trong vẻ tĩnh mịch tinh khôi, mười một mảnh ghép vô thức kéo cao cổ áo, nép sát vào nhau hơn một chút. Bao nhiêu mệt mỏi bỗng chốc tan biến, chỉ còn lại những ánh mắt lấp lánh nụ cười. Ngày rong chơi đầu tiên của chúng mình đã bắt đầu bằng một sớm mai trong trẻo và ấm áp như thế.`,
    weather: "18°C, nhiều sương mù",
    mood: "Hóa hức, tò mò, rộn rã",
    favoriteFood: "Bánh mì xíu mại",
    favoriteMoment: "Cùng nhau đi ăn",
    quote: "",
    locations: [],
    schedule: [
      {
        id: "day-01-arrival",
        timeLabel: "Sáng sớm",
        activity: "Đến Đà Lạt",
      },
      {
        id: "day-01-morning",
        timeLabel: "Buổi sáng",
        activity: "Bắt đầu hành trình ngày đầu tiên",
      },
      {
        id: "day-01-updating",
        activity: "Các hoạt động tiếp theo sẽ được cập nhật sau",
      },
    ],
    coverImage: {
      id: "day-01-cover",
      src: "/images/days/day-01/_DSF1565.JPG",
      alt: "Hồ Xuân Hương trong màn sương buổi sớm",
      caption: "Ngày vui chơi đầu tiên bắt đầu trong màn sương sớm.",
      location: "Đà Lạt",
      categories: ["day-01"],
      width: 1200,
      height: 900,
    },
    galleryImages: day01Gallery,
  },
  {
    id: "day-02",
    dayNumber: 2,
    date: formatVietnameseDate(SECOND_TRIP_DAY),
    dateTime: SECOND_TRIP_DAY,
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
    date: formatVietnameseDate(RETURN_DATE),
    dateTime: RETURN_DATE,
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
  { id: "day-01", label: "Ngày 01" },
  { id: "day-02", label: "Ngày 02" },
  { id: "day-03", label: "Ngày 03" },
  { id: "group", label: "Ảnh nhóm" },
  { id: "food", label: "Đồ ăn" },
  { id: "candid", label: "Ảnh chụp lén" },
] satisfies GalleryCategory[];

const gallery = [
  ...day01Gallery,
  ...day02Gallery,
  ...day03Gallery,
] satisfies TripImage[];

export const tripData = {
  siteName: `Đà Lạt — ${TOTAL_CALENDAR_DAYS} Days, 1 Story`,
  destination: "Đà Lạt",
  startDate: START_DATE,
  endDate: END_DATE,
  departureDate: DEPARTURE_DATE,
  departureTime: DEPARTURE_TIME,
  arrivalDate: ARRIVAL_DATE,
  arrivalPeriod: ARRIVAL_PERIOD,
  firstTripDay: FIRST_TRIP_DAY,
  returnDate: RETURN_DATE,
  dateRangeLabel: formatVietnameseDateRange(START_DATE, END_DATE),
  description:
    "Một đêm di chuyển và ba ngày tại Đà Lạt để cùng nhau lưu lại một phần thanh xuân.",
  heroImage: heroImage.src,
  totalCalendarDays: TOTAL_CALENDAR_DAYS,
  totalTripDays: TOTAL_TRIP_DAYS,
  totalPeople: TOTAL_PEOPLE,
  totalLocations: TOTAL_LOCATIONS,
  totalPhotos: TOTAL_PHOTOS,
  navigation: [
    { id: "nav-home", label: "Trang đầu", href: "#top" },
    { id: "nav-journey", label: "Hành trình", href: "#journey" },
    { id: "nav-gallery", label: "Album", href: "#gallery" },
    { id: "nav-members", label: "Thành viên", href: "#members" },
    { id: "nav-memories", label: "Kỷ niệm", href: "#memories" },
  ],
  hero: {
    eyebrow: "NHẬT KÝ HÀNH TRÌNH",
    title: "ĐÀ LẠT",
    subtitle: `${TOTAL_CALENDAR_DAYS} DAYS, 1 STORY`,
    description: `Một đêm trên xe, ba ngày ở phố núi và một câu chuyện của ${TOTAL_PEOPLE} chúng mình.`,
    image: heroImage,
    primaryAction: { label: "Bắt đầu hành trình", href: "#introduction" },
    secondaryAction: { label: "Xem album ảnh", href: "#gallery" },
  },
  introduction: {
    eyebrow: "CHƯƠNG MỞ ĐẦU",
    title: "Một chuyến đi bắt đầu từ những cuộc trò chuyện vu vơ",
    body: [
      `Đồng hồ điểm ${DEPARTURE_TIME} ngày ${formatVietnameseDate(DEPARTURE_DATE)}, chuyến xe mang theo thanh xuân của chúng mình lăn bánh. Từ những chiếc vali ních chặt đồ được chuẩn bị vội vã, đến khoảnh khắc 11 đứa cười nói rôm rả bước lên xe, giấc mơ Đà Lạt đã không còn là những dòng tin nhắn dang dở. Bốn ngày trôi qua tựa như một cái chớp mắt, nhưng lại đong đầy hơi ấm. Đủ để 11 người kề vai nhau đi qua những đoạn đèo mù sương, hít hà cái se lạnh của sớm mai, và rộn vang tiếng cười bên mâm cơm nghi ngút khói.`,
      `Ngày ${formatVietnameseShortDate(RETURN_DATE)}, tụi mình lên xe trở về. Hành trang mang theo giờ đây nặng trĩu những khung hình và vô vàn câu chuyện chưa kể hết. Để rồi mai này, dù thời gian có trôi đi bao lâu, chỉ cần lật giở lại những ký ức này, tim mình vẫn sẽ rung lên những nhịp đập rộn rã, và chúng ta vẫn sẽ cười tươi hệt như ngày hôm đó.`,
    ],
    dateLabel: `Khởi hành đêm ${formatVietnameseShortDate(DEPARTURE_DATE)} · Đến Đà Lạt sáng ${formatVietnameseShortDate(ARRIVAL_DATE)} · Trở về ngày ${formatVietnameseDate(RETURN_DATE)}`,
    images: introductionImages,
  },
  journeyOverview: {
    eyebrow: "MỘT ĐÊM · BA NGÀY",
    title: "Bốn phần, cùng ghép thành một hành trình",
    description:
      `Một đêm di chuyển đến Đà Lạt, ba ngày vui chơi tại phố núi và ${TOTAL_PEOPLE} thành viên cùng nhau viết nên câu chuyện này.`,
  },
  departure,
  days,
  route: {
    eyebrow: "DÒNG THỜI GIAN",
    title: "Từ chuyến xe đêm đến ngày trở về",
    description:
      "Sáu cột mốc giúp chúng mình nhớ rõ hành trình đã bắt đầu, tiếp diễn và khép lại như thế nào.",
    points: [
      {
        id: "timeline-departure",
        order: 1,
        name: "Lên xe khởi hành đi Đà Lạt",
        dayLabel: `${DEPARTURE_TIME} · ${formatVietnameseDate(DEPARTURE_DATE)}`,
      },
      {
        id: "timeline-overnight",
        order: 2,
        name: "Di chuyển đến Đà Lạt",
        dayLabel: `Trong đêm ${formatVietnameseShortDate(DEPARTURE_DATE)}`,
      },
      {
        id: "timeline-arrival",
        order: 3,
        name: "Đến Đà Lạt",
        dayLabel: `${ARRIVAL_PERIOD} · ${formatVietnameseDate(ARRIVAL_DATE)}`,
      },
      {
        id: "timeline-day-01",
        order: 4,
        name: "DAY 01 bắt đầu",
        dayLabel: formatVietnameseDate(FIRST_TRIP_DAY),
      },
      {
        id: "timeline-day-02",
        order: 5,
        name: "DAY 02",
        dayLabel: formatVietnameseDate(SECOND_TRIP_DAY),
      },
      {
        id: "timeline-day-03-return",
        order: 6,
        name: "DAY 03 và lên xe trở về",
        dayLabel: formatVietnameseDate(RETURN_DATE),
      },
    ],
  },
  gallerySection: {
    eyebrow: "ALBUM KÝ ỨC",
    title: `${TOTAL_PHOTOS} lần chúng mình muốn giữ thời gian ở lại`,
    description:
      "Một vài khung hình được chọn từ đêm khởi hành và ba ngày tại Đà Lạt: có ảnh rõ nét, ảnh rung tay và cả những khoảnh khắc không ai kịp nhìn vào máy.",
  },
  galleryCategories,
  gallery,
  membersSection: {
    eyebrow: "MƯỜI MỘT MẢNH GHÉP",
    title: `${TOTAL_PEOPLE} người — ${TOTAL_CALENDAR_DAYS} ngày — Một hành trình`,
    description:
      "Mỗi người một tính cách, một vai trò, nhưng cùng nhau tạo nên những kỷ niệm không thể thay thế.",
  },
  members: [
    {
      id: "member-01",
      name: "Thành viên 01",
      role: "Bạn đồng hành",
      quote: "Kỷ niệm riêng đang chờ được bổ sung.",
      avatar: "/images/placeholders/avatar.svg",
    },
    {
      id: "member-02",
      name: "Thành viên 02",
      role: "Bạn đồng hành",
      quote: "Kỷ niệm riêng đang chờ được bổ sung.",
      avatar: "/images/placeholders/avatar.svg",
    },
    {
      id: "member-03",
      name: "Thành viên 03",
      role: "Bạn đồng hành",
      quote: "Kỷ niệm riêng đang chờ được bổ sung.",
      avatar: "/images/placeholders/avatar.svg",
    },
    {
      id: "member-04",
      name: "Thành viên 04",
      role: "Bạn đồng hành",
      quote: "Kỷ niệm riêng đang chờ được bổ sung.",
      avatar: "/images/placeholders/avatar.svg",
    },
    {
      id: "member-05",
      name: "Thành viên 05",
      role: "Bạn đồng hành",
      quote: "Kỷ niệm riêng đang chờ được bổ sung.",
      avatar: "/images/placeholders/avatar.svg",
    },
    {
      id: "member-06",
      name: "Thành viên 06",
      role: "Bạn đồng hành",
      quote: "Kỷ niệm riêng đang chờ được bổ sung.",
      avatar: "/images/placeholders/avatar.svg",
    },
    {
      id: "member-07",
      name: "Thành viên 07",
      role: "Bạn đồng hành",
      quote: "Kỷ niệm riêng đang chờ được bổ sung.",
      avatar: "/images/placeholders/avatar.svg",
    },
    {
      id: "member-08",
      name: "Thành viên 08",
      role: "Bạn đồng hành",
      quote: "Kỷ niệm riêng đang chờ được bổ sung.",
      avatar: "/images/placeholders/avatar.svg",
    },
    {
      id: "member-09",
      name: "Thành viên 09",
      role: "Bạn đồng hành",
      quote: "Kỷ niệm riêng đang chờ được bổ sung.",
      avatar: "/images/placeholders/avatar.svg",
    },
    {
      id: "member-10",
      name: "Thành viên 10",
      role: "Bạn đồng hành",
      quote: "Kỷ niệm riêng đang chờ được bổ sung.",
      avatar: "/images/placeholders/avatar.svg",
    },
    {
      id: "member-11",
      name: "Thành viên 11",
      role: "Bạn đồng hành",
      quote: "Kỷ niệm riêng đang chờ được bổ sung.",
      avatar: "/images/placeholders/avatar.svg",
    },
  ],
  statisticsSection: {
    eyebrow: "NHỮNG CON SỐ ĐÁNG NHỚ",
    title: "Có những điều chỉ cần đếm lại là đã thấy vui",
    description:
      "Một đêm khởi hành, ba ngày tại Đà Lạt và những dấu mốc giúp cả nhóm nhớ lại hành trình.",
  },
  statistics: [
    {
      id: "stat-calendar-days",
      value: String(TOTAL_CALENDAR_DAYS).padStart(2, "0"),
      label: "ngày hành trình",
    },
    {
      id: "stat-night-bus",
      value: String(TOTAL_CALENDAR_DAYS - TOTAL_TRIP_DAYS).padStart(2, "0"),
      label: "chuyến xe đêm",
    },
    {
      id: "stat-trip-days",
      value: String(TOTAL_TRIP_DAYS).padStart(2, "0"),
      label: "ngày tại Đà Lạt",
    },
    { id: "stat-people", value: String(TOTAL_PEOPLE), label: "thành viên" },
    { id: "stat-departure-time", value: DEPARTURE_TIME, label: "giờ khởi hành" },
    {
      id: "stat-first-morning",
      value: formatVietnameseShortDate(FIRST_TRIP_DAY),
      label: "buổi sáng đầu tiên",
    },
    {
      id: "stat-return-date",
      value: formatVietnameseShortDate(RETURN_DATE),
      label: "ngày trở về",
    },
    { id: "stat-locations", value: String(TOTAL_LOCATIONS), label: "địa điểm" },
    { id: "stat-photos", value: String(TOTAL_PHOTOS), label: "bức ảnh" },
  ],
  video: {
    eyebrow: "THƯỚC PHIM KỶ NIỆM",
    title: "Một phút để trở lại hành trình ấy",
    description:
      "Những đoạn phim ngắn từ chuyến xe đêm đến ba ngày ở phố núi, cùng tiếng cười và những khoảnh khắc máy quay vô tình giữ lại.",
    poster: {
      id: "video-poster",
      src: "/images/video/video-poster.svg",
      alt: "Ảnh bìa video với rừng thông và nhóm bạn ở Đà Lạt",
      caption: "Một đêm và ba ngày được kể lại trong một thước phim ngắn.",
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
    title: "Gửi Đà Lạt của những ngày ấy",
    paragraphs: [
      `Chuyến đi bắt đầu vào lúc ${DEPARTURE_TIME} ngày ${formatVietnameseDate(DEPARTURE_DATE)}, khi ${TOTAL_PEOPLE} đứa cùng mang hành lý bước lên chuyến xe đi Đà Lạt.`,
      `Sau một đêm di chuyển, chúng mình đến nơi vào sáng sớm ngày ${formatVietnameseShortDate(ARRIVAL_DATE)}. Cái lạnh đầu ngày và cảm giác vừa đặt chân đến một thành phố mới đã trở thành khoảnh khắc mở đầu cho ba ngày thật đáng nhớ.`,
      `Đến ngày ${formatVietnameseShortDate(RETURN_DATE)}, chuyến đi dần đi đến cuối. Nhưng những tiếng cười, những bức ảnh và những câu chuyện của ${TOTAL_PEOPLE} chúng mình vẫn sẽ được giữ lại ở đây.`,
    ],
    signature: `Đà Lạt · Đêm ${formatVietnameseShortDate(DEPARTURE_DATE)} — Ngày ${formatVietnameseDate(RETURN_DATE)}`,
  },
  closing: {
    eyebrow: "VÀ CÂU CHUYỆN VẪN CÒN",
    title: "Chuyến đi kết thúc. Kỷ niệm thì không.",
    description:
      `Từ chuyến xe lúc ${DEPARTURE_TIME} ngày ${formatVietnameseShortDate(DEPARTURE_DATE)}, buổi sáng đầu tiên tại Đà Lạt ngày ${formatVietnameseShortDate(FIRST_TRIP_DAY)} đến ngày trở về ${formatVietnameseDate(RETURN_DATE)} — tất cả đã trở thành một phần thanh xuân của ${TOTAL_PEOPLE} chúng mình.`,
    image: {
      id: "closing-group",
      src: "/images/closing/closing-group.svg",
      alt: "Nhóm bạn đứng nhìn thung lũng Đà Lạt lúc chiều muộn",
      caption: "Một lần ngoái lại trước khi trở về.",
      location: "Đà Lạt",
      categories: ["day-03", "group"],
      width: 1920,
      height: 1080,
      objectPosition: "center 45%",
    },
    actions: [
      { label: "Xem lại từ đầu", href: "#top" },
      { label: "Mở album ảnh", href: "#gallery" },
      { label: "Xem video kỷ niệm", href: "#video" },
    ],
  },
  footer: {
    note: "Được tạo để lưu giữ những ngày đáng nhớ.",
    backToTopLabel: "Trở về đầu trang",
  },
} satisfies TripData;

export default tripData;
