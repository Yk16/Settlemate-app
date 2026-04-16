const fs = require('fs');

fs.writeFileSync('src/modules/chat/chat.schema.ts', 
`import { z } from 'zod';
export const getMessagesSchema = { params: z.object({ roomId: z.string().min(1) }), query: z.object({ limit: z.string().optional().transform((v) => (v ? parseInt(v) : 50)), cursor: z.string().optional() }) };
export type GetMessagesQuery = z.infer<typeof getMessagesSchema.query>;
export type GetMessagesParams = z.infer<typeof getMessagesSchema.params>;
`);

fs.writeFileSync('src/modules/booking/booking.schema.ts',
`import { z } from 'zod';
export const createBookingSchema = { body: z.object({ houseId: z.string().uuid(), message: z.string().optional(), checkInDate: z.string().datetime().optional() }) };
export const updateBookingStatusSchema = { params: z.object({ id: z.string().uuid() }), body: z.object({ status: z.enum(['ACCEPTED', 'REJECTED', 'CANCELLED']) }) };
export const getBookingSchema = { params: z.object({ id: z.string().uuid() }) };
export type CreateBookingInput = z.infer<typeof createBookingSchema.body>;
export type UpdateBookingStatusInput = z.infer<typeof updateBookingStatusSchema.body>;
`);

fs.writeFileSync('src/modules/flatmate/flatmate.schema.ts',
`import { z } from 'zod';
export const updateFlatmateProfileSchema = { body: z.object({ budget: z.number().int().min(0).optional(), lifestyle: z.array(z.string()).optional(), lookingFor: z.array(z.string()).optional(), occupation: z.string().optional(), bio: z.string().optional(), moveInDate: z.string().datetime().optional() }) };
export const searchFlatmatesSchema = { query: z.object({ minBudget: z.string().optional().transform(v => (v ? parseInt(v) : undefined)), maxBudget: z.string().optional().transform(v => (v ? parseInt(v) : undefined)), lifestyle: z.string().optional(), page: z.string().optional().transform(v => (v ? parseInt(v) : 1)), limit: z.string().optional().transform(v => (v ? parseInt(v) : 10)) }) };
export type UpdateFlatmateProfileInput = z.infer<typeof updateFlatmateProfileSchema.body>;
export type SearchFlatmatesQuery = z.infer<typeof searchFlatmatesSchema.query>;
`);

fs.writeFileSync('src/modules/payment/payment.schema.ts',
`import { z } from 'zod';
export const createOrderSchema = { body: z.object({ amount: z.number().int().min(1), type: z.enum(['RENT', 'DEPOSIT', 'SERVICE']), bookingId: z.string().uuid().optional(), serviceBookingId: z.string().uuid().optional() }) };
export const verifyPaymentSchema = { body: z.object({ razorpay_order_id: z.string(), razorpay_payment_id: z.string(), razorpay_signature: z.string(), paymentId: z.string().uuid() }) };
export type CreateOrderInput = z.infer<typeof createOrderSchema.body>;
export type VerifyPaymentInput = z.infer<typeof verifyPaymentSchema.body>;
`);

fs.writeFileSync('src/modules/service/service.schema.ts',
`import { z } from 'zod';
export const createListingSchema = { body: z.object({ type: z.enum(['MAID', 'COOK', 'LAUNDRY', 'FURNITURE', 'APPLIANCE']), title: z.string().min(3), description: z.string().optional(), price: z.number().int().min(0), pricingModel: z.enum(['PER_MONTH', 'PER_JOB', 'ONE_TIME']).default('PER_MONTH'), images: z.array(z.string()).optional() }) };
export const bookServiceSchema = { body: z.object({ listingId: z.string().uuid(), startDate: z.string().datetime().optional(), endDate: z.string().datetime().optional(), totalAmount: z.number().int().min(0) }) };
export type CreateListingInput = z.infer<typeof createListingSchema.body>;
export type BookServiceInput = z.infer<typeof bookServiceSchema.body>;
`);

fs.writeFileSync('src/modules/agreement/agreement.schema.ts',
`import { z } from 'zod';
export const createAgreementSchema = { body: z.object({ bookingId: z.string().uuid(), rentAmount: z.number().positive(), depositAmount: z.number().positive(), startDate: z.string().datetime(), endDate: z.string().datetime(), terms: z.string().optional() }) };
export const updateAgreementStatusSchema = { params: z.object({ id: z.string().uuid() }), body: z.object({ status: z.enum(['SIGNED', 'ACTIVE', 'EXPIRED']) }) };
export type CreateAgreementInput = z.infer<typeof createAgreementSchema.body>;
export type UpdateAgreementStatusInput = z.infer<typeof updateAgreementStatusSchema.body>;
`);
