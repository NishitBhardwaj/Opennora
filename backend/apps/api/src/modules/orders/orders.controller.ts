import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  UseGuards,
} from "@nestjs/common";
import { Auth, CurrentUser } from "../../common/decorators/auth.decorator";
import type { JwtUser } from "@openora/common";
import { prisma } from "@openora/database";
import { generateOrderNumber, SELLER_COMMISSION_DEFAULT } from "@openora/common";
import { CheckoutDto } from "./dto/checkout.dto";

@Controller("orders")
export class OrdersController {
  @Post("checkout")
  @Auth("CUSTOMER")
  async checkout(@CurrentUser() user: JwtUser, @Body() dto: CheckoutDto) {
    const customer = await prisma.customer.findUnique({
      where: { userId: user.sub },
    });
    if (!customer) {
      return { error: "Customer profile not found" };
    }

    const productIds = dto.items.map((i) => i.productId);
    const products = await prisma.product.findMany({
      where: { id: { in: productIds }, status: "APPROVED" },
      include: { seller: true },
    });
    if (products.length !== productIds.length) {
      return { error: "Some products are unavailable" };
    }

    const byId = new Map(products.map((p) => [p.id, p]));

    const orderNumber = generateOrderNumber();
    let subtotal = 0;
    const perSeller = new Map<string, { items: any[]; subtotal: number }>();

    for (const item of dto.items) {
      const product = byId.get(item.productId)!;
      const unitPrice = product.basePrice;
      const lineTotal = unitPrice * item.quantity;
      subtotal += lineTotal;

      const entry = perSeller.get(product.sellerId) ?? {
        items: [],
        subtotal: 0,
      };
      entry.items.push({
        productId: product.id,
        variantId: item.variantId,
        name: product.name,
        sku: product.sku,
        quantity: item.quantity,
        unitPrice,
        totalPrice: lineTotal,
      });
      entry.subtotal += lineTotal;
      perSeller.set(product.sellerId, entry);
    }

    const order = await prisma.order.create({
      data: {
        orderNumber,
        customerId: customer.id,
        status: "PENDING",
        subtotal,
        totalAmount: subtotal,
        shippingAddressId: dto.shippingAddressId,
        paymentStatus: "PENDING",
        paymentMethod: dto.paymentMethod as never,
        sellerOrders: {
          create: Array.from(perSeller.entries()).map(([sellerId, data]) => {
            const commission = data.subtotal * SELLER_COMMISSION_DEFAULT;
            return {
              sellerId,
              status: "PENDING",
              subtotal: data.subtotal,
              commission,
              total: data.subtotal - commission,
              items: { create: data.items },
            };
          }),
        },
      },
      include: { sellerOrders: { include: { items: true } } },
    });

    // Reserve inventory for each line.
    for (const item of dto.items) {
      await prisma.inventory.updateMany({
        where: { productId: item.productId },
        data: { reserved: { increment: item.quantity } },
      });
    }

    return order;
  }

  @Get("me")
  @Auth("CUSTOMER")
  async myOrders(@CurrentUser() user: JwtUser) {
    const customer = await prisma.customer.findUnique({
      where: { userId: user.sub },
    });
    if (!customer) return [];
    return prisma.order.findMany({
      where: { customerId: customer.id },
      include: { sellerOrders: { include: { seller: { select: { storeName: true } } } } },
      orderBy: { createdAt: "desc" },
    });
  }

  @Get("seller")
  @Auth("SELLER")
  async sellerOrders(@CurrentUser() user: JwtUser) {
    const seller = await prisma.seller.findUnique({
      where: { userId: user.sub },
    });
    if (!seller) return [];
    return prisma.sellerOrder.findMany({
      where: { sellerId: seller.id },
      include: { order: true, items: true },
      orderBy: { createdAt: "desc" },
    });
  }

  @Post(":orderId/seller/:sellerOrderId/accept")
  @Auth("SELLER")
  async acceptSellerOrder(
    @Param("sellerOrderId") sellerOrderId: string,
  ) {
    return prisma.sellerOrder.update({
      where: { id: sellerOrderId },
      data: { status: "ACCEPTED" },
    });
  }

  @Post(":orderId/seller/:sellerOrderId/ship")
  @Auth("SELLER")
  async shipSellerOrder(
    @Param("sellerOrderId") sellerOrderId: string,
    @Body() body: { trackingNumber?: string; carrier?: string },
  ) {
    return prisma.sellerOrder.update({
      where: { id: sellerOrderId },
      data: {
        status: "SHIPPED",
        trackingNumber: body.trackingNumber,
        carrier: body.carrier,
        shippedAt: new Date(),
      },
    });
  }

  @Get(":id")
  @Auth()
  get(@Param("id") id: string) {
    return prisma.order.findUnique({
      where: { id },
      include: {
        sellerOrders: { include: { items: true, seller: true } },
      },
    });
  }
}
