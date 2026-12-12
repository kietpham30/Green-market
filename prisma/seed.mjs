import { PrismaClient } from "@prisma/client";
import { randomBytes, scrypt as scryptCb } from "node:crypto";
import { promisify } from "node:util";

const scrypt = promisify(scryptCb);
const db = new PrismaClient();

const PASSWORD = "Demo@1234";

async function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  const hash = await scrypt(password, salt, 64);
  return `${salt}:${hash.toString("hex")}`;
}

function daysAgo(days) {
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000);
}

const force = process.argv.includes("--force");
const existingUsers = await db.user.count();

if (existingUsers > 0 && !force) {
  console.log(`Seed bỏ qua: cơ sở dữ liệu đã có ${existingUsers} tài khoản. Dùng "npm run seed -- --force" để tạo lại.`);
  await db.$disconnect();
  process.exit(0);
}

if (force) {
  await db.session.deleteMany();
  await db.verificationEvent.deleteMany();
  await db.report.deleteMany();
  await db.quoteRequest.deleteMany();
  await db.listingAttribute.deleteMany();
  await db.listingImage.deleteMany();
  await db.listing.deleteMany();
  await db.materialType.deleteMany();
  await db.materialCategory.deleteMany();
  await db.company.deleteMany();
  await db.user.deleteMany();
}

const passwordHash = await hashPassword(PASSWORD);

const admin = await db.user.create({
  data: {
    email: "admin@resource.vn",
    passwordHash,
    fullName: "Quản trị RE:SOURCE",
    phone: "028 7300 1234",
    role: "ADMIN",
  },
});

const supplier = await db.user.create({
  data: {
    email: "supplier@resource.vn",
    passwordHash,
    fullName: "Nguyễn Văn Hùng",
    phone: "0913 456 789",
    role: "SUPPLIER",
  },
});

const both = await db.user.create({
  data: {
    email: "both@resource.vn",
    passwordHash,
    fullName: "Trần Thị Mai",
    phone: "0909 234 567",
    role: "BOTH",
  },
});

const supplier3 = await db.user.create({
  data: {
    email: "supplier3@resource.vn",
    passwordHash,
    fullName: "A Ma Bảo",
    phone: "0977 112 233",
    role: "SUPPLIER",
  },
});

const buyer = await db.user.create({
  data: {
    email: "buyer@resource.vn",
    passwordHash,
    fullName: "Lê Quốc Bảo",
    phone: "0908 345 678",
    role: "BUYER",
  },
});

const buyer2 = await db.user.create({
  data: {
    email: "buyer2@resource.vn",
    passwordHash,
    fullName: "Phạm Thu Hà",
    phone: "0988 765 432",
    role: "BUYER",
  },
});

const supplierCompany = await db.company.create({
  data: {
    userId: supplier.id,
    name: "Xưởng xay xát Hồng Phát",
    description:
      "Xưởng xay xát lúa gạo hoạt động từ năm 2009 tại Châu Thành, Đồng Tháp. Công suất 120 tấn lúa/ngày, thu gom trấu và cám trực tiếp từ dây chuyền, hỗ trợ ép viên trấu theo yêu cầu.",
    taxCode: "1400765432",
    businessLicenseRef: "Giấy chứng nhận ĐKKD 1400765432, đăng ký lần đầu 2009",
    address: "Ấp Tân Thuận, xã Tân Bình",
    province: "Đồng Tháp",
    district: "Huyện Châu Thành",
    website: "https://hongphat-rice.example.vn",
    phone: "0277 386 1234",
    verificationStatus: "VERIFIED",
    verifiedAt: daysAgo(30),
    submittedAt: daysAgo(32),
  },
});

const bothCompany = await db.company.create({
  data: {
    userId: both.id,
    name: "Hợp tác xã Dừa Xanh",
    description:
      "HTX gồm 48 hộ trồng dừa tại Mỏ Cày Nam, chuyên thu gom và sơ chế gáo dừa, xơ dừa. Có xưởng ép khối xơ dừa và kho gáo dừa khô quanh năm.",
    taxCode: "1800987654",
    businessLicenseRef: "Giấy chứng nhận ĐKKD HTX 1800987654",
    address: "Ấp Phú Hòa, xã Phú Hưng",
    province: "Vĩnh Long",
    district: "Huyện Mỏ Cày Nam",
    website: "https://duaxanh-htx.example.vn",
    phone: "0275 367 890",
    verificationStatus: "VERIFIED",
    verifiedAt: daysAgo(45),
    submittedAt: daysAgo(48),
  },
});

