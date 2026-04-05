import {config} from "../../config/env";

export const toDateTime = (date: Date): string => {
    const parts = new Intl.DateTimeFormat("id-ID", {
        timeZone: config.APP_TIMEZONE,
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
    }).formatToParts(date);

    const get = (type: string) =>
        parts.find((p) => p.type === type)?.value ?? "00";

    return `${get("year")}-${get("month")}-${get("day")} ${get("hour")}:${get("minute")}:${get("second")}`;
};

export const toDate = (date: Date): string => {
    const parts = new Intl.DateTimeFormat("id-ID", {
        timeZone: config.APP_TIMEZONE,
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
    }).formatToParts(date);

    const get = (type: string) =>
        parts.find((p) => p.type === type)?.value ?? "00";

    return `${get("year")}-${get("month")}-${get("day")}`;
};

export const toReadable = (date: Date): string => {
    return date.toLocaleString("id-ID", {
        timeZone: config.APP_TIMEZONE,
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
    });
};

export const toReadableWithTime = (date: Date): string => {
    return date.toLocaleString("id-ID", {
        timeZone: config.APP_TIMEZONE,
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
    }).replace(/(\d)\.(\d)/g, "$1:$2");
};