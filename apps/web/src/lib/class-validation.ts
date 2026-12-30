import { z } from 'zod';
import { safeWhatsappUrl } from './recurring-classes.ts';

const text = (max: number) => z.string().trim().max(max).refine(value => !/[<>]/u.test(value) && !/\p{Cc}/u.test(value.replace(/[\r\n\t]/g, '')), 'Use plain text.');
const link = z.union([z.literal(''), z.url().refine(value => ['https:', 'http:'].includes(new URL(value).protocol))]);
const whatsapp = z.string().refine(value => !value || Boolean(safeWhatsappUrl(value)), 'Use an HTTPS chat.whatsapp.com group invite link.');
const fields = {
  title: text(200).min(1), type: z.enum(['event', 'class', 'announcement']),
  summary: text(300).default(''), description: text(5000).default(''),
  location: text(200).default(''), locationUrl: link.default(''), imageUrl: link.default(''),
  capacity: z.number().int().min(0).max(100000).default(0), whatsappUrl: whatsapp.default(''),
};
export const eventEditSchema = z.object({
  ...fields, date: z.iso.datetime(), endDate: z.union([z.literal(''), z.iso.datetime()]).default(''),
}).refine(value => !value.endDate || new Date(value.endDate).getTime() > new Date(value.date).getTime(), 'The end time must be after the start time.');

export const classSeriesSchema = z.object({
  ...fields, type: z.enum(['class', 'event']).default('class'),
  startDate: z.iso.date(), startTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
  durationMinutes: z.number().int().min(15).max(720), weekInterval: z.union([z.literal(1), z.literal(2)]),
  weekdays: z.array(z.enum(['0', '1', '2', '3', '4', '5', '6'])).min(1).max(7).refine(days => new Set(days).size === days.length),
  untilDate: z.union([z.literal(''), z.iso.date()]).default(''),
  excludedDates: z.array(z.iso.date()).max(366).default([]), active: z.boolean().default(true),
}).refine(value => !value.untilDate || value.untilDate >= value.startDate, 'The final date must be on or after the start date.');
