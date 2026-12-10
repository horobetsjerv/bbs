"use client";

import { useActionState, useId, useRef, useState } from "react";

import type { ProductReviews } from "@/app/_lib/reviews-data";
import { submitReview, type ReviewState } from "@/app/_lib/reviews";
import {
  EMAIL_MAX,
  NAME_MAX,
  TEXT_MAX,
  emailError,
  nameError,
  ratingError,
  textError,
} from "@/app/_lib/review-validation";

import { FieldBox, type FieldState } from "../bbs/LeadFormFields";
import {
  H2_SB,
  H4_BTN,
  HOVER_EASE,
  Heading,
  MOB_L,
  MOB_SB,
  OutlineBtn,
  PrimaryBtn,
  inset,
} from "../bbs/ui";

const STAR =
  "M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5-4.8-4.6 6.6-.9z";

/** Звёзды оценки; дробная средняя — частичной заливкой последней звезды. */
function Stars({ value, size = 18 }: { value: number; size?: number }) {
  const id = useId();
  return (
    <span className="flex shrink-0 items-center gap-[2px]" aria-hidden>
      {[0, 1, 2, 3, 4].map((i) => {
        const fill = Math.max(0, Math.min(1, value - i));
        return (
          <svg
            key={i}
            viewBox="0 0 24 24"
            style={{ width: size, height: size }}
          >
            <defs>
              <linearGradient id={`${id}-${i}`}>
                <stop offset={fill} stopColor="var(--color-blue)" />
                <stop offset={fill} stopColor="transparent" />
              </linearGradient>
            </defs>
            <path
              d={STAR}
              fill={`url(#${id}-${i})`}
              stroke="var(--color-blue)"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
          </svg>
        );
      })}
    </span>
  );
}

/** 1 відгук, 2 відгуки, 5 відгуків. */
function plural(n: number) {
  const m10 = n % 10;
  const m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return "відгук";
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return "відгуки";
  return "відгуків";
}

// Пояс фиксирован: иначе сервер (UTC) и браузер покажут разную дату около полуночи.
const date = new Intl.DateTimeFormat("uk-UA", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  timeZone: "Europe/Kyiv",
});

/** Сколько отзывов видно сразу; остальные — по «Показати ще». */
const FIRST = 3;

const input = `w-full min-w-px bg-transparent ${MOB_L} leading-[1.3] text-ink outline-none placeholder:text-card-gray`;

const stateOf = (shown: boolean, error: string | null): FieldState =>
  !shown ? "neutral" : error ? "error" : "valid";

function RatingPicker({
  value,
  onChange,
  error,
  errorId,
}: {
  value: number;
  onChange: (v: number) => void;
  error: string | null;
  errorId: string;
}) {
  const [hover, setHover] = useState(0);
  const name = useId();
  const shown = hover || value;
  return (
    <fieldset
      className="flex flex-col gap-[6px]"
      aria-describedby={error ? errorId : undefined}
    >
      <legend className={`mb-[8px] ${MOB_SB} leading-[1.3] text-ink`}>
        Ваша оцінка
      </legend>
      <div
        className="flex items-center gap-[4px]"
        onMouseLeave={() => setHover(0)}
      >
        {[1, 2, 3, 4, 5].map((n) => (
          <label
            key={n}
            className="cursor-pointer p-[2px]"
            onMouseEnter={() => setHover(n)}
          >
            <input
              type="radio"
              name={`${name}-rating`}
              value={n}
              checked={value === n}
              onChange={() => onChange(n)}
              className="peer sr-only"
            />
            <span className="sr-only">{n} з 5</span>
            <svg
              viewBox="0 0 24 24"
              aria-hidden
              className="block size-[28px] rounded-[2px] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-blue"
            >
              <path
                d={STAR}
                fill={n <= shown ? "var(--color-blue)" : "transparent"}
                stroke="var(--color-blue)"
                strokeWidth="1.5"
                strokeLinejoin="round"
                className={`transition-[fill] duration-150 ${HOVER_EASE}`}
              />
            </svg>
          </label>
        ))}
      </div>
      {error && (
        <p
          id={errorId}
          className={`${MOB_L} text-[14px] leading-[18px] text-red`}
        >
          {error}
        </p>
      )}
    </fieldset>
  );
}

