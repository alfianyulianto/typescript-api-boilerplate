import Transport from "winston-transport";

interface TelegramTransportOptions extends Transport.TransportStreamOptions {
    botToken: string;
    chatId: string;
}

export class TelegramTransport extends Transport {
    private readonly botToken: string;
    private readonly chatId: string;

    constructor(opts: TelegramTransportOptions) {
        super(opts);
        this.botToken = opts.botToken;
        this.chatId = opts.chatId;
    }

    async log(info: any, callback: any) {
        setImmediate(() => this.emit("logged", info));
        try {
            const {level, message, timestamp, ...meta} = info;

            if (level === "error") {
                await this.sendMessage(info);
            }
        } catch (e) {

        }

        callback();
    }


    private async sendMessage(message: any): Promise<void> {
        const url = `https://api.telegram.org/bot${this.botToken}/sendMessage`;
        const body = JSON.stringify({
            chat_id: this.chatId,
            text: message,
        });

        await fetch(url, {
            method: "POST",
            body,
            headers: {
                "Content-Type": "application/json",
            },
        }).catch(e => {
            console.log(e);
        });
    }
}