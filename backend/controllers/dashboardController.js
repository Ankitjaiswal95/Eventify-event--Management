const Event = require('../models/Event');
const Registration = require('../models/Registration');
const asyncHandler = require('../utils/asyncHandler');

exports.getDashboardStats = asyncHandler(async (req, res) => {
  const orgId = req.user._id;
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  const [
    totalEvents,
    activeEvents,
    totalRegistrations,
    upcomingEventsCount,
    upcomingEvents,
    pastEvents,
    statusBreakdown,
  ] = await Promise.all([
    Event.countDocuments({ organizationId: orgId }),
    Event.countDocuments({ organizationId: orgId, status: 'Published' }),
    Registration.countDocuments({ organizationId: orgId, status: 'Confirmed' }),
    Event.countDocuments({
      organizationId: orgId,
      date: { $gte: startOfToday },
      status: { $ne: 'Cancelled' },
    }),
    Event.find({
      organizationId: orgId,
      date: { $gte: startOfToday },
      status: { $ne: 'Cancelled' },
    })
      .sort({ date: 1 })
      .limit(5)
      .select('name slug date startTime venue eventType status maxRegistrations registeredCount banner'),
    Event.find({
      organizationId: orgId,
      date: { $lt: startOfToday },
    })
      .sort({ date: -1 })
      .limit(5)
      .select('name slug date startTime venue eventType status maxRegistrations registeredCount banner'),
    Event.aggregate([
      { $match: { organizationId: orgId } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
  ]);

  const fourteenDaysAgo = new Date();
  fourteenDaysAgo.setDate(fourteenDaysAgo.getDate() - 13);
  fourteenDaysAgo.setHours(0, 0, 0, 0);

  const dailyRegsRaw = await Registration.aggregate([
    {
      $match: {
        organizationId: orgId,
        registrationDate: { $gte: fourteenDaysAgo },
      },
    },
    {
      $group: {
        _id: {
          $dateToString: { format: '%Y-%m-%d', date: '$registrationDate' },
        },
        registrations: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  const dailyMap = new Map(dailyRegsRaw.map((d) => [d._id, d.registrations]));
  const registrationsOverTime = [];
  for (let i = 0; i < 14; i += 1) {
    const d = new Date(fourteenDaysAgo);
    d.setDate(fourteenDaysAgo.getDate() + i);
    const key = d.toISOString().slice(0, 10);
    registrationsOverTime.push({
      date: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      registrations: dailyMap.get(key) || 0,
    });
  }

  res.status(200).json({
    success: true,
    stats: {
      totalEvents,
      activeEvents,
      totalRegistrations,
      upcomingEventsCount,
    },
    upcomingEvents,
    pastEvents,
    statusBreakdown: statusBreakdown.map((item) => ({
      status: item._id,
      count: item.count,
    })),
    registrationsOverTime,
  });
});

exports.getRecentRegistrations = asyncHandler(async (req, res) => {
  const orgId = req.user._id;
  const { limit = 10, page = 1, search, eventId } = req.query;

  const query = { organizationId: orgId };
  if (eventId && eventId !== 'All') {
    query.eventId = eventId;
  }
  if (search && search.trim()) {
    const regex = new RegExp(search.trim(), 'i');
    query.$or = [
      { registrationId: regex },
      { 'participantDetails.name': regex },
      { 'participantDetails.email': regex },
      { 'participantDetails.phone': regex },
    ];
  }

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(50, Math.max(1, Number(limit) || 10));
  const skip = (pageNum - 1) * limitNum;

  const [registrations, total] = await Promise.all([
    Registration.find(query)
      .populate('eventId', 'name slug date')
      .sort({ registrationDate: -1 })
      .skip(skip)
      .limit(limitNum),
    Registration.countDocuments(query),
  ]);

  res.status(200).json({
    success: true,
    registrations,
    pagination: {
      total,
      page: pageNum,
      limit: limitNum,
      pages: Math.ceil(total / limitNum),
    },
  });
});
