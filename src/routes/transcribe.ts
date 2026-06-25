import { Router, Request, Response } from "express";
import { z } from "zod";
import { validateUrl } from "../services/urlValidator";
import { transcriptionQueue } from "../queue/transcriptionQueue";
import { AppError, Locale } from "../errors/AppError";

const router = Router();

const SUPPORTED_LOCALES: Locale[] = ["en", "vi", "zh", "ja", "ko"];

const TranscribeSchema = z.object({
  url: z.string().min(1, "URL is required"),
  locale: z
    .enum(["en", "vi", "zh", "ja", "ko"])
    .optional()
    .default("en"),
});

router.post("/transcribe", async (req: Request, res: Response) => {
  const parsed = TranscribeSchema.safeParse(req.body);

  if (!parsed.success) {
    return res.status(400).json({
      success: false,
      error: {
        code: "INVALID_URL",
        message: "URL is required and must be a non-empty string.",
        locale: "en",
      },
    });
  }

  const { url, locale } = parsed.data;

  try {
    const validationResult = await validateUrl(url, locale as Locale);
    const job = await transcriptionQueue.add("transcribe", {
      url,
      urlType: validationResult.urlType,
      locale,
      createdAt: new Date().toISOString(),
    });

    return res.status(201).json({
      success: true,
      message: "URL validated and job queued successfully.",
      data: {
        jobId: job.id,
        url,
        urlType: validationResult.urlType,
        locale,
        queuedAt: new Date().toISOString(),
      },
    });
  } catch (err) {
    if (err instanceof AppError) {
      return res.status(err.statusCode).json(err.toJSON());
    }

    return res.status(500).json({
      success: false,
      error: {
        code: "UNKNOWN_ERROR",
        message: "Something went wrong. Please try again.",
        locale: locale ?? "en",
      },
    });
  }
});

router.get("/job/:id", async (req: Request, res: Response) => {
  try {
    const job = await transcriptionQueue.getJob(req.params.id);

    if (!job) {
      return res.status(404).json({
        success: false,
        error: {
          code: "NOT_FOUND",
          message: "Job not found.",
        },
      });
    }

    const state = await job.getState();

    return res.status(200).json({
      success: true,
      data: {
        jobId: job.id,
        state,
        data: job.data,
        attempts: job.attemptsMade,
        createdAt: new Date(job.timestamp).toISOString(),
      },
    });
  } catch {
    return res.status(500).json({
      success: false,
      error: {
        code: "UNKNOWN_ERROR",
        message: "Something went wrong.",
      },
    });
  }
});

export default router;