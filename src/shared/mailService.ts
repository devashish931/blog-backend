import { MAIL_HOST, MAIL_PASS, MAIL_USER } from "@configs/env";
import nodemailer from "nodemailer";
import { EMAIL_TEMPLATES } from "./constants";
import { TEmailTemplate } from "./types/common";

console.log("MAIL", MAIL_HOST, MAIL_USER, MAIL_PASS);

const transporter = nodemailer.createTransport({
  host: MAIL_HOST,
  port: 465,
  secure: true,
  auth: {
    user: MAIL_USER,
    pass: MAIL_PASS,
  },
});

export const sendMail = async (
  targetMail: string,
  templateKey: TEmailTemplate,
  { name = "User", otp }: { name?: string; otp: string },
) => {
  const { subject, text } = EMAIL_TEMPLATES[templateKey];
  const replacedText = text.replace("{{name}}", name).replace("{{code}}", otp);

  return await transporter.sendMail({
    from: '"TestNotes" <no-reply@yourapp.com>',
    to: targetMail,
    subject,
    text: replacedText,
  });
};

export const sendEmailVerificationOTP = async (
  targetMail: string,
  otp: string,
) => {
  return sendMail(targetMail, "VERIFY", { otp });
};