const pendingCompany = await db.company.create({
  data: {
    userId: supplier3.id,
    name: "Nông trại Cà phê Ea Kao",
    description:
      "Nông trại 12 ha cà phê Robusta tại Ea Kao, Buôn Ma Thuột. Thu gom vỏ cà phê sau chế biến và lõi ngô từ vùng phụ cận để bán cho đơn vị ủ phân và sản xuất viên nén.",
    taxCode: "6001234567",
    businessLicenseRef: "Hộ kinh doanh số 6001234567",
    address: "Thôn Ea Kao, xã Ea Kao",
    province: "Đắk Lắk",
    district: "TP. Buôn Ma Thuột",
    phone: "0977 112 233",
    verificationStatus: "PENDING",
    submittedAt: daysAgo(2),
  },
});

const buyerCompany = await db.company.create({
  data: {
    userId: buyer.id,
    name: "Năng lượng Sinh khối Miền Nam",
    description:
      "Đơn vị sản xuất viên nén sinh khối và vận hành lò hơi công nghiệp tại TP. Hồ Chí Minh. Thường xuyên tìm nguồn trấu, lõi ngô và vỏ cà phê với hợp đồng dài hạn.",
    taxCode: "0312456789",
    businessLicenseRef: "Giấy chứng nhận ĐKKD 0312456789",
    address: "Lô C12, KCN Tân Tạo, phường Tân Tạo A",
    province: "TP. Hồ Chí Minh",
    district: "Quận Bình Tân",
    website: "https://biomass-mn.example.vn",
    phone: "028 3750 8899",
    verificationStatus: "VERIFIED",
    verifiedAt: daysAgo(25),
    submittedAt: daysAgo(27),
  },
});

await db.company.create({
  data: {
    userId: buyer2.id,
    name: "Bao bì Xanh Hà Nội",
    description:
      "Doanh nghiệp sản xuất bao bì giấy và vật liệu đóng gói từ nguyên liệu tái chế. Đang tìm nguồn xơ tự nhiên để nghiên cứu dòng sản phẩm mới.",
    province: "Hà Nội",
    district: "Huyện Đông Anh",
    phone: "0988 765 432",
    verificationStatus: "UNVERIFIED",
  },
});

const categoriesData = [
  {
    name: "Phụ phẩm lúa gạo",
    slug: "lua-gao",
    description: "Trấu, cám, rơm rạ và các phụ phẩm khác từ chế biến lúa gạo.",
    types: ["Trấu", "Cám gạo", "Rơm rạ", "Bã gạo"],
  },
  {
    name: "Phụ phẩm dừa",
    slug: "dua",
    description: "Gáo dừa, xơ dừa và bã dừa từ chế biến dừa thô.",
    types: ["Gáo dừa", "Xơ dừa", "Bã dừa"],
  },
  {
    name: "Phụ phẩm ngô",
    slug: "ngo",
    description: "Lõi ngô, thân ngô và hạt ngô không đạt tiêu chuẩn.",
    types: ["Lõi ngô", "Thân ngô", "Hạt ngô lỗi"],
  },
  {
    name: "Xơ mướp & phụ phẩm thực vật",
    slug: "muop-bau",
    description: "Xơ mướp và các phụ phẩm thực vật dùng trong gia dụng, lọc nước.",
    types: ["Xơ mướp", "Quả mướp già"],
  },
  {
    name: "Phụ phẩm cà phê",
    slug: "ca-phe",
    description: "Vỏ cà phê và bã cà phê từ sơ chế, rang xay.",
    types: ["Vỏ cà phê", "Bã cà phê"],
  },
  {
    name: "Phụ phẩm khác",
    slug: "khac",
    description: "Bã mía, bã trái cây và các phụ phẩm nông nghiệp chưa thuộc nhóm trên.",
    types: ["Bã mía", "Bã trái cây"],
  },
];

const typeIds = new Map();

for (const [index, item] of categoriesData.entries()) {
  const category = await db.materialCategory.create({
    data: {
      name: item.name,
      slug: item.slug,
      description: item.description,
      sortOrder: index,
      types: {
        create: item.types.map((name, typeIndex) => ({ name, sortOrder: typeIndex })),
      },
    },
    include: { types: true },
  });
  for (const type of category.types) {
    typeIds.set(`${item.slug}:${type.name}`, type.id);
  }
}

