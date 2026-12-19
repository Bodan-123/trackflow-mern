import { z } from 'zod';
import {
  APPLICATION_STATUSES,
  APPLICATION_PRIORITIES,
  WORK_MODES,
} from '../models/Application.js';

const optionalUrlSchema = z
  .string()
  .trim()
  .max(500, 'Job URL must be at most 500 characters')
  .refine((val) => val === '' || /^https?:\/\/.+/i.test(val), {
    message: 'Job URL must start with http:// or https://',
  })
  .optional()
  .default('');

const optionalDateSchema = z
  .union([z.string().trim(), z.date(), z.null()])
  .optional()
  .transform((val) => {
    if (val === undefined) return undefined;
    if (val === null || val === '') return null;
    const parsed = val instanceof Date ? val : new Date(val);
    return Number.isNaN(parsed.getTime()) ? 'INVALID_DATE' : parsed;
  })
  .refine((val) => val !== 'INVALID_DATE', {
    message: 'Invalid date format',
  });

export const createApplicationSchema = z.object({
  company: z.string().trim().min(1, 'Company name is required').max(100, 'Company name must be at most 100 characters'),
  role: z.string().trim().min(1, 'Job role is required').max(120, 'Job role must be at most 120 characters'),
  status: z.enum(APPLICATION_STATUSES).optional().default('Applied'),
  priority: z.enum(APPLICATION_PRIORITIES).optional().default('Medium'),
  workMode: z.enum(WORK_MODES).optional().default('Remote'),
  location: z.string().trim().max(120, 'Location must be at most 120 characters').optional().default(''),
  salary: z.string().trim().max(60, 'Salary must be at most 60 characters').optional().default(''),
  jobUrl: optionalUrlSchema,
  appliedDate: optionalDateSchema,
  followUpDate: optionalDateSchema,
  notes: z.string().trim().max(2000, 'Notes must be at most 2000 characters').optional().default(''),
});

export const updateApplicationSchema = z
  .object({
    company: z.string().trim().min(1, 'Company name cannot be empty').max(100).optional(),
    role: z.string().trim().min(1, 'Job role cannot be empty').max(120).optional(),
    status: z.enum(APPLICATION_STATUSES).optional(),
    priority: z.enum(APPLICATION_PRIORITIES).optional(),
    workMode: z.enum(WORK_MODES).optional(),
    location: z.string().trim().max(120).optional(),
    salary: z.string().trim().max(60).optional(),
    jobUrl: z
      .string()
      .trim()
      .max(500)
      .refine((val) => val === '' || /^https?:\/\/.+/i.test(val), {
        message: 'Job URL must start with http:// or https://',
      })
      .optional(),
    appliedDate: optionalDateSchema,
    followUpDate: optionalDateSchema,
    notes: z.string().trim().max(2000).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Provide at least one field to update',
  });

export const listQuerySchema = z.object({
  status: z.enum(APPLICATION_STATUSES).optional(),
  priority: z.enum(APPLICATION_PRIORITIES).optional(),
  workMode: z.enum(WORK_MODES).optional(),
  search: z.string().trim().max(100).optional(),
  sort: z
    .enum(['newest', 'oldest', 'company_asc', 'company_desc', 'followup_asc'])
    .optional()
    .default('newest'),
});
