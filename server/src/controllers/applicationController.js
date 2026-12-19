import mongoose from 'mongoose';
import { Application, APPLICATION_STATUSES } from '../models/Application.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const SORT_MAP = {
  newest: { createdAt: -1 },
  oldest: { createdAt: 1 },
  company_asc: { company: 1, role: 1 },
  company_desc: { company: -1, role: 1 },
  followup_asc: { followUpDate: 1, updatedAt: -1 },
};

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function ensureValidObjectId(id) {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError(`Invalid application ID: ${id}`, 400);
  }
}

export const getApplications = asyncHandler(async (req, res) => {
  const { status, priority, workMode, search, sort = 'newest' } = req.query;
  const filter = {};

  if (status) filter.status = status;
  if (priority) filter.priority = priority;
  if (workMode) filter.workMode = workMode;

  if (search) {
    const regex = new RegExp(escapeRegex(search), 'i');
    filter.$or = [{ company: regex }, { role: regex }, { location: regex }, { notes: regex }];
  }

  const applications = await Application.find(filter).sort(SORT_MAP[sort] || SORT_MAP.newest).lean();

  res.status(200).json({
    success: true,
    count: applications.length,
    data: applications,
  });
});

export const getApplicationStats = asyncHandler(async (_req, res) => {
  const now = new Date();
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const nextWeek = new Date(now);
  nextWeek.setDate(now.getDate() + 7);

  const [grouped, upcomingFollowUps] = await Promise.all([
    Application.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Application.countDocuments({
      followUpDate: { $gte: startOfDay, $lte: nextWeek },
      status: { $nin: ['Rejected', 'Offer'] },
    }),
  ]);

  const byStatus = Object.fromEntries(APPLICATION_STATUSES.map((s) => [s, 0]));
  let total = 0;

  for (const row of grouped) {
    if (row._id in byStatus) {
      byStatus[row._id] = row.count;
    }
    total += row.count;
  }

  const appliedPool = byStatus.Applied + byStatus.Interview + byStatus.Offer + byStatus.Rejected;
  const responses = byStatus.Interview + byStatus.Offer + byStatus.Rejected;
  const responseRate = appliedPool > 0 ? Math.round((responses / appliedPool) * 100) : 0;

  res.status(200).json({
    success: true,
    data: {
      total,
      byStatus,
      upcomingFollowUps,
      responseRate,
    },
  });
});

export const getApplicationById = asyncHandler(async (req, res) => {
  ensureValidObjectId(req.params.id);
  const application = await Application.findById(req.params.id).lean();

  if (!application) {
    throw new AppError('Application not found', 404);
  }

  res.status(200).json({
    success: true,
    data: application,
  });
});

export const createApplication = asyncHandler(async (req, res) => {
  const payload = { ...req.body };
  if (payload.appliedDate === null || payload.appliedDate === undefined) {
    payload.appliedDate = new Date();
  }

  const application = await Application.create(payload);

  res.status(201).json({
    success: true,
    data: application,
  });
});

export const updateApplication = asyncHandler(async (req, res) => {
  ensureValidObjectId(req.params.id);

  const application = await Application.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  if (!application) {
    throw new AppError('Application not found', 404);
  }

  res.status(200).json({
    success: true,
    data: application,
  });
});

export const deleteApplication = asyncHandler(async (req, res) => {
  ensureValidObjectId(req.params.id);

  const application = await Application.findByIdAndDelete(req.params.id);

  if (!application) {
    throw new AppError('Application not found', 404);
  }

  res.status(200).json({
    success: true,
    message: 'Application deleted',
    data: { id: application._id },
  });
});
