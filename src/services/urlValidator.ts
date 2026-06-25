import axios from "axios";
import { AppError, Locale } from "../errors/AppError";

export type UrlType = 
| "youtube"
| "vimeo"
| "direct_media"
| "unsupported_platform"
| "invalid";

const SUPPORTED_PLATFORMS: Record<string, UrlType> = {
    "youtube.com": "youtube",
    "youtu.be": "youtube",
    "vimeo.com": "vimeo",
};

const AUDIO_VIDEO_MIME_TYPES = [
  "audio/mpeg",
  "audio/mp4",
  "audio/wav",
  "audio/ogg",
  "audio/webm",
  "video/mp4",
  "video/webm",
  "video/ogg",
  "video/quicktime",
];

export interface ValidationResult {
    success: true;
    urlType: UrlType;
    originalUrl: string;
    message: string;
}

function detectPlatform(url: URL): UrlType {
    const hostname = url.hostname.replace("www.", "");
    return SUPPORTED_PLATFORMS[hostname] ?? null;
}

function isValidUrl(raw: string): URL | null {
    try {
        return new URL(raw);
    } catch {
        return null;
    }
}

async function checkDirectMedia(
    url: string,
    locale: Locale
): Promise<ValidationResult> {
    try{
        const response = await axios.head(url, {timeout: 5000});
        const contentType = response.headers["content-type"] ?? "";

        const isMedia = AUDIO_VIDEO_MIME_TYPES.some((mime) =>
        contentType.includes(mime)
    );
    if (!isMedia) {
        throw new AppError("NOT_AUDIO_VIDEO", 400, locale);
    }

    return {
        success: true,
        urlType: "direct_media",
        originalUrl: url,
        message: "URL is a valid direct media file. Ready to queue.",
    };
    } catch (err) {
        if (err instanceof AppError) throw err;
        throw new AppError("URL_UNREACHABLE", 400, locale);
    }
}

export async function validateUrl(
    rawUrl: string,
    locale: Locale = "en"
): Promise<ValidationResult> {

    const parsed = isValidUrl(rawUrl);
    if (!parsed) {
        throw new AppError("INVALID_URL", 400, locale);
    }

    const platform = detectPlatform(parsed);

    if (platform === "youtube") {
        throw new AppError("YOUTUBE_BLOCKED", 400, locale);
    }

    if (platform === "vimeo") {
        throw new AppError("UNSUPPORTED_PLATFORM", 400, locale);
    }

    if(!platform) {
        return await checkDirectMedia(rawUrl, locale);
    }

    throw new AppError("UNKNOWN_ERROR", 500, locale);
}