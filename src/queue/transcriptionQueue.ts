import { Queue, Worker, Job } from "bullmq";
import IORedis from "ioredis";

export interface TranscriptionJob {
    url: string;
    urlType: string;
    locale: string;
    createdAt: string;
}

const connection = new IORedis({
    host: process.env.REDIS_HOST ?? "localhost",
    port: Number(process.env.REDIS_PORT ?? 6379),
    maxRetriesPerRequest: null
});

export const TranscriptionQueue = new Queue<TranscriptionJob>(
    "transcription",
    {
        connection,
        defaultJobOptions: {
            attempts: 3,
            backoff: {
                type: "exponential",
                delay: 2000,
            },
            removeOnComplete: 100,
            removeOnFail: 200,
        },
    }
);

export const transcriptionWorker = new Worker<TranscriptionJob>(
    "transcription",
    async (job: Job<TranscriptionJob>) => {
        console.log(`[Worker] Processing job: ${job.id}`);
        console.log(`[Worker] URL: ${job.data.url}`);
        console.log(`[Worker] Type: ${job.data.urlType}`);


        await new Promise((resolve) => setTimeout(resolve, 2000));

        console.log(`[Worker] Job ${job.id} completed successfully`);
        return { status: "transcribed", jobId: job.id};
    },
    {
        connection,
        concurrency: 5,
    }
);

transcriptionWorker.on("completed", (job, err) => {
    console.log(`[Queue] Job ${job?.id} completed`);
});

transcriptionWorker.on("failed", (job, err) => {
    console.log(`[Queue] Job ${job?.id} failed - ${err.message}`);
});

transcriptionWorker.on("retrying", (job, err) => {
    console.warn(`[Queue] Job ${job?.id} retrying (attempt ${job?.attemptsMade}) - ${err.message}`);
});