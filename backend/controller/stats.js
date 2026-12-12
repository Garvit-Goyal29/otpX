import ApiKey from "../model/apiKeySchema.js";
import SmtpSender from "../model/smtpSenderSchema.js";

/** GET /api/stats — Public platform counters for the landing page. */
export async function getPublicStats(req, res) {
  try {
    const [totalSenders, totalKeys, usageAgg] = await Promise.all([
      SmtpSender.countDocuments({ isActive: true }),
      ApiKey.countDocuments({ isActive: true }),
      ApiKey.aggregate([
        {
          $group: {
            _id: null,
            totalSent: { $sum: "$sentCount" },
            totalVerified: { $sum: "$verifiedCount" },
          },
        },
      ]),
    ]);

    const totals = usageAgg[0] || { totalSent: 0, totalVerified: 0 };

    return res.status(200).json({
      success: true,
      totalSenders,
      totalKeys,
      totalSent: totals.totalSent || 0,
      totalVerified: totals.totalVerified || 0,
    });
  } catch (err) {
    console.error("Public stats error:", err.message);
    return res.status(500).json({
      success: false,
      message: "Failed to load platform stats",
    });
  }
}