function typeId(slug, name) {
  const id = typeIds.get(`${slug}:${name}`);
  if (!id) throw new Error(`Thiếu loại vật liệu ${slug}:${name}`);
  return id;
}

async function createListing(data) {
  const { images, attributes, typeSlug, typeName, ...rest } = data;
  return db.listing.create({
    data: {
      ...rest,
      categoryId: (
        await db.materialCategory.findUniqueOrThrow({ where: { slug: typeSlug }, select: { id: true } })
      ).id,
      typeId: typeName ? typeId(typeSlug, typeName) : null,
      images: {
        create: images.map((url, index) => ({ url, sortOrder: index })),
      },
      attributes: {
        create: (attributes ?? []).map((attribute, index) => ({ ...attribute, sortOrder: index })),
      },
    },
  });
}

const riceHusk = await createListing({
  supplierId: supplier.id,
  typeSlug: "lua-gao",
  typeName: "Trấu",
  title: "Trấu ép viên Đồng Tháp – độ ẩm ổn định, giao theo tấn",
  description:
    "Trấu thu gom trong ngày từ dây chuyền xay xát lúa, độ ẩm quanh 12%, tạp chất thấp. Có thể ép viên đường kính 8 mm theo yêu cầu cho đơn từ 5 tấn. Xuất kho tại Châu Thành, Đồng Tháp; hỗ trợ xe tải 10–15 tấn và tuyến giao miền Tây, miền Đông.",
  quantity: 120,
  unit: "tấn",
  price: 1200000,
  priceNegotiable: true,
  minOrderQuantity: 5,
  moisture: 12,
  packaging: "Ép viên, bao jumbo 1 tấn hoặc rời theo xe",
  supplyFrequency: "CONTINUOUS",
  applications: "Chất đốt lò hơi, ủ phân hữu cơ, trồng nấm",
  province: "Đồng Tháp",
  district: "Huyện Châu Thành",
  deliveryNote: "FOB kho Đồng Tháp, hỗ trợ thuê xe theo tuyến.",
  status: "ACTIVE",
  publishedAt: daysAgo(12),
  images: ["/images/materials/material-rice-husk.jpg"],
  attributes: [
    { label: "Hàm lượng tạp chất", value: "Dưới 3%" },
    { label: "Quy cách ép viên", value: "Đường kính 8 mm" },
  ],
});

const riceBran = await createListing({
  supplierId: supplier.id,
  typeSlug: "lua-gao",
  typeName: "Cám gạo",
  title: "Cám gạo tươi đóng bao 25 kg – nguồn thức ăn chăn nuôi",
  description:
    "Cám gạo tươi lấy ngay sau công đoạn xay, không pha trộn. Đóng bao PP 25 kg, giao trong ngày cho đơn tại Đồng Tháp và các tỉnh lân cận. Phù hợp làm thức ăn chăn nuôi heo, gia cầm hoặc nguyên liệu ủ men vi sinh.",
  quantity: 20000,
  unit: "kg",
  price: 7500,
  priceNegotiable: false,
  minOrderQuantity: 500,
  moisture: 13,
  packaging: "Bao PP 25 kg, đóng theo đơn",
  supplyFrequency: "WEEKLY",
  applications: "Thức ăn chăn nuôi heo, gia cầm; ủ men vi sinh",
  province: "Đồng Tháp",
  district: "Huyện Châu Thành",
  status: "ACTIVE",
  publishedAt: daysAgo(9),
  images: ["/images/materials/material-rice-bran.jpg"],
  attributes: [{ label: "Độ đạm thô", value: "Khoảng 13%" }],
});

await createListing({
  supplierId: supplier.id,
  typeSlug: "lua-gao",
  typeName: "Rơm rạ",
  title: "Rơm rạ khô cuộn tròn – ủ phân, trồng nấm rơm",
  description:
    "Rơm rạ sau thu hoạch được phơi khô và cuộn tròn, mỗi cuộn 300–400 kg. Đang hoàn thiện thông tin giá và lịch giao theo mùa vụ. Phù hợp ủ phân hữu cơ, trồng nấm rơm hoặc lót chuồng.",
  quantity: 60,
  unit: "tấn",
  price: 650000,
  priceNegotiable: true,
  minOrderQuantity: 3,
  moisture: 15,
  packaging: "Cuộn tròn 300–400 kg",
  supplyFrequency: "ONCE",
  applications: "Ủ phân hữu cơ, trồng nấm rơm, lót chuồng",
  province: "Đồng Tháp",
  district: "Huyện Châu Thành",
  status: "DRAFT",
  images: ["/images/materials/material-rice-straw.jpg"],
});

