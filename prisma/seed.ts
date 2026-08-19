import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { PRODUCT_IMAGE_DIR } from "../src/lib/constants";

const prisma = new PrismaClient();

const categories = [
  { name: "数码", slug: "digital" },
  { name: "服饰", slug: "clothing" },
  { name: "家居", slug: "home" },
  { name: "图书", slug: "books" },
  { name: "食品", slug: "food" },
];

const products = [
  { id: "p001", name: "无线蓝牙耳机", description: "主动降噪蓝牙耳机，续航 30 小时，支持快充。", price: 29900, stock: 100, category: "digital" },
  { id: "p002", name: "智能手表", description: "全天候心率监测，多种运动模式，5ATM 防水。", price: 89900, stock: 50, category: "digital" },
  { id: "p003", name: "便携蓝牙音箱", description: "360° 环绕音效，IPX7 防水，户外便携。", price: 15900, stock: 80, category: "digital" },
  { id: "p004", name: "机械键盘", description: "87 键热插拔机械键盘，全键无冲。", price: 39900, stock: 60, category: "digital" },
  { id: "p005", name: "纯棉T恤", description: "100% 精梳棉，柔软透气，多色可选。", price: 5900, stock: 200, category: "clothing" },
  { id: "p006", name: "休闲牛仔裤", description: "直筒版型，弹力面料，经典百搭。", price: 12900, stock: 150, category: "clothing" },
  { id: "p007", name: "连帽卫衣", description: "加绒保暖，宽松版型，秋冬必备。", price: 15900, stock: 120, category: "clothing" },
  { id: "p008", name: "北欧风台灯", description: "三档调光，简约设计，暖光护眼。", price: 7900, stock: 90, category: "home" },
  { id: "p009", name: "记忆棉枕头", description: "慢回弹记忆棉，护颈助眠。", price: 9900, stock: 110, category: "home" },
  { id: "p010", name: "香薰蜡烛套装", description: "天然大豆蜡，多种香型，舒缓身心。", price: 4900, stock: 140, category: "home" },
  { id: "p011", name: "深入理解计算机系统", description: "经典计算机系统教材，程序员必读。", price: 13900, stock: 70, category: "books" },
  { id: "p012", name: "JavaScript 高级程序设计", description: "前端开发权威指南，第 4 版。", price: 9900, stock: 85, category: "books" },
  { id: "p013", name: "设计模式", description: "可复用面向对象软件的基础。", price: 6900, stock: 95, category: "books" },
  { id: "p014", name: "精品咖啡豆 500g", description: "阿拉比卡豆，中度烘焙，现磨现发。", price: 8800, stock: 130, category: "food" },
  { id: "p015", name: "手工曲奇礼盒", description: "黄油曲奇，独立包装，送礼佳品。", price: 6800, stock: 160, category: "food" },
];

async function main() {
  const adminPassword = await bcrypt.hash("admin123", 10);
  await prisma.user.upsert({
    where: { email: "admin@example.com" },
    update: {},
    create: {
      email: "admin@example.com",
      name: "管理员",
      password: adminPassword,
      role: "ADMIN",
    },
  });

  for (const c of categories) {
    await prisma.category.upsert({
      where: { slug: c.slug },
      update: { name: c.name },
      create: c,
    });
  }

  for (const p of products) {
    const imageUrl = `${PRODUCT_IMAGE_DIR}/${p.id}.svg`;
    await prisma.product.upsert({
      where: { id: p.id },
      update: {},
      create: {
        id: p.id,
        name: p.name,
        description: p.description,
        price: p.price,
        stock: p.stock,
        imageUrl,
        category: { connect: { slug: p.category } },
      },
    });
    await prisma.product.updateMany({
      where: { id: p.id, imageUrl: { startsWith: "https://picsum.photos" } },
      data: { imageUrl },
    });
  }

  console.log("Seed 完成：1 个管理员、5 个分类、15 个商品");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