function ReviewForm({
  materialId,
  onDone,
}: {
  materialId: number;
  onDone: () => void;
}) {
  const [state, action, pending] = useActionState<ReviewState, FormData>(
    submitReview,
    { status: "idle" },
  );
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [rating, setRating] = useState(0);
  const [text, setText] = useState("");
  const [touched, setTouched] = useState({
    name: false,
    email: false,
    text: false,
  });
  const [tried, setTried] = useState(false);
  const id = useId();
  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const textRef = useRef<HTMLTextAreaElement>(null);

  const errors = {
    name: nameError(name),
    email: emailError(email),
    rating: ratingError(rating),
    text: textError(text),
  };

  if (state.status === "ok") {
    return (
      <div
        role="status"
        className="flex flex-col items-start gap-[16px] bg-light-gray p-[20px]"
      >
        <p className={`${MOB_SB} text-[18px] leading-[1.3] text-ink`}>
          Дякуємо за відгук!
        </p>
        <p className={`${MOB_L} leading-[1.45] text-card-gray`}>
          Він з’явиться на сторінці після перевірки модератором.
        </p>
        <button
          type="button"
          onClick={onDone}
          className={`cursor-pointer ${H4_BTN} text-blue transition-colors ${HOVER_EASE} hover:text-red`}
        >
          Закрити
        </button>
      </div>
    );
  }

  return (
    <form
      action={action}
      noValidate
      onSubmit={(e) => {
        setTried(true);
        const first = (["name", "email", "rating", "text"] as const).find(
          (k) => errors[k],
        );
        if (first) {
          e.preventDefault();
          ({ name: nameRef, email: emailRef, text: textRef, rating: null })[
            first
          ]?.current?.focus();
        }
      }}
      className="flex w-full flex-col gap-[16px]"
    >
      <input type="hidden" name="materialId" value={materialId} />
      <input type="hidden" name="rating" value={rating || ""} />
      {/* Ловушка для ботов: скрыта от людей и от чтения с экрана. */}
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden
        className="hidden"
      />

      <RatingPicker
        value={rating}
        onChange={setRating}
        error={tried ? errors.rating : null}
        errorId={`${id}-rating-error`}
      />

      <FieldBox
        state={stateOf(tried || touched.name, errors.name)}
        error={errors.name}
        errorId={`${id}-name-error`}
        compact
        dense
      >
        <span className="sr-only">Ваше ім’я</span>
        <input
          ref={nameRef}
          name="name"
          autoComplete="name"
          maxLength={NAME_MAX}
          value={name}
          placeholder="Ваше ім’я"
          aria-required
          onChange={(e) => setName(e.target.value)}
          onBlur={() => setTouched((t) => ({ ...t, name: true }))}
          className={input}
        />
      </FieldBox>
      <FieldBox
        state={stateOf(tried || touched.email, errors.email)}
        error={errors.email}
        errorId={`${id}-email-error`}
        compact
        dense
      >
        <span className="sr-only">Email</span>
        <input
          ref={emailRef}
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          maxLength={EMAIL_MAX}
          value={email}
          placeholder="Email — не публікуємо"
          aria-required
          onChange={(e) => setEmail(e.target.value)}
          onBlur={() => setTouched((t) => ({ ...t, email: true }))}
          className={input}
        />
      </FieldBox>
      <div className="flex flex-col gap-[4px]">
        <label
          className="flex w-full bg-white px-[16px] py-[12px]"
          style={inset(
            stateOf(tried || touched.text, errors.text) === "error"
              ? "var(--color-red)"
              : "var(--color-card-gray)",
          )}
        >
          <span className="sr-only">Відгук</span>
          <textarea
            ref={textRef}
            name="text"
            rows={5}
            maxLength={TEXT_MAX}
            value={text}
            placeholder="Ваші враження від матеріалу"
            aria-required
            onChange={(e) => setText(e.target.value)}
            onBlur={() => setTouched((t) => ({ ...t, text: true }))}
            className={`${input} resize-y`}
          />
        </label>
        {(tried || touched.text) && errors.text && (
          <p className={`${MOB_L} text-[14px] leading-[18px] text-red`}>
            {errors.text}
          </p>
        )}
      </div>

      {state.status === "error" && !pending && (
        <p role="alert" className={`${MOB_SB} leading-[1.3] text-red`}>
          {state.message}
        </p>
      )}
      <PrimaryBtn
        type="submit"
        className="w-full"
        disabled={pending}
        loading={pending}
      >
        {pending ? "Надсилаємо…" : "Надіслати відгук"}
      </PrimaryBtn>
      <p className={`${MOB_L} text-[14px] leading-[1.45] text-card-gray`}>
        Відгук з’явиться після перевірки модератором.
      </p>
    </form>
  );
}

