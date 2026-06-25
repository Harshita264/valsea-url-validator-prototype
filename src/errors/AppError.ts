export type ErrorCode =
  | "INVALID_URL"
  | "YOUTUBE_BLOCKED"
  | "UNSUPPORTED_PLATFORM"
  | "NOT_AUDIO_VIDEO"
  | "URL_UNREACHABLE"
  | "UNKNOWN_ERROR";

export type Locale = "en" | "vi" | "zh" | "ja" | "ko";

const ERROR_MESSAGES: Record<ErrorCode, Record<Locale, string>> = {
  INVALID_URL: {
    en: "The URL you entered is not valid. Please check and try again.",
    vi: "URL không hợp lệ. Vui lòng kiểm tra và thử lại.",
    zh: "您输入的URL无效，请检查后重试。",
    ja: "入力されたURLが無効です。確認してもう一度お試しください。",
    ko: "입력한 URL이 유효하지 않습니다. 확인 후 다시 시도해주세요.",
  },
  YOUTUBE_BLOCKED: {
    en: "YouTube links cannot be downloaded directly. Please upload the audio file instead.",
    vi: "Không thể tải trực tiếp từ YouTube. Vui lòng tải lên file âm thanh.",
    zh: "YouTube链接无法直接下载，请上传音频文件。",
    ja: "YouTubeのリンクは直接ダウンロードできません。音声ファイルをアップロードしてください。",
    ko: "YouTube 링크는 직접 다운로드할 수 없습니다. 오디오 파일을 업로드해주세요.",
  },
  UNSUPPORTED_PLATFORM: {
    en: "This platform is not supported yet. Please upload the audio file directly.",
    vi: "Nền tảng này chưa được hỗ trợ. Vui lòng tải lên file âm thanh trực tiếp.",
    zh: "此平台暂不支持，请直接上传音频文件。",
    ja: "このプラットフォームはまだサポートされていません。音声ファイルを直接アップロードしてください。",
    ko: "이 플랫폼은 아직 지원되지 않습니다. 오디오 파일을 직접 업로드해주세요.",
  },
  NOT_AUDIO_VIDEO: {
    en: "This URL does not point to an audio or video file. Please paste a direct media link.",
    vi: "URL này không trỏ đến file âm thanh hoặc video.",
    zh: "此URL不指向音频或视频文件，请粘贴直接媒体链接。",
    ja: "このURLは音声または動画ファイルを指していません。",
    ko: "이 URL은 오디오 또는 비디오 파일을 가리키지 않습니다.",
  },
  URL_UNREACHABLE: {
    en: "We could not reach this URL. Please check if the link is correct and publicly accessible.",
    vi: "Không thể truy cập URL này. Vui lòng kiểm tra lại đường link.",
    zh: "无法访问此URL，请检查链接是否正确且可公开访问。",
    ja: "このURLにアクセスできませんでした。リンクが正しく公開されているか確認してください。",
    ko: "이 URL에 접근할 수 없습니다. 링크가 올바르고 공개적으로 접근 가능한지 확인해주세요.",
  },
  UNKNOWN_ERROR: {
    en: "Something went wrong. Please try again or contact support.",
    vi: "Đã xảy ra lỗi. Vui lòng thử lại hoặc liên hệ hỗ trợ.",
    zh: "出现错误，请重试或联系支持。",
    ja: "エラーが発生しました。もう一度お試しいただくか、サポートにお問い合わせください。",
    ko: "오류가 발생했습니다. 다시 시도하거나 지원팀에 문의해주세요.",
  },
};

export class AppError extends Error {
  public readonly code: ErrorCode;
  public readonly statusCode: number;
  public readonly locale: Locale;

  constructor(code: ErrorCode, statusCode: number = 400, locale: Locale = "en") {
    super(ERROR_MESSAGES[code][locale]);
    this.code = code;
    this.statusCode = statusCode;
    this.locale = locale;
  }

  toJSON() {
    return {
      success: false,
      error: {
        code: this.code,
        message: this.message,
        locale: this.locale,
      },
    };
  }
}