const coconutShell = await createListing({
  supplierId: both.id,
  typeSlug: "dua",
  typeName: "Gáo dừa",
  title: "Gáo dừa khô nguyên mảnh – nguyên liệu than hoạt tính",
  description:
    "Gáo dừa khô từ dừa xiêm và dừa ta, phơi tự nhiên đạt độ ẩm khoảng 10%, ít xơ bám. Thu gom từ 48 hộ trong HTX, có thể tuyển chọn mảnh lớn theo yêu cầu. Giao từ 2 tấn, kho tại Mỏ Cày Nam, Vĩnh Long.",
  quantity: 40,
  unit: "tấn",
  price: 3200000,
  priceNegotiable: true,
  minOrderQuantity: 2,
  moisture: 10,
  packaging: "Bao jumbo 500 kg",
  supplyFrequency: "WEEKLY",
  applications: "Sản xuất than hoạt tính, than củi, đồ thủ công mỹ nghệ",
  province: "Vĩnh Long",
  district: "Huyện Mỏ Cày Nam",
  status: "ACTIVE",
  publishedAt: daysAgo(20),
  images: ["/images/materials/material-coconut-shell.jpg"],
  attributes: [{ label: "Tỷ lệ mảnh nguyên", value: "Trên 80%" }],
});

await createListing({
  supplierId: both.id,
  typeSlug: "dua",
  typeName: "Xơ dừa",
  title: "Xơ dừa ép khối làm giá thể trồng cây",
  description:
    "Xơ dừa sau tách vỏ được ngâm xử lý tanin và ép khối 5 kg. Dùng làm giá thể trồng rau, cây ăn trái, chống xói mòn hoặc đệm lót sinh học. Đóng theo khối, giao từ 10 m³, nhận đơn định kỳ hàng tháng.",
  quantity: 150,
  unit: "m³",
  price: 480000,
  priceNegotiable: true,
  minOrderQuantity: 10,
  packaging: "Ép khối 5 kg",
  supplyFrequency: "CONTINUOUS",
  applications: "Giá thể trồng cây, chống xói mòn, đệm lót sinh học",
  province: "Vĩnh Long",
  district: "Huyện Mỏ Cày Nam",
  status: "ACTIVE",
  publishedAt: daysAgo(16),
  images: ["/images/materials/material-coconut-shell.jpg"],
});

await createListing({
  supplierId: both.id,
  typeSlug: "khac",
  typeName: "Bã trái cây",
  title: "Bã trái cây hỗn hợp – nguyên liệu ủ biogas",
  description:
    "Bã xoài, mít từ nhà máy nước ép trong ngày, cần sử dụng trong 48 giờ để đảm bảo chất lượng ủ biogas. Khối lượng thay đổi theo mùa, hiện khoảng 25 tấn/tháng. Giá thương lượng theo lô và tần suất nhận hàng.",
  quantity: 25,
  unit: "tấn",
  price: null,
  priceNegotiable: true,
  minOrderQuantity: 3,
  packaging: "Rời theo xe tải",
  supplyFrequency: "WEEKLY",
  applications: "Ủ biogas, làm phân hữu cơ, thức ăn chăn nuôi sau sấy",
  province: "Vĩnh Long",
  district: "Huyện Mỏ Cày Nam",
  deliveryNote: "Cần nhận hàng trong ngày phát sinh.",
  status: "ACTIVE",
  publishedAt: daysAgo(6),
  images: ["/images/materials/material-fruit-residue.jpg"],
});

const coffeeHusk = await createListing({
  supplierId: supplier3.id,
  typeSlug: "ca-phe",
  typeName: "Vỏ cà phê",
  title: "Vỏ cà phê Robusta khô – làm phân hữu cơ, viên nén",
  description:
    "Vỏ cà phê sau sơ chế ướt được phơi khô tự nhiên tại Ea Kao, độ ẩm khoảng 14%. Khối lượng ổn định theo vụ, giao từ 5 tấn. Phù hợp ủ phân hữu cơ, làm chất đốt hoặc nguyên liệu viên nén sinh khối.",
  quantity: 80,
  unit: "tấn",
  price: 1800000,
  priceNegotiable: true,
  minOrderQuantity: 5,
  moisture: 14,
  packaging: "Bao jumbo hoặc rời theo xe",
  supplyFrequency: "MONTHLY",
  applications: "Ủ phân hữu cơ, viên nén sinh khối",
  province: "Đắk Lắk",
  district: "TP. Buôn Ma Thuột",
  status: "ACTIVE",
  publishedAt: daysAgo(4),
  images: ["/images/materials/material-coffee-husk.jpg"],
});

