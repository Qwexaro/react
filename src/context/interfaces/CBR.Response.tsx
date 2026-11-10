import type { CBRValuteItem } from "./CBR.Valute.Item.js";

export interface CBRResponse {
    Date: string;
    PreviousDate: string;
    PreviousURL: string;
    Timestamp: string;
    Valute: Record<string, CBRValuteItem | undefined>;
}