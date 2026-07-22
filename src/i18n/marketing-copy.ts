import type { Locale } from "@/lib/i18n";

const vi = {
  meta: {
    title: "Chuẩn bị nhu cầu trước khi thiết kế nhà phố | Home Vision",
    description:
      "Home Vision giúp gia đình lần đầu xây nhà phố làm rõ nhu cầu, thống nhất ưu tiên và chuẩn bị concept để trao đổi rõ ràng với kiến trúc sư trước khi thiết kế.",
    keywords: [
      "chuẩn bị trước khi thiết kế nhà",
      "xác định nhu cầu xây nhà",
      "brief thiết kế nhà",
      "lần đầu xây nhà phố",
      "trao đổi với kiến trúc sư",
    ],
  },
  controls: {
    skip: "Đi tới nội dung chính",
    navLabel: "Điều hướng chính",
    themeLight: "Chuyển sang giao diện sáng",
    themeDark: "Chuyển sang giao diện tối",
    language: "Ngôn ngữ",
    switchLanguage: "Switch to English",
  },
  nav: {
    process: "Cách hoạt động",
    brief: "Brief mẫu",
    faq: "Câu hỏi",
    scope: "Phạm vi và dữ liệu",
    cta: "Bắt đầu Home DNA miễn phí",
    console: "Mở console",
  },
  hero: {
    eyebrow: "Dành cho gia đình lần đầu xây nhà phố",
    title: "Hiểu rõ nhu cầu trước khi thiết kế nhà phố.",
    lead: "Home Vision giúp gia đình thống nhất ưu tiên, nhìn thấy điểm chưa rõ và chuẩn bị concept để trao đổi với kiến trúc sư.",
    secondary: "Xem brief mẫu",
    imageAlt:
      "Mô hình nhà phố cùng các lớp nhu cầu, zoning và vật liệu được sắp xếp để làm rõ concept trước thiết kế",
    caption:
      "Minh họa quá trình sắp xếp nhu cầu, ràng buộc và zoning trước khi thiết kế.",
  },
  problem: {
    title: "Trước khi thiết kế nhà, gia đình cần thống nhất điều gì?",
    intro:
      "Lần đầu xây nhà thường bắt đầu bằng nhiều ý tưởng rời rạc. Điều cần làm rõ trước tiên là nhu cầu sống, mức ưu tiên, giới hạn và những điểm chưa thống nhất giữa các thành viên.",
    items: [
      {
        title: "Mỗi người hình dung một ngôi nhà khác nhau",
        body: "Một người ưu tiên bếp rộng, người khác cần phòng riêng hoặc sân thoáng. Nếu chưa nói rõ, các mong muốn dễ bị hiểu là đã thống nhất.",
      },
      {
        title: "Ảnh đẹp chưa nói hết nhu cầu",
        body: "Ảnh tham khảo cho thấy gu thẩm mỹ, nhưng không thể hiện đầy đủ thói quen, ngân sách, khu đất và điều gia đình sẵn sàng đánh đổi.",
      },
      {
        title: "Thay đổi nhỏ có thể kéo theo nhiều quyết định",
        body: "Thêm lưu trữ, đổi vị trí phòng hoặc tăng ánh sáng đều có thể ảnh hưởng đến lối đi, diện tích và những ưu tiên đã chốt trước đó.",
      },
    ],
  },
  process: {
    title: "Cách Home Vision giúp xác định nhu cầu xây nhà",
    statement:
      "Một cuộc tư vấn có cấu trúc thay vì bắt đầu từ trang trắng. Mỗi câu trả lời được giữ lại để gia đình hiểu concept hình thành từ đâu.",
    items: [
      {
        title: "Chia sẻ cách gia đình đang sống",
        body: "Ghi lại thành viên, thói quen, số phòng, ưu tiên, tình trạng khu đất và ảnh tham khảo nếu có.",
      },
      {
        title: "Nhìn rõ điều quan trọng",
        body: "Home DNA nhóm các nhu cầu, chỉ ra điểm còn mâu thuẫn và giải thích căn cứ của từng gợi ý.",
      },
      {
        title: "Mang concept đi thảo luận",
        body: "Brief tổng hợp nhu cầu, giả định và điểm đánh đổi để gia đình trao đổi rõ ràng hơn với kiến trúc sư.",
      },
    ],
  },
  paths: {
    title: "Đã có đất hay chưa có đất, bạn vẫn có thể bắt đầu đúng chỗ.",
    intro:
      "Home Vision tách hai lộ trình để concept phản ánh đúng mức thông tin gia đình đang có, không biến giả định thành kết luận kỹ thuật.",
    known: {
      title: "Đã có đất",
      body: "Nhập kích thước ước lượng, hướng tiếp cận và đặc điểm đường vào. Concept sẽ ghi rõ dữ liệu nào do bạn cung cấp và điểm nào cần kiến trúc sư kiểm tra.",
      alt: "Mô hình phân tích khu đất nhà phố hẹp với lối tiếp cận, nắng và các khối zoning sơ bộ",
    },
    unknown: {
      title: "Chưa có đất",
      body: "Bắt đầu từ nhu cầu sống và khoảng không gian mong muốn. Kết quả là hồ sơ tiêu chí khu đất để tham khảo, không phải lời khuyên mua một lô đất cụ thể.",
      alt: "Các nhu cầu không gian được đối chiếu với nhiều dạng khu đất trước khi lựa chọn",
    },
  },
  proof: {
    eyebrow: "Brief mẫu",
    title: "Một Home Vision Brief gồm những gì?",
    intro:
      "Brief là tài liệu concept giúp gia đình và chuyên gia cùng nhìn vào một bộ nhu cầu, giả định và quyết định. Nó hỗ trợ trao đổi trước khi bước vào thiết kế kỹ thuật.",
    items: [
      "Tóm tắt nhu cầu và ưu tiên của gia đình",
      "Gợi ý có căn cứ, lợi ích và điểm đánh đổi",
      "Điểm còn mâu thuẫn hoặc thiếu thông tin",
      "Concept bố trí và moodboard để cùng thảo luận",
    ],
    note: "Nội dung trong brief mẫu là dữ liệu minh họa, không phải dự án thật.",
    alt: "Mô hình nhà phố cùng các nhóm ưu tiên, lớp zoning và phương án khối sơ bộ trong brief trước thiết kế",
    caption:
      "Minh họa cách brief liên kết nhu cầu, điểm đánh đổi và concept để cùng thảo luận trước thiết kế.",
  },
  change: {
    title: "Thấy phần thay đổi trước khi đổi concept.",
    intro:
      "Khi gia đình muốn điều chỉnh một chi tiết, Home Vision tách rõ phần sẽ thay đổi, phần được giữ nguyên và điểm đánh đổi cần cân nhắc trước khi tạo phiên bản tiếp theo.",
    requestLabel: "Yêu cầu của gia đình",
    request: "“Mình muốn có thêm chỗ lưu trữ trong bếp.”",
    note: "Ví dụ minh họa cách một yêu cầu được chuyển thành quyết định có thể kiểm tra.",
    details: [
      ["Phần thay đổi", "Vùng tủ và khu vực thao tác trong bếp"],
      ["Phần giữ nguyên", "Vị trí bếp, phòng ăn và lối đi chính"],
      ["Điểm đánh đổi", "Diện tích mặt bàn có thể giảm nhẹ"],
      ["Trước khi cập nhật", "Bạn xem tác động và xác nhận lựa chọn"],
    ],
  },
  scope: {
    title: "Bắt đầu miễn phí để biết điều gì cần làm rõ.",
    intro:
      "Gói khám phá miễn phí (Free Explorer) tập trung vào những quyết định đầu tiên, đủ để gia đình nhận ra Home Vision có phù hợp với dự án của mình hay không.",
    items: [
      {
        title: "Home DNA và mức ưu tiên",
        body: "Một bản tổng hợp điều gia đình cần, muốn và sẵn sàng đánh đổi.",
      },
      {
        title: "Gợi ý có giải thích",
        body: "Mỗi gợi ý đi cùng căn cứ, lợi ích và điểm cần cân nhắc.",
      },
      {
        title: "Điểm chưa thống nhất",
        body: "Nhìn thấy một điểm chưa thống nhất hoặc thông tin còn thiếu trước khi thiết kế.",
      },
      {
        title: "Concept đầu tiên",
        body: "Một tài liệu định hướng để gia đình bắt đầu trao đổi với kiến trúc sư.",
      },
    ],
    boundaryTitle: "Rõ giới hạn cũng là một phần của sự tin cậy.",
    boundaryIntro:
      "Home Vision hỗ trợ giai đoạn chuẩn bị nhu cầu. Các quyết định kỹ thuật vẫn cần chuyên gia có chuyên môn và hiểu khu đất thực tế.",
    boundaries: [
      "Không thay thế kiến trúc sư hoặc kỹ sư.",
      "Không tạo bản vẽ kỹ thuật hay bản vẽ thi công.",
      "Không yêu cầu địa chỉ chính xác hoặc giấy tờ đất trong phiên bản đầu.",
      "Bạn có thể xem, xuất và yêu cầu xóa dữ liệu dự án.",
      "Dữ liệu không được dùng để huấn luyện theo mặc định.",
    ],
  },
  faq: {
    title: "Những câu hỏi cần rõ trước khi bắt đầu.",
    intro:
      "Các câu trả lời dưới đây giúp bạn xác định Home Vision phù hợp ở giai đoạn nào và đâu là phần vẫn cần kiến trúc sư hoặc kỹ sư kiểm tra.",
    items: [
      {
        question: "Home Vision có thay thế kiến trúc sư không?",
        answer:
          "Không. Home Vision giúp gia đình làm rõ nhu cầu và chuẩn bị concept để trao đổi. Kiến trúc sư và kỹ sư vẫn chịu trách nhiệm kiểm tra khu đất, quy chuẩn, kết cấu, kỹ thuật và hồ sơ thi công.",
      },
      {
        question: "Tôi chưa có đất thì có sử dụng được không?",
        answer:
          "Có. Bạn có thể bắt đầu từ thành viên, thói quen và mức ưu tiên. Home Vision tạo hồ sơ tiêu chí khu đất và concept không phụ thuộc một lô đất cụ thể, với các giả định được ghi rõ.",
      },
      {
        question: "Concept có thể dùng để thi công không?",
        answer:
          "Không. Concept là tài liệu định hướng để thảo luận. Trước khi xây dựng, dự án cần hồ sơ thiết kế kỹ thuật, kiểm tra pháp lý và xác nhận của các chuyên gia phù hợp.",
      },
      {
        question: "Home Vision khác ChatGPT hoặc ảnh Pinterest thế nào?",
        answer:
          "Ảnh tham khảo giúp nói về phong cách, còn công cụ trò chuyện chung có thể tóm tắt ý tưởng. Home Vision tập trung lưu nhu cầu có cấu trúc, chỉ ra điểm chưa thống nhất, giải thích căn cứ của từng gợi ý và giữ lại quyết định qua các lần thay đổi.",
      },
      {
        question: "Tôi cần chuẩn bị thông tin gì?",
        answer:
          "Bạn chỉ cần bắt đầu bằng số thành viên, cách sinh hoạt, không gian mong muốn và điều gia đình ưu tiên. Nếu đã có đất, bạn có thể thêm kích thước ước lượng và đặc điểm đường vào.",
      },
      {
        question: "Dữ liệu gia đình và khu đất được xử lý thế nào?",
        answer:
          "Phiên bản đầu không yêu cầu địa chỉ chính xác, giấy tờ đất, thu nhập chính xác hoặc ảnh thành viên. Bạn có thể xem, xuất và yêu cầu xóa dữ liệu dự án. Dữ liệu không dùng để huấn luyện theo mặc định.",
      },
      {
        question: "Gói khám phá miễn phí bao gồm những gì?",
        answer:
          "Bạn có thể bắt đầu Home DNA, xem mức ưu tiên, một gợi ý được giải thích, một điểm còn mâu thuẫn hoặc thiếu thông tin và concept đầu tiên để đánh giá mức độ phù hợp.",
      },
      {
        question: "Hiện Home Vision hỗ trợ loại nhà nào?",
        answer:
          "Giai đoạn đầu tập trung vào gia đình chuẩn bị xây nhà phố. Biệt thự, căn hộ, cải tạo, công trình thương mại và dự án cần bản vẽ kỹ thuật chưa nằm trong phạm vi hỗ trợ.",
      },
    ],
  },
  closing: {
    title: "Bắt đầu từ việc hiểu rõ điều gia đình bạn thực sự cần.",
    note: "Concept để thảo luận. Không phải bản vẽ thi công.",
    footerLabel: "Điều hướng cuối trang",
    homeLabel: "Trang chủ Home Vision",
    copyright: "© 2026 Home Vision. Chuẩn bị rõ trước khi thiết kế nhà.",
  },
} as const;