const cornCob = await createListing({
  supplierId: supplier3.id,
  typeSlug: "ngo",
  typeName: "Lõi ngô",
  title: "Lõi ngô khô – nguyên liệu viên nén sinh khối",
  description:
    "Lõi ngô tách hạt tại nông trại và các hộ lân cận, phơi khô đạt độ ẩm khoảng 12%, ít lẫn hạt vụn. Giao rời theo xe tải từ 10 tấn. Phù hợp sản xuất viên nén, chất đốt lò hơi hoặc trồng nấm.",
  quantity: 100,
  unit: "tấn",
  price: 1500000,
  priceNegotiable: true,
  minOrderQuantity: 10,
  moisture: 12,
  packaging: "Rời theo xe tải",
  supplyFrequency: "ONCE",
  applications: "Viên nén sinh khối, lò hơi, trồng nấm",
  province: "Đắk Lắk",
  district: "TP. Buôn Ma Thuột",
  status: "ACTIVE",
  publishedAt: daysAgo(3),
  images: ["/images/materials/material-corn-cob.jpg"],
});

await createListing({
  supplierId: both.id,
  typeSlug: "muop-bau",
  typeName: "Xơ mướp",
  title: "Xơ mướp tự nhiên loại A – bông tắm, đồ gia dụng",
  description:
    "Xơ mướp phơi nắng tự nhiên, tẩy sạch hạt, chiều dài 80–100 cm. Phân loại loại A cho sản phẩm bông tắm và đồ gia dụng. Đóng 50 xơ/bao, giao từ 20 bao, nhận đơn gia công thêm theo yêu cầu.",
  quantity: 300,
  unit: "bao",
  price: 150000,
  priceNegotiable: true,
  minOrderQuantity: 20,
  packaging: "Bao 50 xơ",
  supplyFrequency: "MONTHLY",
  applications: "Bông tắm, đồ gia dụng, vật liệu lọc nước",
  province: "Vĩnh Long",
  district: "Huyện Mỏ Cày Nam",
  status: "ACTIVE",
  publishedAt: daysAgo(11),
  images: ["/images/materials/material-loofah.jpg"],
  attributes: [{ label: "Chiều dài xơ", value: "80–100 cm" }],
});

await createListing({
  supplierId: supplier.id,
  typeSlug: "lua-gao",
  typeName: "Trấu",
  title: "Trấu rời Đồng Tháp – lô tháng trước",
  description:
    "Lô trấu rời đã bán hết, tin được lưu trữ để tham khảo thông số và mở lại khi có lô mới.",
  quantity: 50,
  unit: "tấn",
  price: null,
  priceNegotiable: true,
  minOrderQuantity: 5,
  moisture: 12,
  packaging: "Rời theo xe",
  supplyFrequency: "ONCE",
  province: "Đồng Tháp",
  district: "Huyện Châu Thành",
  status: "ARCHIVED",
  publishedAt: daysAgo(60),
  images: ["/images/materials/material-rice-husk.jpg"],
});

await db.quoteRequest.create({
  data: {
    listingId: riceHusk.id,
    buyerId: buyer.id,
    supplierId: supplier.id,
    quantity: 20,
    unit: "tấn",
    targetPrice: 1100000,
    message:
      "Chúng tôi cần 20 tấn trấu ép viên giao trong tháng này về kho Bình Dương. Đề nghị báo giá bao gồm vận chuyển và thời gian giao dự kiến.",
  },
});

await db.quoteRequest.create({
  data: {
    listingId: coconutShell.id,
    buyerId: buyer.id,
    supplierId: both.id,
    quantity: 5,
    unit: "tấn",
    targetPrice: 3000000,
    status: "RESPONDED",
    response:
      "HTX có thể cung cấp 5 tấn gáo dừa khô trong 10 ngày, tỷ lệ mảnh nguyên trên 80%. Giá 3.100.000 đ/tấn tại kho Mỏ Cày Nam, chưa gồm vận chuyển về TP. Hồ Chí Minh.",
    respondedAt: daysAgo(2),
    message: "Cần 5 tấn gáo dừa khô loại mảnh lớn để thử nghiệm sản xuất than hoạt tính. Giao về TP. Hồ Chí Minh.",
  },
});

