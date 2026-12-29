import { z } from "zod";

export const demoCheckoutSchema = z.object({
  checkoutKey: z.string().uuid(),
  items: z.array(z.object({
    slug: z.string().trim().min(1).max(140),
    size: z.string().trim().min(1).max(40),
    color: z.string().trim().min(1).max(60),
    quantity: z.number().int().min(1).max(10),
  })).min(1).max(30),
  couponCode: z.string().trim().max(40).default(""),
  address: z.object({
    recipient: z.string().trim().min(2).max(120),
    line1: z.string().trim().min(4).max(180),
    line2: z.string().trim().max(180).default(""),
    city: z.string().trim().min(2).max(100),
    region: z.string().trim().min(2).max(100),
    postal_code: z.string().trim().regex(/^[1-9][0-9]{5}$/),
    country_code: z.literal("IN"),
    phone: z.string().trim().min(7).max(30),
  }),
});

export type DemoAddress = z.infer<typeof demoCheckoutSchema>["address"];
