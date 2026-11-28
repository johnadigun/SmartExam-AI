
const express = require("express");

const getInternationalConnection = require(
  "./internationalDatabase"
);

const getInternationalExamModel = require(
  "./InternationalExam"
);

const getInternationalQuestionModel = require(
  "./InternationalQuestion"
);

const router = express.Router();

/* ==========================================================
   GET ACTIVE INTERNATIONAL EXAMINATIONS
========================================================== */

router.get("/exams", async (req, res) => {
  try {
    const connection =
      await getInternationalConnection();

    const InternationalExam =
      getInternationalExamModel(connection);

    const exams = await InternationalExam.find({
      active: true,
    }).lean();

    return res.status(200).json(exams);

  } catch (error) {
    console.error(
      "Error loading International examinations:",
      error
    );

    return res.status(500).json({
      message:
        "Unable to load International examinations.",
      error: error.message,
    });
  }
});

/* ==========================================================
   GET ONE INTERNATIONAL EXAMINATION
   WITH DYNAMIC QUESTION COUNTS
========================================================== */

router.get("/exams/:examCode", async (req, res) => {
  try {
    const examCode = String(
      req.params.examCode || ""
    )
      .trim()
      .toUpperCase();

    if (!examCode) {
      return res.status(400).json({
        message:
          "International examination code is required.",
      });
    }

    const connection =
      await getInternationalConnection();

    const InternationalExam =
      getInternationalExamModel(connection);

    const InternationalQuestion =
      getInternationalQuestionModel(connection);

    const exam = await InternationalExam.findOne({
      code: examCode,
      active: true,
    }).lean();

    if (!exam) {
      return res.status(404).json({
        message:
          "International examination not found.",
      });
    }

    const questionCounts =
      await InternationalQuestion.aggregate([
        {
          $match: {
            examCode: examCode,
            active: true,
          },
        },
        {
          $group: {
            _id: {
              moduleCode: "$moduleCode",
              sectionCode: "$sectionCode",
            },
            count: {
              $sum: 1,
            },
          },
        },
      ]);

    const countMap = new Map();

    questionCounts.forEach((item) => {
      const key =
        `${item._id.moduleCode}_${item._id.sectionCode}`;

      countMap.set(key, item.count);
    });

    exam.modules = (exam.modules || []).map(
      (module) => ({
        ...module,

        sections: (module.sections || []).map(
          (section) => {
            const key =
              `${module.code}_${section.code}`;

            return {
              ...section,
              questionCount:
                countMap.get(key) || 0,
            };
          }
        ),
      })
    );

    return res.status(200).json(exam);

  } catch (error) {
    console.error(
      "Error loading International examination:",
      error
    );

    return res.status(500).json({
      message:
        "Unable to load the International examination.",
      error: error.message,
    });
  }
});

module.exports = router;