await db.quoteRequest.create({
  data: {
    listingId: riceBran.id,
    buyerId: buyer.id,
    supplierId: supplier.id,
    quantity: 2000,
    unit: "kg",
    targetPrice: 7200,
    status: "ACCEPTED",
    response:
      "Đồng ý mức 7.200 đ/kg cho 2 tấn cám gạo tươi, giao trong 3 ngày tới bằng xe của xưởng. Thanh toán sau khi nhận hàng.",
    respondedAt: daysAgo(5),
    message: "Cần 2 tấn cám gạo tươi cho trang trại heo. Có thể nhận hàng trong tuần này không?",
  },
});

await db.quoteRequest.create({
  data: {
    listingId: coffeeHusk.id,
    buyerId: buyer2.id,
    supplierId: supplier3.id,
    quantity: 30,
    unit: "tấn",
    targetPrice: 1600000,
    status: "DECLINED",
    response:
      "Hiện vụ mới bắt đầu, chưa đủ 30 tấn đạt độ ẩm yêu cầu. Vui lòng liên hệ lại sau khoảng 3 tuần.",
    respondedAt: daysAgo(1),
    message: "Tìm 30 tấn vỏ cà phê khô để ủ phân hữu cơ. Cần xuất hóa đơn VAT.",
  },
});

await db.report.create({
  data: {
    listingId: cornCob.id,
    reporterId: buyer2.id,
    reason: "Hình ảnh không đúng thực tế",
    details:
      "Ảnh lõi ngô trong tin có vẻ lấy từ nguồn khác, không phải ảnh chụp tại kho. Đề nghị nhà cung cấp cập nhật ảnh thực tế trước khi giao dịch.",
  },
});

await db.verificationEvent.createMany({
  data: [
    {
      companyId: supplierCompany.id,
      actorId: supplier.id,
      action: "SUBMITTED",
      note: "Gửi hồ sơ xác minh lần đầu.",
      createdAt: daysAgo(32),
    },
    {
      companyId: supplierCompany.id,
      actorId: admin.id,
      action: "APPROVED",
      note: "Đã đối chiếu MST 1400765432 và giấy phép kinh doanh.",
      createdAt: daysAgo(30),
    },
    {
      companyId: bothCompany.id,
      actorId: both.id,
      action: "SUBMITTED",
      note: "Gửi hồ sơ xác minh HTX.",
      createdAt: daysAgo(48),
    },
    {
      companyId: bothCompany.id,
      actorId: admin.id,
      action: "APPROVED",
      note: "Đã kiểm tra giấy chứng nhận ĐKKD HTX.",
      createdAt: daysAgo(45),
    },
    {
      companyId: buyerCompany.id,
      actorId: buyer.id,
      action: "SUBMITTED",
      note: "Gửi hồ sơ xác minh doanh nghiệp.",
      createdAt: daysAgo(27),
    },
    {
      companyId: buyerCompany.id,
      actorId: admin.id,
      action: "APPROVED",
      note: "Đã đối chiếu thông tin đăng ký kinh doanh.",
      createdAt: daysAgo(25),
    },
    {
      companyId: pendingCompany.id,
      actorId: supplier3.id,
      action: "SUBMITTED",
      note: "Gửi hồ sơ xác minh nông trại.",
      createdAt: daysAgo(2),
    },
  ],
});

console.log("Seed hoàn tất.");
console.log(`Tài khoản demo (mật khẩu ${PASSWORD}):`);
console.log("  admin@resource.vn      – quản trị viên");
console.log("  supplier@resource.vn   – nhà cung cấp đã xác minh (lúa gạo, Đồng Tháp)");
console.log("  both@resource.vn       – nhà cung cấp & người mua đã xác minh (dừa, Vĩnh Long)");
console.log("  supplier3@resource.vn  – nhà cung cấp đang chờ xác minh (cà phê/ngô, Đắk Lắk)");
console.log("  buyer@resource.vn      – người mua đã xác minh (TP. Hồ Chí Minh)");
console.log("  buyer2@resource.vn     – người mua chưa xác minh (Hà Nội)");

await db.$disconnect();