const en = {
  meta: {
    title: "Clarify your needs before townhouse design | Home Vision",
    description:
      "Home Vision helps first-time townhouse builders align priorities, identify open questions, and prepare a concept brief before meeting an architect.",
    keywords: [
      "prepare before house design",
      "townhouse needs assessment",
      "home design brief",
      "first time townhouse builder",
      "prepare for architect meeting",
    ],
  },
  controls: {
    skip: "Skip to main content",
    navLabel: "Main navigation",
    themeLight: "Switch to light mode",
    themeDark: "Switch to dark mode",
    language: "Language",
    switchLanguage: "Chuyển sang tiếng Việt",
  },
  nav: {
    process: "How it works",
    brief: "Sample brief",
    faq: "Questions",
    scope: "Scope and data",
    cta: "Start Home DNA for free",
    console: "Open console",
  },
  hero: {
    eyebrow: "For families building a townhouse for the first time",
    title: "Clarify your needs before designing your townhouse.",
    lead: "Home Vision helps your family align priorities, uncover open questions, and prepare a concept for a clearer conversation with an architect.",
    secondary: "View a sample brief",
    imageAlt:
      "A townhouse model with needs, zoning, and material layers arranged to clarify a concept before design",
    caption:
      "An illustration of needs, constraints, and zoning being organized before design begins.",
  },
  problem: {
    title: "What should your family align on before home design begins?",
    intro:
      "A first home often starts as a collection of separate ideas. The first task is to clarify daily needs, priorities, constraints, and anything family members have not yet agreed on.",
    items: [
      {
        title: "Everyone imagines a different home",
        body: "One person may prioritize a larger kitchen while another needs privacy or an open courtyard. Without a shared brief, different wishes can look like agreement.",
      },
      {
        title: "Beautiful references do not capture every need",
        body: "Reference images express taste, but not the full picture of routines, budget, site conditions, or the trade-offs your family is willing to make.",
      },
      {
        title: "A small change can affect many decisions",
        body: "More storage, a relocated room, or added daylight can change circulation, usable area, and priorities that were already agreed.",
      },
    ],
  },
  process: {
    title: "How Home Vision clarifies your home requirements",
    statement:
      "A structured consultation instead of a blank page. Each answer is retained so your family can understand how the concept took shape.",
    items: [
      {
        title: "Share how your family lives",
        body: "Capture household members, routines, room needs, priorities, site status, and reference images if available.",
      },
      {
        title: "See what matters most",
        body: "Home DNA groups your needs, surfaces unresolved points, and explains the basis for each suggestion.",
      },
      {
        title: "Take the concept into a conversation",
        body: "The brief brings together needs, assumptions, and trade-offs so your family can speak more clearly with an architect.",
      },
    ],
  },
  paths: {
    title: "With or without a site, you can start in the right place.",
    intro:
      "Home Vision provides two paths so the concept reflects what your family actually knows, without turning assumptions into technical conclusions.",
    known: {
      title: "You already have a site",
      body: "Add approximate dimensions, access direction, and road conditions. The concept records what you provided and what an architect still needs to verify.",
      alt: "A narrow townhouse site model showing access, daylight, neighboring buildings, and early zoning blocks",
    },
    unknown: {
      title: "You do not have a site yet",
      body: "Start with daily needs and desired spaces. The result is a reference profile for evaluating sites, not advice to buy a particular property.",
      alt: "Spatial needs compared across several site shapes before choosing a property",
    },
  },
  proof: {
    eyebrow: "Sample brief",
    title: "What is included in a Home Vision Brief?",
    intro:
      "The brief is a concept document that gives your family and specialists one shared view of needs, assumptions, and decisions before technical design begins.",
    items: [
      "A summary of family needs and priorities",
      "Reasoned suggestions with benefits and trade-offs",
      "Unresolved conflicts or missing information",
      "An early spatial concept and moodboard for discussion",
    ],
    note: "The sample brief uses illustrative data and does not represent a real project.",
    alt: "A townhouse model with priority groups, zoning layers, and early massing options represented in a pre-design brief",
    caption:
      "An illustration of how a brief connects needs, trade-offs, and an early concept for discussion before design.",
  },
  change: {
    title: "See what will change before the concept changes.",
    intro:
      "When your family adjusts one detail, Home Vision separates what changes, what stays fixed, and which trade-offs need consideration before creating the next version.",
    requestLabel: "Family request",
    request: "“We would like more kitchen storage.”",
    note: "An illustration of how one request becomes a decision that can be reviewed.",
    details: [
      ["What changes", "Cabinetry and the kitchen work zone"],
      ["What stays", "Kitchen position, dining area, and main circulation"],
      ["Trade-off", "Worktop area may decrease slightly"],
      ["Before updating", "Review the impact and confirm the choice"],
    ],
  },
  scope: {
    title: "Start free to see what still needs clarification.",
    intro:
      "Free Explorer focuses on the first decisions, giving your family enough clarity to judge whether Home Vision fits your project.",
    items: [
      {
        title: "Home DNA and priorities",
        body: "A structured view of what your family needs, wants, and is prepared to trade off.",
      },
      {
        title: "Suggestions with reasoning",
        body: "Each suggestion includes its basis, benefits, and points to consider.",
      },
      {
        title: "Unresolved points",
        body: "See one disagreement or missing piece of information before design begins.",
      },
      {
        title: "First concept",
        body: "A direction-setting document for starting the conversation with an architect.",
      },
    ],
    boundaryTitle: "Clear boundaries are part of earning trust.",
    boundaryIntro:
      "Home Vision supports the needs-definition stage. Technical decisions still require qualified professionals who understand the actual site.",
    boundaries: [
      "Does not replace an architect or engineer.",
      "Does not produce technical or construction drawings.",
      "Does not require an exact address or land documents in the first version.",
      "You can view, export, and request deletion of project data.",
      "Your data is not used for training by default.",
    ],
  },
  faq: {
    title: "Questions to clarify before you begin.",
    intro:
      "These answers explain when Home Vision is useful and which parts still need to be checked by an architect or engineer.",
    items: [
      {
        question: "Does Home Vision replace an architect?",
        answer:
          "No. Home Vision helps your family clarify needs and prepare a concept for discussion. Architects and engineers remain responsible for checking the site, regulations, structure, technical systems, and construction documents.",
      },
      {
        question: "Can I use Home Vision before I have a site?",
        answer:
          "Yes. You can start with household members, routines, and priorities. Home Vision creates a site criteria profile and a site-independent concept with assumptions stated clearly.",
      },
      {
        question: "Can the concept be used for construction?",
        answer:
          "No. The concept is a direction-setting discussion document. Construction requires technical design, legal checks, and confirmation by appropriate professionals.",
      },
      {
        question: "How is Home Vision different from ChatGPT or Pinterest?",
        answer:
          "Reference images help communicate style, while general chat tools can summarize ideas. Home Vision structures needs, surfaces unresolved points, explains the basis for suggestions, and retains decisions across changes.",
      },
      {
        question: "What information should I prepare?",
        answer:
          "Start with household size, routines, desired spaces, and family priorities. If you already have a site, you can add approximate dimensions and access conditions.",
      },
      {
        question: "How is family and site data handled?",
        answer:
          "The first version does not require an exact address, land documents, precise income, or family photographs. You can view, export, and request deletion of project data. Data is not used for training by default.",
      },
      {
        question: "What is included in the free exploration?",
        answer:
          "You can start Home DNA, see your priorities, one explained suggestion, one unresolved or missing point, and a first concept to assess fit.",
      },
      {
        question: "Which home types does Home Vision support?",
        answer:
          "The first stage focuses on families preparing to build a townhouse. Villas, apartments, renovations, commercial projects, and projects requiring technical drawings are outside the current scope.",
      },
    ],
  },
  closing: {
    title: "Start by understanding what your family truly needs.",
    note: "A concept for discussion, not a construction drawing.",
    footerLabel: "Footer navigation",
    homeLabel: "Home Vision home page",
    copyright: "© 2026 Home Vision. Get clear before home design begins.",
  },
} as const;

export const marketingCopy = { vi, en } as const;

export function getMarketingCopy(locale: Locale) {
  return marketingCopy[locale];
}

export type MarketingCopy = ReturnType<typeof getMarketingCopy>;
