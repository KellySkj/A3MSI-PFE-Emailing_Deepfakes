// configuration de nodemailer

import nodemailer from "nodemailer";
import "dotenv/config";

const transporter = nodemailer.createTransport(
    {
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT),
        secure: true,
        requireTLS: false,
        auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS,
        }
    });

export async function verifyMailer() {
    return await transporter.verify();
}

export default transporter;