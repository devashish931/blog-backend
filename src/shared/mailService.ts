import { AppConfigs } from "@configs/env";
import nodemailer from "nodemailer";
import { EMAIL_TEMPLATES } from "./constants";
import { TEmailTemplate } from "./types/common";
import SMTPTransport from "nodemailer/lib/smtp-transport";

const transporter = nodemailer.createTransport({
  host: AppConfigs.MAIL_HOST,
  port: AppConfigs.MAIL_PORT,
  secure: true,
  auth: {
    user: AppConfigs.MAIL_USER,
    pass: AppConfigs.MAIL_PASS,
  },
} as SMTPTransport.Options);

export const sendMail = async (
  targetMail: string,
  templateKey: TEmailTemplate,
  replaceValues: Record<string, any>,
) => {
  const { subject, text } = EMAIL_TEMPLATES[templateKey];
  const replacedText = Object.entries(replaceValues)?.reduce(
    (acc, [key, value]) => {
      return acc.replace(`{{${key}}}`, value);
    },
    text,
  );

  return await transporter.sendMail({
    from: '"TestNotes" <no-reply@yourapp.com>',
    to: targetMail,
    subject,
    text: replacedText,
  });
};

export const sendEmailVerificationOTP = async (
  targetMail: string,
  { code }: { code: string },
) => {
  return sendMail(targetMail, "VERIFY", { name: "User", code });
};

export const sendPasswordResetLink = async (
  targetMail: string,
  { name, link }: { name: string; link: string },
) => {
  return sendMail(targetMail, "RESET", { name, link });
};
