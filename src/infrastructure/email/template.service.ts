import Mustache from "mustache";
import path from "node:path";
import * as fs from "node:fs/promises";
import {logger} from "../logger/winston.logger";

export type EmailButton = {
    text: string;
    url: string;
}

export type EmailInfo = {
    title: string;
    content: string;
}

export class TemplateService {
    public button?: EmailButton;
    public info?: EmailInfo;
    public highlightText?: string;
    public note?: string;
    public year: number = new Date().getFullYear();

    constructor(
        public name: string,
        public message: string,
    ) {
    }


    private addButton(text: string, url: string): this {
        this.button = {text, url};
        return this;
    }


    private addInfo(title: string, content: string): this {
        this.info = {title, content};
        return this;
    }

    private addHighlightText(text: string): this {
        this.highlightText = text;
        return this;
    }

    private addNote(note: string): this {
        this.note = note;
        return this;
    }

    private static async render(view: any) {
        try {
            const template: string = await fs.readFile(path.join(process.cwd(),
                "src",
                "infrastructure",
                "email",
                "template.mustache"), "utf8");

            Mustache.parse(template);

            return Mustache.render(template, view);
        } catch (e) {
            logger.error("Failed to render template", e);
            return null;
        }
    }

    static buildWelcome(name: string, password?: string): Promise<string | null> {
        const message = "Selamat! Akun Anda telah berhasil diverifikasi dan aktif. Sekarang Anda dapat mengakses semua fitur pembelajaran Typescript yang kami sediakan. Mari mulai perjalanan belajar Anda bersama kami!";

        const templateService: TemplateService = new TemplateService(name, message)
            .addInfo("Langkah Selanjutnya", "1. Jelajahi Kursus: Mulailah dengan menjelajahi berbagai kursus yang kami tawarkan. Pilih kursus yang sesuai dengan minat dan tingkat keahlian Anda.:<br>2. Bergabung dengan Komunitas: Bergabunglah dengan komunitas pembelajar kami untuk berdiskusi, bertanya, dan berbagi pengalaman belajar Anda.<br>3. Mulai Belajar: Setelah memilih kursus, mulailah belajar dengan mengikuti materi, menyelesaikan tugas, dan berpartisipasi dalam diskusi.<br>n4. Dapatkan Sertifikat: Setelah menyelesaikan kursus, Anda akan mendapatkan sertifikat sebagai bukti pencapaian Anda.")
            .addNote("Ada pertanyaan? Tim support kami siap membantu Anda 24/7. Jangan ragu untuk menghubungi kami kapan saja!");
        if (password) {
            templateService.addHighlightText(`Password Sementara Anda: <b style="color: black">${password}</b><br>Pastikan untuk mengganti password ini setelah login pertama untuk keamanan akun Anda!`);
        }

        return this.render(templateService);
    }

    static buildVerificationEmail(name: string, verifyUrl: string) {
        const message = "Terima kasih telah mendaftar di platform Nyinauni Typescript!\n\nUntuk mengaktifkan akun Anda, silakan klik tombol verifikasi di bawah ini. Link verifikasi akan kadaluarsa dalam 24 jam.";
        return this.render(new TemplateService(name, message)
            .addButton("Verifikasi Email", verifyUrl)
            .addInfo("Kenapa Perlu Verifikasi?", "Verifikasi email membantu kami memastikan keamanan akun Anda dan mencegah penyalahgunaan platform.")
            .addHighlightText("Link berlaku selama 24 jam!")
            .addNote("Jika Anda tidak mendaftar di platform kami, abaikan email ini. Akun tidak akan dibuat tanpa verifikasi."));
    }

    static buildLogin(name: string, loginTime: string, device: string) {
        const message = `Kami mendeteksi login baru ke akun Anda pada:<br><br>⏰ Waktu: ${loginTime}<br>💻 Perangkat: ${device}<br><br>Jika ini adalah Anda, tidak perlu melakukan apa-apa. Jika bukan, segera ubah password Anda.`;
        return this.render(new TemplateService(name, message)
            .addHighlightText("Jika bukan Anda, segera amankan akun!")
            .addNote("Untuk keamanan akun, kami merekomendasikan mengaktifkan 2-Factor Authentication (2FA)."));
    };

    static buildResetPassword(name: string, resetUrl: string) {
        const message = "Kami menerima permintaan untuk mereset password akun Anda.:<br><br>Jika Anda yang melakukan permintaan ini, silakan klik tombol di bawah untuk membuat password baru. Link ini akan kadaluarsa dalam 1 jam.";
        return this.render(new TemplateService(name, message)
            .addButton("Reset Password", resetUrl)
            .addInfo("Tips Password Aman", "Gunakan kombinasi huruf besar, huruf kecil, angka, dan simbol. Minimal 8 karakter untuk keamanan maksimal.")
            .addHighlightText("Link reset password berlaku 1 jam!")
            .addNote("Jika Anda tidak meminta reset password, abaikan email ini atau hubungi kami jika Anda khawatir tentang keamanan akun."));
    };

    static buildPasswordChanged(name: string, changeTime: string) {
        const message = `Password akun Anda telah berhasil diubah pada ${changeTime}. Jika ini bukan Anda, segera hubungi tim support kami untuk mengamankan akun Anda.`;
        return this.render(new TemplateService(name, message)
            .addHighlightText("Jika bukan Anda, segera hubungi kami!")
            .addInfo("Tips Keamanan", "Jangan bagikan password Anda kepada siapapun. Gunakan password yang unik untuk setiap layanan."));
    };
}