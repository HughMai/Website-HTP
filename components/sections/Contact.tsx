"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2, Phone, Send } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  LeadError,
  LeadHoneypot,
  LeadSuccess,
  LeadTurnstile,
  useLeadSubmit,
} from "@/hooks/useLeadSubmit";
import { SITE } from "@/lib/site-data";

const VN_PHONE_RE = /^0(3|5|7|8|9)\d{8}$/;

const contactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, { message: "Vui lòng nhập họ và tên (ít nhất 2 ký tự)." })
    .max(80, { message: "Họ tên quá dài (tối đa 80 ký tự)." }),
  phone: z
    .string()
    .trim()
    .regex(VN_PHONE_RE, {
      message: "Vui lòng nhập đúng 10 chữ số (ví dụ: 0901234567).",
    }),
  email: z.preprocess(
    (val) => (val === "" ? undefined : val),
    z.string().email({ message: "Email không hợp lệ." }).optional()
  ),
  message: z.preprocess(
    (val) => (val === "" ? undefined : val),
    z.string().trim().max(500, { message: "Nội dung quá dài (tối đa 500 ký tự)." }).optional()
  ),
});

type ContactFormValues = z.infer<typeof contactSchema>;

// Only Y moves, as in Hero: the form is on screen before JavaScript runs.
const fadeUp = {
  hidden: { y: 24 },
  visible: (i: number = 0) => ({
    y: 0,
    transition: { duration: 0.55, delay: 0.08 * i, ease: [0.22, 1, 0.36, 1] },
  }),
};

export function Contact() {
  const { status, errorMessage, isSubmitting, submit, dismissError, honeypotRef, turnstile } =
    useLeadSubmit("Form liên hệ trang chủ");

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: "", phone: "", email: "", message: "" },
    mode: "onTouched",
  });

  return (
    <section
      id="lien-he"
      className="relative bg-brand py-16 text-white md:py-20"
      aria-labelledby="contact-heading"
    >
      <div
        aria-hidden
        className="absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,.6) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.6) 1px, transparent 1px)",
          backgroundSize: "56px 56px",
          maskImage:
            "radial-gradient(ellipse 60% 80% at 50% 100%, black 30%, transparent 75%)",
        }}
      />
      <div className="container relative">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          variants={fadeUp}
          className="mx-auto max-w-xl"
        >
          {/* Header */}
          <div className="mb-6 text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-white/85 backdrop-blur">
              Thông Tin Liên Hệ
            </span>
            <h2
              id="contact-heading"
              className="mt-3 text-balance text-2xl font-semibold tracking-tight text-white md:text-3xl"
            >
              Gọi ngay hoặc để lại thông tin.
            </h2>

            {/* Tap-to-call hotlines */}
            <div className="mt-4 flex flex-wrap justify-center gap-3">
              {SITE.hotlines.map((h) => (
                <a
                  key={h}
                  href={`tel:${h.replace(/\s/g, "")}`}
                  className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/20 active:scale-95"
                >
                  <Phone className="h-3.5 w-3.5" aria-hidden />
                  {h}
                </a>
              ))}
            </div>
            <p className="mt-2 text-xs text-white/50">{SITE.workingHours}</p>
          </div>

          {/* Form */}
          <motion.div variants={fadeUp} custom={1}>
            {status === "success" ? (
              <div className="rounded-2xl bg-white p-6 text-brand shadow-2xl md:p-8">
                <LeadSuccess tone="light" />
              </div>
            ) : (
            <form
              noValidate
              onSubmit={handleSubmit(submit)}
              className="relative rounded-2xl bg-white p-6 text-brand shadow-2xl md:p-8"
              aria-labelledby="contact-form-title"
            >
              <LeadHoneypot honeypotRef={honeypotRef} />

              <h3
                id="contact-form-title"
                className="text-lg font-semibold text-brand"
              >
                Yêu cầu báo giá miễn phí
              </h3>
              <p className="mt-1 text-sm text-brand/65">
                Chuyên viên sẽ phản hồi trong vòng 15 phút.
              </p>

              {status === "error" && errorMessage && (
                <LeadError
                  message={errorMessage}
                  onRetry={dismissError}
                  tone="light"
                  className="mt-4"
                />
              )}

              <div className="mt-5 space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="name">
                    Họ và Tên <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="name"
                    placeholder="Nguyễn Văn A"
                    autoComplete="name"
                    aria-invalid={!!errors.name}
                    aria-describedby={errors.name ? "name-error" : undefined}
                    {...register("name")}
                  />
                  {errors.name && (
                    <p id="name-error" role="alert" className="text-xs font-medium text-destructive">
                      {errors.name.message}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="phone">
                    Số Điện Thoại <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="phone"
                    placeholder="0901234567"
                    inputMode="tel"
                    autoComplete="tel"
                    maxLength={10}
                    aria-invalid={!!errors.phone}
                    aria-describedby={errors.phone ? "phone-error" : undefined}
                    {...register("phone")}
                  />
                  {errors.phone && (
                    <p id="phone-error" role="alert" className="text-xs font-medium text-destructive">
                      {errors.phone.message}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="email">
                    Email{" "}
                    <span className="font-normal text-brand/70">(Không bắt buộc)</span>
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="example@gmail.com"
                    inputMode="email"
                    autoComplete="email"
                    aria-invalid={!!errors.email}
                    aria-describedby={errors.email ? "email-error" : undefined}
                    {...register("email")}
                  />
                  {errors.email && (
                    <p id="email-error" role="alert" className="text-xs font-medium text-destructive">
                      {errors.email.message}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="message">
                    Nhu Cầu / Lời Nhắn{" "}
                    <span className="font-normal text-brand/70">(Không bắt buộc)</span>
                  </Label>
                  <Textarea
                    id="message"
                    placeholder="Ví dụ: Cần báo giá cửa cuốn mặt tiền nhà phố 4m..."
                    aria-invalid={!!errors.message}
                    aria-describedby={errors.message ? "message-error" : undefined}
                    {...register("message")}
                  />
                  {errors.message && (
                    <p id="message-error" role="alert" className="text-xs font-medium text-destructive">
                      {errors.message.message}
                    </p>
                  )}
                </div>

                <LeadTurnstile turnstile={turnstile} />
                <Button
                  type="submit"
                  size="lg"
                  className="w-full"
                  disabled={isSubmitting}
                  aria-busy={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
                      Đang gửi yêu cầu...
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4" aria-hidden />
                      Gửi Yêu Cầu Báo Giá
                    </>
                  )}
                </Button>

                <p className="text-center text-xs text-brand/50">
                  Bằng việc gửi yêu cầu, Quý khách đồng ý cho Hưng Thành Phát
                  liên hệ qua số điện thoại đã cung cấp. Xem{" "}
                  <a href="/chinh-sach-bao-mat" className="underline underline-offset-2">
                    chính sách bảo mật
                  </a>
                  .
                </p>
              </div>
            </form>
            )}
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