/**
 * «Відгуки» на странице товара: слева список, справа — средняя оценка,
 * кнопка и форма. На мобилке — одной колонкой (сводка и форма сверху).
 */
export default function Reviews({
  materialId,
  data,
}: {
  materialId: number;
  data: ProductReviews;
}) {
  const [formOpen, setFormOpen] = useState(false);
  const [all, setAll] = useState(false);
  const titleId = useId();
  const items = all ? data.items : data.items.slice(0, FIRST);

  return (
    <section
      aria-labelledby={titleId}
      className="flex w-full flex-col gap-[24px]"
    >
      <Heading
        level={2}
        id={titleId}
        className={`text-trim ${H2_SB} text-black max-md:text-[28px]`}
      >
        Відгуки
      </Heading>
      <div className="flex w-full items-start gap-[48px] max-md:flex-col-reverse max-md:gap-[32px]">
        {/* Список */}
        <div className="flex min-w-px flex-1 flex-col max-md:w-full">
          {data.count === 0 ? (
            <p className={`${MOB_L} leading-[1.45] text-card-gray`}>
              Відгуків ще немає. Поділіться враженнями першим.
            </p>
          ) : (
            <>
              <ul className="flex w-full flex-col">
                {items.map((r) => (
                  <li
                    key={r.id}
                    className="flex flex-col gap-[12px] py-[24px] first:pt-0"
                    style={{
                      boxShadow: "inset 0 -1px 0 var(--color-light-gray)",
                    }}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-x-[16px] gap-y-[8px]">
                      <div className="flex items-center gap-[12px]">
                        <p className={`${MOB_SB} leading-[1.3] text-ink`}>
                          {r.name}
                        </p>
                        <Stars value={r.rating} size={16} />
                        <span className="sr-only">Оцінка {r.rating} з 5</span>
                      </div>
                      <time
                        dateTime={r.date}
                        className={`${MOB_L} text-[14px] leading-[1.3] text-card-gray`}
                      >
                        {date.format(new Date(r.date))}
                      </time>
                    </div>
                    <p
                      className={`${MOB_L} max-w-[75ch] leading-[1.45] whitespace-pre-line text-ink`}
                    >
                      {r.text}
                    </p>
                  </li>
                ))}
              </ul>
              {data.items.length > FIRST && (
                <button
                  type="button"
                  onClick={() => setAll((v) => !v)}
                  className={`mt-[20px] cursor-pointer self-start ${H4_BTN} text-blue transition-colors ${HOVER_EASE} hover:text-red`}
                >
                  {all
                    ? "Згорнути"
                    : `Показати ще ${data.items.length - FIRST}`}
                </button>
              )}
            </>
          )}
        </div>

        {/* Сводка и форма */}
        <div className="flex w-[360px] shrink-0 flex-col gap-[24px] max-md:w-full">
          {data.count > 0 && (
            <div className="flex items-end gap-[16px]">
              <p className="text-[56px] leading-[0.9] font-light tracking-[-0.03em] text-ink tabular-nums">
                {data.average.toFixed(1).replace(".", ",")}
              </p>
              <div className="flex flex-col gap-[8px] pb-[4px]">
                <Stars value={data.average} size={20} />
                <p
                  className={`${MOB_L} text-[14px] leading-[1.3] text-card-gray`}
                >
                  {data.count} {plural(data.count)}
                </p>
              </div>
            </div>
          )}
          {formOpen ? (
            <ReviewForm
              materialId={materialId}
              onDone={() => setFormOpen(false)}
            />
          ) : (
            <OutlineBtn
              onClick={() => setFormOpen(true)}
              className="w-full justify-center"
            >
              Залишити відгук
            </OutlineBtn>
          )}
        </div>
      </div>
    </section>
  );
}
